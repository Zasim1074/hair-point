import { COLS, POINTS } from "./types";

const LAST = POINTS - 1;

/** Same curve as `hairline` in sdf.ts. `above` is the height of a point over the hairline. */
export const HAIRLINE_GLSL = /* glsl */ `
float hairlineAt(float z){return z<0.?mix(-.1,-.52,smoothstep(0.,1.,z/-.8)):mix(-.1,.62,smoothstep(.1,.82,z));}
`;

export const HAIR_VERTEX = /* glsl */ `
precision highp float;precision highp sampler2D;
uniform sampler2D uA,uB;
uniform float uCrop,uTied,uMix,uLate,uSpread,uKeepA,uKeepB,uTime,uWind,uWidth,uPixel,uFall,uFront,uThin;
uniform vec2 uPointer;
attribute vec4 aRandom;attribute float aStrand;
varying vec3 vT,vP,vN,vV;varying vec4 vI;varying float vEdge;
${HAIRLINE_GLSL}
ivec2 at(int i){int s=int(aStrand);return ivec2((s%${COLS})*${POINTS}+i,s/${COLS});}
// Reads a strand at a fractional point, so it can be shortened along its own length.
vec4 along(sampler2D t,float f){
  int j=int(floor(f));
  vec4 a=texelFetch(t,at(j),0);
  float r=f-float(j);
  return r<.001?a:mix(a,texelFetch(t,at(min(j+1,${LAST})),0),r);
}
vec4 point(int k){
  float i=float(clamp(k,0,${LAST}));
  if(uMix<=0.)return along(uA,i);
  if(uMix>=1.)return along(uB,i);
  float d=uLate+aRandom.x*uSpread;
  float m=smoothstep(d,d+1.-uLate-uSpread,uMix);
  return mix(along(uA,i*uKeepA),along(uB,i*uKeepB),m);
}
vec3 blow(vec3 p){
  float k=smoothstep(.15,-3.,p.y)*uWind;
  float g=sin(uTime*.7+p.y*1.3+aRandom.y*.7)+.5*sin(uTime*1.31+p.y*2.3+aRandom.z*2.);
  p.x+=k*(.11*g+uPointer.x*.3);p.z-=k*(.06+.06*sin(uTime*.9+p.x*2.+aRandom.y));
  return p;
}
void main(){
  int i=int(position.y);float t=position.y/${LAST.toFixed(1)};
  vec4 c=point(i);vec3 rest=c.xyz,root=point(0).xyz;
  vec3 p=blow(rest),q=blow(point(i+1).xyz),o=blow(point(i-1).xyz);
  vec3 T=normalize(q-o+vec3(0.,-1e-5,0.));
  #ifdef FALL
    float pass=clamp((rest.x-uFront)*.55+.02+aRandom.w*.1,0.,2.);float f=pass*uFall;
    p.y-=f*f*7.+f*.5;p.x+=(aRandom.y-.5)*f*.5;p.z-=f*.35;
  #endif
  vec4 w=modelMatrix*vec4(p,1.);
  vec3 V=normalize(cameraPosition-w.xyz),TW=normalize(mat3(modelMatrix)*T),side=normalize(cross(TW,V));
  float dist=length(cameraPosition-w.xyz);
  float width=max(uWidth*(.6+.6*aRandom.y)*uThin,uPixel*dist)*(1.-.8*pow(t,4.))*(.45+.55*smoothstep(0.,.06,t));
  // The fade: fewer and finer strands towards the neck, none through the ears.
  float above=root.y-hairlineAt(root.z);
  float dense=smoothstep(.1,.6,above);
  float faded=step(aRandom.z*.94,dense)*mix(.3,1.,dense);
  float ear=step(1.,length(vec2((root.z+.02)/.2,(root.y+.1)/.3))+step(abs(root.x),.55));
  width*=mix(1.,faded,uCrop)*mix(1.,ear,max(uCrop,uTied));
  w.xyz+=side*position.x*width;
  vN=normalize(mat3(modelMatrix)*normalize(vec3(p.x,(p.y-.1)*step(-.1,p.y),p.z+.1)));
  vT=TW;vV=V;vP=rest;vI=vec4(t,c.w,aRandom.y,aRandom.z);vEdge=position.x;
  gl_Position=projectionMatrix*viewMatrix*w;
}`;

