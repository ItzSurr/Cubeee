const F = ['U', 'D', 'R', 'L', 'F', 'B'];
const W = F.map((f) => f + 'w');
const SUFFIX = ['', "'", '2'];
const rand = (n: number) => Math.floor(Math.random() * n);
const SPECS: Record<string, [number, string[]]> = {
  '3x3': [20, F], '2x2': [11, ['R', 'U', 'F']], '4x4': [44, [...F, 'Uw', 'Rw', 'Fw']], '5x5': [60, [...F, ...W]],
  '6x6': [80, [...F, ...W, '3Uw', '3Rw', '3Fw']], '7x7': [100, [...F, ...W, ...W.map((w) => '3' + w)]],
  OH: [20, F], BLD: [20, F], FMC: [20, F],
};
export const EVENTS = Object.keys(SPECS);

// trong một chuỗi nước cùng trục, không lặp lại cùng một tầng (tránh R R', R L R)
export function scramble(event = '3x3'): string {
  const [length, tokens] = SPECS[event] ?? SPECS['3x3'];
  const out: string[] = [];
  let run: string[] = [];
  let axis = -1;
  while (out.length < length) {
    const m = tokens[rand(tokens.length)];
    const a = F.indexOf(m.replace(/[3w]/g, '')) >> 1;
    if (a === axis && run.includes(m)) continue;
    run = a === axis ? [...run, m] : [m];
    axis = a;
    out.push(m + SUFFIX[rand(3)]);
  }
  return out.join(' ');
}
export const scramble3x3 = () => scramble('3x3');
