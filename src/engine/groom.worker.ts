import { meshBust } from "./bust-mesh";
import { groom, makeRoots, type Roots } from "./groom";
import type { WorkerReply, WorkerRequest } from "./types";

let roots: Roots | undefined;
let long: Float32Array | undefined;

const reply = (message: WorkerReply, transfer: Transferable[]) => self.postMessage(message, { transfer });

self.onmessage = ({ data: request }: MessageEvent<WorkerRequest>) => {
  if (request.kind === "init") {
    roots = makeRoots(request.strands);
    const bust = meshBust(request.cell);
    const random = new Float32Array(roots.strands.flatMap((o) => o.r));
    reply({ kind: "init", bust, random }, [bust.position.buffer, bust.normal.buffer, bust.index.buffer, random.buffer]);
    return;
  }
  if (!roots) return;
  const data = groom(request.style, roots, long);
  if (request.style === "long") long = data.slice();
  reply({ kind: "style", style: request.style, data }, [data.buffer]);
};
