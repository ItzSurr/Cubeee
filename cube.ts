// 54 ô theo thứ tự U R F D L B (cùng định dạng solver Kociemba)
type V = [number, number, number];
export const FACES = 'URFDLB';
export const SOLVED = [...FACES].map((f) => f.repeat(9)).join('');

const AT: [V, (r: number, c: number) => V][] = [
  [[0, 1, 0], (r, c) => [c, 1, r]],
  [[1, 0, 0], (r, c) => [1, -r, -c]],
  [[0, 0, 1], (r, c) => [c, -r, 1]],
  [[0, -1, 0], (r, c) => [c, -1, -r]],
  [[-1, 0, 0], (r, c) => [-1, -r, c]],
  [[0, 0, -1], (r, c) => [-c, -r, -1]],
];
export const STICKERS = AT.flatMap(([n, at]) => [-1, 0, 1].flatMap((r) => [-1, 0, 1].map((c) => ({ p: at(r, c), n }))));
const INDEX = new Map(STICKERS.map((s, i) => [`${s.p}|${s.n}`, i]));
// quay 90° cùng chiều kim đồng hồ nhìn từ +x, +y, +z
const ROT: ((v: V) => V)[] = [([x, y, z]) => [x, z, -y], ([x, y, z]) => [-z, y, x], ([x, y, z]) => [y, -x, z]];
// [trục, các tầng, chiều]
const MOVES: Record<string, [number, number[], number]> = {
  U: [1, [1], 1], D: [1, [-1], -1], R: [0, [1], 1], L: [0, [-1], -1], F: [2, [1], 1], B: [2, [-1], -1],
  u: [1, [0, 1], 1], d: [1, [-1, 0], -1], r: [0, [0, 1], 1], l: [0, [-1, 0], -1], f: [2, [0, 1], 1], b: [2, [-1, 0], -1],
  M: [0, [0], -1], E: [1, [0], -1], S: [2, [0], 1],
  x: [0, [-1, 0, 1], 1], y: [1, [-1, 0, 1], 1], z: [2, [-1, 0, 1], 1],
};

export const parse = (alg: string) => alg.replace(/[’‘′]/g, "'").replace(/[()]/g, ' ').split(/\s+/).filter(Boolean);

export function moveInfo(m: string) {
  const move = MOVES[m[0]];
  if (!move || !/^.(2'?|')?$/.test(m)) throw new Error(`Ký hiệu không hợp lệ: ${m}`);
  const [axis, layers, dir] = move;
  const turns = ((m.includes('2') ? 2 : m.includes("'") ? -1 : 1) * dir + 4) % 4;
  return { axis, layers, turns, angle: -(Math.PI / 2) * (turns === 3 ? -1 : turns) };
}

// quay liên tục quanh trục 0=x, 1=y, 2=z (dùng cho hoạt ảnh và góc nhìn)
export function rotate(v: V, axis: number, a: number): V {
  const i = (axis + 1) % 3, j = (axis + 2) % 3, c = Math.cos(a), s = Math.sin(a);
  const out: V = [v[0], v[1], v[2]];
  out[i] = v[i] * c - v[j] * s;
  out[j] = v[i] * s + v[j] * c;
  return out;
}

export function apply(state: string, alg: string): string {
  for (const m of parse(alg)) {
    const { axis, layers, turns } = moveInfo(m);
    const out = state.split('');
    STICKERS.forEach((s, i) => {
      if (!layers.includes(s.p[axis])) return;
      let { p, n } = s;
      for (let t = 0; t < turns; t++) { p = ROT[axis](p); n = ROT[axis](n); }
      out[INDEX.get(`${p}|${n}`)!] = state[i];
    });
    state = out.join('');
  }
  return state;
}

export const invert = (alg: string) =>
  parse(alg).reverse().map((m) => (m.includes('2') ? m[0] + '2' : m.endsWith("'") ? m[0] : m + "'")).join(' ');

// đổi màu để các tâm về đúng URFDLB (bỏ ảnh hưởng của phép xoay cả khối)
export function normalize(state: string) {
  const centers = [4, 13, 22, 31, 40, 49].map((i) => state[i]);
  return [...state].map((ch) => FACES[centers.indexOf(ch)]).join('');
}

export const caseState = (alg: string) => normalize(apply(SOLVED, invert(alg)));