export const HAIR_FRAGMENT = /* glsl */ `
precision highp float;
uniform vec3 uColorA,uColorB,uHighA,uHighB,uRim;uniform float uSweep,uCut,uFront,uDepth,uCrop;
varying vec3 vT,vP,vN,vV;varying vec4 vI;varying float vEdge;
float gloss(vec3 T,vec3 L,vec3 V,float e){vec3 H=normalize(L+V);float d=dot(T,H);return pow(max(0.,1.-d*d),e*.5)*smoothstep(-1.,0.,d);}
void main(){
  #ifdef FALL
    if(vP.y>uCut||vP.x<uFront)discard;
  #else
    if(vP.y<uCut&&vP.x>uFront)discard;
  #endif
  float sw=smoothstep(0.,.35,uSweep*2.-(1.1-vP.y)*.42+(vI.z-.5)*.22);
  vec3 col=mix(uColorA,uColorB,sw),high=mix(uHighA,uHighB,sw);
  col*=.65+.75*vI.z;col=mix(col,high*.55,step(.86,vI.w)*.35*smoothstep(.1,.8,vI.x));
  vec3 N=normalize(vN),T=normalize(vT+N*(.05+.16*(vI.z-.5))),T2=normalize(vT-N*(.12+.2*(vI.w-.5)));
  vec3 L1=normalize(vec3(-.55,.95,.75)),L2=normalize(vec3(.95,.25,-.35)),L3=normalize(vec3(-.9,.1,-.5));
  float d1=smoothstep(-.35,1.,dot(N,L1)),d2=smoothstep(-.1,1.,dot(N,L2)),d3=smoothstep(-.1,1.,dot(N,L3));
  float ao=mix(1.,mix(.16,1.,vI.y*vI.y),uDepth);
  float matte=1.-.5*uCrop;
  float s1=gloss(T,L1,vV,190.)*matte,s2=gloss(T2,L1,vV,34.)*matte;
  vec3 c=col*(.10+1.15*d1*sqrt(max(0.,1.-pow(dot(T,L1),2.))));
  c+=(high*.40+.025)*s2*d1;c+=(high*.6+.36)*s1*d1*(.45+.8*vI.z);
  float fr=pow(1.-abs(dot(N,vV)),2.6);
  c+=(uRim*.55+high*.5)*fr*(gloss(T,L2,vV,70.)*d2+.7*gloss(T,L3,vV,70.)*d3)*(.35+vI.z);
  // Short hair shows its roots, so they sit in shadow instead of catching the light.
  c*=mix(1.,smoothstep(-.05,.3,vI.x),uCrop);
  c*=ao*(1.-.28*abs(vEdge));
  c=c/(1.+c*.35);
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
}`;

/** Added to the standard skin material: painted scalp, clipper fade and the dark top. */
export const SKIN_VERTEX_HEAD = "varying vec3 vRest;\nvoid main() {\nvRest=position;";
export const SKIN_FRAGMENT_HEAD = /* glsl */ `varying vec3 vRest;uniform vec3 uScalp;uniform float uFade;
${HAIRLINE_GLSL}
float grain(vec3 p){return fract(sin(dot(floor(p),vec3(12.9898,78.233,37.719)))*43758.5453);}
void main() {`;
export const SKIN_COLOR = /* glsl */ `#include <color_fragment>
  float above=vRest.y-hairlineAt(vRest.z);
  float covered=smoothstep(-.02,.05,above);
  // Skin at the neck, shadow by the temples: a clipper fade drawn as density, not as dots.
  float fade=pow(smoothstep(-.14,.32,above),.7);
  fade*=.8+.2*mix(grain(vRest*110.),1.,fade);
  float scalp=mix(covered*.97,fade*.97,uFade)*step(-1.,vRest.y);
  scalp*=smoothstep(.95,1.05,length(vec2((vRest.z+.02)/.17,(vRest.y+.1)/.25))+step(abs(vRest.x),.7));
  diffuseColor.rgb=mix(diffuseColor.rgb,uScalp*mix(.5,.22,uFade),scalp);
  float top=smoothstep(-2.02,-2.06,vRest.y+.1*cos(vRest.x*2.2));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012,.008,.009),top);`;
export const SKIN_ROUGHNESS = "#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,1.,max(scalp,top*.6));";
/** Scalp seen between short hairs gives off no shine. */
export const SKIN_OUTPUT = "outgoingLight*=1.-.72*scalp*uFade;\n#include <opaque_fragment>";
