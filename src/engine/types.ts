/** Points along one strand, and how many strands share a row of the position texture. */
export const POINTS = 36;
export const COLS = 4;
/** Height of the blunt cut, in world units. */
export const CUT_Y = -1.16;
/** Furthest the head may turn from the back view. Profile is 1.571; the face is blank beyond it. */
export const MAX_TURN = 1.48;

export const STYLE_IDS = ["long", "lob", "waves", "crop", "bun"] as const;
export type StyleId = (typeof STYLE_IDS)[number];

export const SHADE_IDS = ["black", "chocolate", "burgundy", "copper", "honey"] as const;
export type ShadeId = (typeof SHADE_IDS)[number];

/** Strand colour and highlight colour used by the hair shader. */
export const SHADES: Record<ShadeId, { hex: string; hi: string }> = {
  black: { hex: "#0e0807", hi: "#5b4a48" },
  chocolate: { hex: "#35180d", hi: "#a56a44" },
  burgundy: { hex: "#4e0715", hi: "#c73a52" },
  copper: { hex: "#8f3210", hi: "#ff9a4d" },
  honey: { hex: "#8a5522", hi: "#ffd08a" },
};

/** Everything the stage needs to draw one frame. */
export interface Frame {
  from: StyleId;
  to: StyleId;
  mix: number;
  shadeFrom: ShadeId;
  shadeTo: ShadeId;
  sweep: number;
  /** 0 to 1 across the head; 0 means no cut in progress. */
  cut: number;
  fall: number;
  snip: number;
  scissors: number;
  scissorScale: number;
  wind: number;
  time: number;
  pointer: number;
  rot: number;
  /** Camera framing: horizontal offset, height of the centre, world units visible top to bottom. */
  x: number;
  y: number;
  h: number;
  backdrop: string;
  rim: string;
}

export interface MeshData {
  position: Float32Array;
  normal: Float32Array;
  index: Uint32Array;
}

export type WorkerRequest = { kind: "init"; strands: number; cell: number } | { kind: "style"; style: StyleId };
export type WorkerReply =
  | { kind: "init"; bust: MeshData; random: Float32Array }
  | { kind: "style"; style: StyleId; data: Float32Array };
