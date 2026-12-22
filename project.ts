import { moveInfo, rotate, STICKERS } from './cube';

type V = [number, number, number];
const D = 12; // khoảng cách camera

// chiếu phối cảnh các ô nhìn thấy, sắp từ xa đến gần; t = tiến độ (0..1) của nước đang quay
export function project(state: string, yaw: number, pitch: number, move?: string, t = 0) {
  const info = move ? moveInfo(move) : null;
  return STICKERS.flatMap((s, i) => {
    const axis = s.n.findIndex((x) => x !== 0);
    const moving = !!info && info.layers.includes(s.p[info.axis]);
    const view = (v: V) => rotate(rotate(moving ? rotate(v, info!.axis, info!.angle * t) : v, 1, yaw), 0, pitch);
    const center = s.p.map((x, k) => x + s.n[k] * 0.5) as V;
    const c = view(center), n = view(s.n);
    if (-n[0] * c[0] - n[1] * c[1] + n[2] * (D - c[2]) <= 0) return []; // mặt quay đi
    const points = (h: number) => [[-h, -h], [h, -h], [h, h], [-h, h]].map(([a, b]) => {
      const q: V = [center[0], center[1], center[2]];
      q[(axis + 1) % 3] += a;
      q[(axis + 2) % 3] += b;
      const [x, y, z] = view(q);
      return `${((x * D) / (D - z)).toFixed(3)},${((-y * D) / (D - z)).toFixed(3)}`;
    }).join(' ');
    return [{ i, color: state[i], moving, depth: c[2], tile: points(0.5), face: points(0.43) }];
  }).sort((a, b) => a.depth - b.depth);
}
