export interface Case { id: string; set: 'OLL' | 'PLL'; name: string; alg: string }

// dòng thứ n = OLL n
const OLL = `R U2 R2 F R F' U2 R' F R F'
F R U R' U' F' f R U R' U' f'
f R U R' U' f' U' F R U R' U' F'
f R U R' U' f' U F R U R' U' F'
r' U2 R U R' U r
r U2 R' U' R U' r'
r U R' U R U2 r'
r' U' R U' R' U2 r
R U R' U' R' F R2 U R' U' F'
R U R' U R' F R F' R U2 R'
r U R' U R' F R F' R U2 r'
F R U R' U' F' U F R U R' U' F'
F U R U' R2 F' R U R U' R'
R' F R U R' F' R F U' F'
r' U' r R' U' R U r' U r
r U r' R U R' U' r U' r'
R U R' U R' F R F' U2 R' F R F'
r U R' U R U2 r2 U' R U' R' U2 r
M U R U R' U' M' R' F R F'
M U R U R' U' M2 U R U' r'
R U2 R' U' R U R' U' R U' R'
R U2 R2 U' R2 U' R2 U2 R
R2 D' R U2 R' D R U2 R
r U R' U' r' F R F'
F' r U R' U' r' F R
R U2 R' U' R U' R'
R U R' U R U2 R'
r U R' U' r' R U R U' R'
R U R' U' R U' R' F' U' F R U R'
F R' F R2 U' R' U' R U R' F2
R' U' F U R U' R' F' R
R U B' U' R' U R B R'
R U R' U' R' F R F'
R U R2 U' R' F R U R U' F'
R U2 R2 F R F' R U2 R'
L' U' L U' L' U L U L F' L' F
F R' F' R U R U' R'
R U R' U R U' R' U' R' F R F'
L F' L' U' L U F U' L'
R' F R U R' U' F' U R
R U R' U R U2 R' F R U R' U' F'
R' U' R U' R' U2 R F R U R' U' F'
F' U' L' U L F
F U R U' R' F'
F R U R' U' F'
R' U' R' F R F' U R
F' L' U' L U L' U' L U F
F R U R' U' R U R' U' F'
r U' r2 U r2 U r2 U' r
r' U r2 U' r2 U' r2 U r'
F U R U' R' U R U' R' F'
R' U' R U' R' U F' U F R
r' U' R U' R' U R U' R' U2 r
r U R' U R U' R' U R U2 r'
R U2 R2 U' R U' R' U2 F R F'
r U r' U R U' R' U R U' R' r U' r'
R U R' U' M' U R U' r'`;

const PLL = `Aa:x R' U R' D2 R U' R' D2 R2 x'
Ab:x R2 D2 R U R' D2 R U' R x'
E:x' R U' R' D R U R' D' R U R' D R U' R' D' x
F:R' U' F' R U R' U' R' F R2 U' R' U' R U R' U R
Ga:R2 U R' U R' U' R U' R2 U' D R' U R D'
Gb:R' U' R U D' R2 U R' U R U' R U' R2 D
Gc:R2 U' R U' R U R' U R2 U D' R U' R' D
Gd:R U R' U' D R2 U' R U' R' U R' U R2 D'
H:M2 U M2 U2 M2 U M2
Ja:R' U L' U2 R U' R' U2 R L
Jb:R U R' F' R U R' U' R' F R2 U' R'
Na:R U R' U R U R' F' R U R' U' R' F R2 U' R' U2 R U' R'
Nb:R' U R U' R' F' U' F R U R' F R' F' R U' R
Ra:R U' R' U' R U R D R' U' R D' R' U2 R'
Rb:R' U2 R U2 R' F R U R' U' R' F' R2
T:R U R' U' R' F R2 U' R' U' R U R' F'
Ua:M2 U M U2 M' U M2
Ub:M2 U' M U2 M' U' M2
V:R' U R' U' y R' F' R2 U' R' U R' F R F
Y:F R U' R' U' R U R' F' R U R' U' R' F R F'
Z:M' U M2 U M2 U M' U2 M2`;

export const CASES: Case[] = [
  ...OLL.split('\n').map((alg, i) => ({ id: `OLL${i + 1}`, set: 'OLL' as const, name: `OLL ${i + 1}`, alg })),
  ...PLL.split('\n').map((line) => {
    const [n, alg] = line.split(':');
    return { id: `PLL${n}`, set: 'PLL' as const, name: `${n} perm`, alg };
  }),
];

const EDGE_STEPS = [['2L-line', 'Cạnh: đường thẳng', "F R U R' U' F'"], ['2L-L', 'Cạnh: chữ L', "f R U R' U' f'"],
  ['2L-dot', 'Cạnh: dấu chấm', "F R U R' U' F' f R U R' U' f'"]];
const PICK = ['OLL21', 'OLL22', 'OLL23', 'OLL24', 'OLL25', 'OLL26', 'OLL27', 'PLLT', 'PLLY', 'PLLUa', 'PLLUb', 'PLLH', 'PLLZ'];
export const TWO_LOOK: Case[] = [
  ...EDGE_STEPS.map(([id, name, alg]) => ({ id, set: 'OLL' as const, name, alg })),
  ...PICK.map((id) => CASES.find((c) => c.id === id)!),
];
