import { CASES } from './algs';
import type { Case } from './algs';
import { apply, caseState, normalize } from './cube';

export interface CaseStat { caseId: string; n: number; ok: number; ms: number }
export interface Question { answer: Case; options: Case[]; state: string }

const pickOne = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const shuffle = <T,>(a: T[]) => a.map((v) => [Math.random(), v] as const).sort((x, y) => x[0] - y[0]).map((x) => x[1]);

export function makeQuestion(set: Case['set'], stats: CaseStat[], wrongOnly: boolean, previous?: string): Question {
  const all = CASES.filter((c) => c.set === set);
  const stat = (c: Case) => stats.find((x) => x.caseId === c.id);
  let pool = all.filter((c) => !wrongOnly || (stat(c) && stat(c)!.ok < stat(c)!.n));
  if (!pool.length) pool = all;
  if (pool.length > 1) pool = pool.filter((c) => c.id !== previous);
  // sai nhiều thì ra thường hơn; chưa luyện = 2
  const weight = (c: Case) => { const x = stat(c); return x ? (x.n - x.ok + 1) / (x.ok + 1) : 2; };
  let t = Math.random() * pool.reduce((sum, c) => sum + weight(c), 0);
  const answer = pool.find((c) => (t -= weight(c)) <= 0) ?? pool[pool.length - 1];
  const options = shuffle([answer, ...shuffle(all.filter((c) => c.id !== answer.id)).slice(0, 3)]);
  // xoay ngẫu nhiên tầng trên và góc nhìn để luyện nhận diện thật
  const turn = pickOne(['', 'U', 'U2', "U'"]);
  const view = set === 'PLL' ? pickOne(['', 'y', 'y2', "y'"]) : '';
  return { answer, options, state: normalize(apply(caseState(answer.alg), `${turn} ${view}`)) };
}
