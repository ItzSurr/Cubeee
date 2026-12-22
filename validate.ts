const CORNERS = [[8, 9, 20], [6, 18, 38], [0, 36, 47], [2, 45, 11], [29, 26, 15], [27, 44, 24], [33, 53, 42], [35, 17, 51]];
const EDGES = [[5, 10], [7, 19], [3, 37], [1, 46], [32, 16], [28, 25], [30, 43], [34, 52], [23, 12], [21, 41], [50, 39], [48, 14]];
const face = (i: number) => 'URFDLB'[Math.floor(i / 9)];

// '' nếu trạng thái giải được, ngược lại là mô tả lỗi
export function validate(s: string): string {
  for (const f of 'URFDLB') {
    const n = [...s].filter((c) => c === f).length;
    if (n !== 9) return 'Mỗi màu phải có đúng 9 ô (còn ô trống hoặc nhập thừa)';
  }
  if ([4, 13, 22, 31, 40, 49].some((i) => s[i] !== face(i))) return 'Sai màu ô tâm';
  let inversions = 0;
  for (const slots of [CORNERS, EDGES]) {
    const size = slots[0].length;
    const name = size === 3 ? 'góc' : 'cạnh';
    const home = slots.map((x) => x.map(face).join(''));
    const perm: number[] = [];
    let twist = 0;
    for (const slot of slots) {
      const colors = slot.map((i) => s[i]).join('');
      let piece = -1;
      for (let r = 0; r < size; r++) {
        const k = home.indexOf(colors.slice(r) + colors.slice(0, r));
        if (k >= 0) { piece = k; twist += r; }
      }
      if (piece < 0) return `Có mảnh ${name} không tồn tại, hãy kiểm tra màu`;
      if (perm.includes(piece)) return `Có mảnh ${name} bị trùng`;
      inversions += perm.filter((p) => p > piece).length;
      perm.push(piece);
    }
    if (twist % size) return size === 3 ? 'Có một góc bị vặn' : 'Có một cạnh bị lật';
  }
  return inversions % 2 ? 'Hai mảnh bị đổi chỗ (sai parity)' : '';
}
