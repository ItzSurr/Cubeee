export type Penalty = 'OK' | '+2' | 'DNF';
export interface Solve { id: number; ms: number; penalty: Penalty; scramble: string; createdAt: number }

// centisecond; kết quả đơn cắt (không làm tròn); DNF = Infinity
export const result = (s: Solve) =>
  s.penalty === 'DNF' ? Infinity : Math.floor(s.ms / 10) + (s.penalty === '+2' ? 200 : 0);

const mean = (v: number[]) => (v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null);

// solves: mới nhất đứng đầu. Bỏ ceil(5%) nhanh nhất và chậm nhất (Ao5, Ao12: bỏ 1 mỗi đầu)
export function averageOf(solves: Solve[], n: number) {
  if (solves.length < n) return null;
  const v = solves.slice(0, n).map(result).sort((a, b) => a - b);
  const cut = Math.ceil(n * 0.05);
  return mean(v.slice(cut, n - cut));
}

export function bestAverage(solves: Solve[], n: number) {
  let best: number | null = null;
  for (let i = 0; i + n <= solves.length; i++) {
    const a = averageOf(solves.slice(i, i + n), n)!;
    if (best === null || a < best) best = a;
  }
  return best;
}

export const best = (s: Solve[]) => (s.length ? s.reduce((m, x) => Math.min(m, result(x)), Infinity) : null);
export const worst = (s: Solve[]) => (s.length ? s.reduce((m, x) => Math.max(m, result(x)), 0) : null);

export function summary(solves: Solve[]) {
  const v = solves.map(result).filter(Number.isFinite).sort((a, b) => a - b);
  const m = mean(v);
  const h = v.length >> 1;
  const median = !v.length ? null : v.length % 2 ? v[h] : Math.round((v[h - 1] + v[h]) / 2);
  const sd = m === null ? null : Math.round(Math.sqrt(v.reduce((a, x) => a + (x - m) ** 2, 0) / v.length));
  return { mean: m, median, sd };
}

export function fmt(cs: number | null) {
  if (cs === null) return '—';
  if (!Number.isFinite(cs)) return 'DNF';
  const m = Math.floor(cs / 6000);
  const sec = String(Math.floor(cs / 100) % 60);
  return `${m ? m + ':' + sec.padStart(2, '0') : sec}.${String(cs % 100).padStart(2, '0')}`;
}
