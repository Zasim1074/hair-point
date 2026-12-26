/*
 * The salon's HP sign, redrawn from the photo on its Google listing.
 * shortcut: a tracing, swap the paths for the owner's original logo file when they send it.
 */
const FACE =
  "M132 80Q133 76 138 75L183 70Q190 72 189 78Q187 83 174 84L160 181H137L149 98Q149 89 138 88Q132 86 132 80ZM135 210H159L143 300Q143 309 158 311Q166 316 160 323L112 318Q103 313 109 306Q120 306 121 298ZM53 268Q54 230 75 207Q95 186 125 186L210 188Q226 189 231 182Q239 179 239 187L232 238Q231 245 225 241Q223 232 224 222Q222 205 205 203H120Q92 204 76 224Q62 242 59 270Q55 272 53 268ZM264 97L288 98Q292 99 290 105L264 300Q262 318 280 325Q294 330 290 340L228 335Q219 328 226 320Q241 322 242 308ZM178 163Q178 130 195 105Q215 75 260 69L360 61Q405 62 428 90Q448 118 437 155Q425 190 400 207Q385 217 365 217L305 215Q291 210 287 203Q292 198 305 200Q345 202 370 185Q398 160 402 130Q403 108 390 94Q380 84 355 82L255 87Q215 92 200 118Q185 140 184 163Q181 167 178 163Z";
/** Straightens the camera tilt of the photo. */
const UPRIGHT = "matrix(1 -0.06 0.15 1 -30 15)";

/** Flat, in the text colour. */
export const HpMark = ({ className }: { className?: string }) => (
  <svg viewBox="50 66 384 264" className={className} fill="currentColor" aria-hidden="true">
    <path transform={UPRIGHT} d={FACE} />
  </svg>
);

/** As it hangs in the salon: mirror gold on a lit cream edge. */
export const HpSign = ({ className }: { className?: string }) => (
  <svg viewBox="40 56 414 288" className={`hp-sign ${className ?? ""}`} aria-hidden="true">
    <defs>
      <linearGradient id="hp-gold" x1="0" y1="0" x2="0.35" y2="1">
        <stop offset="0" stopColor="#c9bd84" />
        <stop offset="0.38" stopColor="#a4985c" />
        <stop offset="0.52" stopColor="#e6dcae" />
        <stop offset="0.6" stopColor="#8d7f48" />
        <stop offset="1" stopColor="#bdb078" />
      </linearGradient>
    </defs>
    <g transform={UPRIGHT}>
      {[12, 9, 6, 3].map((d) => (
        <path key={d} d={FACE} transform={`translate(${d} ${d * 0.45})`} fill="#fff3dc" stroke="#fff3dc" strokeWidth="3" />
      ))}
      <path d={FACE} fill="url(#hp-gold)" stroke="#fffaf0" strokeWidth="2.5" />
    </g>
  </svg>
);
