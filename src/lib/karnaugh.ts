// 카르노맵 계산(화면 없음). 화면은 src/app/tools/karnaugh, 회로 그림의 자리는 karnaugh-circuit.ts,
// 점검은 npx tsx scripts/check-karnaugh.ts (2·3·4변수의 모든 진리표).
// ============================================================================
// Types & Constants
// ============================================================================
export type CellValue = 0 | 1 | 'X';

export type KMapConfig = {
  size: 2 | 3 | 4;
  vars: string[];
  rowBits: number;
  colBits: number;
  rowLabel: string;
  colLabel: string;
};

const GRAY = [0, 1, 3, 2]; // 그레이 코드: 00, 01, 11, 10
export const GRAY_LABELS = ['00', '01', '11', '10'];

// 묶음 색: 종이색 바탕에서 글자로 써도 읽히는 짙은 색. 색만으로 가리지 않게 아래 그림에는 번호도 붙인다.
const COLORS = [
  '#1D5FBF', // blue
  '#2E7D32', // green
  '#B45F06', // orange
  '#C2317E', // pink
  '#7B3FB5', // purple
  '#C62828', // red
  '#0F766E', // teal
  '#6B4F2A', // brown
];

export const CONFIGS: Record<number, KMapConfig> = {
  2: { size: 2, vars: ['a', 'b'],           rowBits: 1, colBits: 1, rowLabel: 'a',  colLabel: 'b'  },
  3: { size: 3, vars: ['a', 'b', 'c'],      rowBits: 1, colBits: 2, rowLabel: 'a',  colLabel: 'bc' },
  4: { size: 4, vars: ['a', 'b', 'c', 'd'], rowBits: 2, colBits: 2, rowLabel: 'ab', colLabel: 'cd' },
};

// ============================================================================
// Cell ↔ Minterm mapping (그레이 코드 적용)
// ============================================================================
export function cellToMinterm(row: number, col: number, config: KMapConfig): number {
  const rowVal = config.rowBits === 2 ? GRAY[row] : row;
  const colVal = config.colBits === 2 ? GRAY[col] : col;
  return (rowVal << config.colBits) | colVal;
}

export function mintermToCell(m: number, config: KMapConfig): { row: number; col: number } {
  const rowVal = m >> config.colBits;
  const colVal = m & ((1 << config.colBits) - 1);
  const row = config.rowBits === 2 ? GRAY.indexOf(rowVal) : rowVal;
  const col = config.colBits === 2 ? GRAY.indexOf(colVal) : colVal;
  return { row, col };
}

// ============================================================================
// Quine-McCluskey 간소화
// ============================================================================
function combine(a: string, b: string): string | null {
  let diff = 0, result = '';
  for (let i = 0; i < a.length; i++) {
    if (a[i] === '-' && b[i] === '-') result += '-';
    else if (a[i] === '-' || b[i] === '-') return null;
    else if (a[i] === b[i]) result += a[i];
    else {
      diff++;
      if (diff > 1) return null;
      result += '-';
    }
  }
  return diff === 1 ? result : null;
}

export function getPrimes(bits: number[], varCount: number): string[] {
  let current = Array.from(new Set(bits.map(n => n.toString(2).padStart(varCount, '0'))));
  const primes = new Set<string>();

  while (current.length > 0) {
    const used = new Set<string>();
    const next = new Set<string>();

    for (let i = 0; i < current.length; i++) {
      for (let j = i + 1; j < current.length; j++) {
        const c = combine(current[i], current[j]);
        if (c) {
          next.add(c);
          used.add(current[i]);
          used.add(current[j]);
        }
      }
    }

    for (const c of current) if (!used.has(c)) primes.add(c);
    current = Array.from(next);
  }

  return Array.from(primes);
}

export function primeMinterms(prime: string): number[] {
  const dashes: number[] = [];
  for (let i = 0; i < prime.length; i++) if (prime[i] === '-') dashes.push(i);

  const L = prime.length;
  const result: number[] = [];
  for (let mask = 0; mask < (1 << dashes.length); mask++) {
    let val = 0;
    for (let i = 0; i < L; i++) {
      const shift = L - 1 - i;
      if (prime[i] === '1') val |= (1 << shift);
      else if (prime[i] === '-') {
        const di = dashes.indexOf(i);
        if (mask & (1 << di)) val |= (1 << shift);
      }
    }
    result.push(val);
  }
  return result;
}

function primeToTerm(prime: string, vars: string[]): string {
  let term = '';
  for (let i = 0; i < prime.length; i++) {
    if (prime[i] === '0') term += vars[i] + "'";
    else if (prime[i] === '1') term += vars[i];
  }
  return term || '1';
}

function selectCover(primes: string[], required: number[]): string[] {
  if (required.length === 0 || primes.length === 0) return [];

  const pm = primes.map(p => ({ p, covers: primeMinterms(p).filter(m => required.includes(m)) }));
  const covered = new Set<number>();
  const selected = new Set<string>();

  // 필수 주항 (Essential Prime Implicants)
  for (const m of required) {
    const coverers = pm.filter(x => x.covers.includes(m));
    if (coverers.length === 1) {
      selected.add(coverers[0].p);
      coverers[0].covers.forEach(c => covered.add(c));
    }
  }

  // 탐욕 알고리즘으로 나머지 커버
  while (covered.size < required.length) {
    let best: typeof pm[0] | null = null;
    let bestCount = 0;
    for (const x of pm) {
      if (selected.has(x.p)) continue;
      const u = x.covers.filter(m => !covered.has(m)).length;
      if (u > bestCount) { bestCount = u; best = x; }
    }
    if (!best) break;
    selected.add(best.p);
    best.covers.forEach(c => covered.add(c));
  }

  return Array.from(selected);
}

const literals = (p: string) => p.replace(/-/g, '').length;
const cost = (c: string[]) => c.length * 100 + c.reduce((n, p) => n + literals(p), 0);

/** 가장 짧은 식: 항의 수가 가장 적고, 같으면 글자 수가 적은 것. 빠른 방법(selectCover)의 답이 이미 가장 짧으면 그대로 쓴다.
 *  ties = 똑같이 짧은 답의 수(책의 답과 모양이 다를 수 있음을 알려 주려고 센다) */
export function bestCover(primes: string[], required: number[]): { cover: string[]; ties: number } {
  const quick = selectCover(primes, required);
  const bit = (ms: number[]) => ms.reduce((a, m) => a | (1 << m), 0);
  const need = bit(required);
  const ps = primes.map(p => ({ p, m: bit(primeMinterms(p)), c: 100 + literals(p) }));
  let best = cost(quick), found: string[] = quick;
  const same = new Set<string>();
  const go = (left: number, used: string[], c: number) => {
    if (!left) {
      if (c < best) { best = c; found = used; same.clear(); }
      if (c === best) same.add([...used].sort().join());
      return;
    }
    const low = left & -left;
    for (const x of ps) if (x.m & low && c + x.c <= best) go(left & ~x.m, [...used, x.p], c + x.c);
  };
  go(need, [], 0);
  return { cover: found, ties: same.size };
}

export type Group = { prime: string; cells: number[]; color: string; term: string };

export function simplify(values: CellValue[], config: KMapConfig): { expr: string; groups: Group[]; ties: number } {
  const ones = values.map((v, i) => v === 1 ? i : -1).filter(i => i >= 0);
  const xs = values.map((v, i) => v === 'X' ? i : -1).filter(i => i >= 0);

  if (ones.length === 0) return { expr: '0', groups: [], ties: 1 };
  if (ones.length + xs.length === values.length) return { expr: '1', groups: [], ties: 1 };

  const primes = getPrimes([...ones, ...xs], config.size);
  const { cover, ties } = bestCover(primes, ones);

  const groups: Group[] = cover.map((prime, i) => ({
    prime,
    cells: primeMinterms(prime),
    color: COLORS[i % COLORS.length],
    term: primeToTerm(prime, config.vars),
  }));

  const expr = groups.map(g => g.term).join(' + ');
  return { expr, groups, ties };
}

// ============================================================================
// 묶음 사각형 계산 (wrap-around 지원)
// ============================================================================
export function getGroupRects(cells: number[], config: KMapConfig) {
  const numRows = 1 << config.rowBits;
  const numCols = 1 << config.colBits;
  const positions = cells.map(m => mintermToCell(m, config));

  const rowsUsed = Array.from(new Set(positions.map(p => p.row))).sort((a, b) => a - b);
  const colsUsed = Array.from(new Set(positions.map(p => p.col))).sort((a, b) => a - b);

  const getRanges = (arr: number[], total: number): [number, number][] => {
    if (arr.length === total) return [[0, total - 1]];
    const contiguous = arr.every((n, i) => i === 0 || n === arr[i - 1] + 1);
    if (contiguous) return [[arr[0], arr[arr.length - 1]]];
    if (arr[0] === 0 && arr[arr.length - 1] === total - 1) {
      for (let i = 0; i < arr.length - 1; i++) {
        if (arr[i + 1] !== arr[i] + 1) {
          return [[0, arr[i]], [arr[i + 1], total - 1]];
        }
      }
    }
    return [[arr[0], arr[arr.length - 1]]];
  };

  const rowRanges = getRanges(rowsUsed, numRows);
  const colRanges = getRanges(colsUsed, numCols);

  const rects: { row: number; col: number; rowSpan: number; colSpan: number }[] = [];
  for (const [r1, r2] of rowRanges) {
    for (const [c1, c2] of colRanges) {
      let valid = true;
      for (let r = r1; r <= r2 && valid; r++) {
        for (let c = c1; c <= c2 && valid; c++) {
          if (!cells.includes(cellToMinterm(r, c, config))) valid = false;
        }
      }
      if (valid) rects.push({ row: r1, col: c1, rowSpan: r2 - r1 + 1, colSpan: c2 - c1 + 1 });
    }
  }

  return rects;
}

// ============================================================================
// 묶음 이유: 어떤 변수가 사라지고 남는가
// ============================================================================
/** F = 1 이면 맵 전체를 한 묶음으로 본다(위 결과에는 묶음이 없다) */
export const shownGroups = (r: { expr: string; groups: Group[] }, config: KMapConfig): Group[] => {
  if (r.expr !== '1') return r.groups;
  const prime = '-'.repeat(config.size);
  return [{ prime, cells: primeMinterms(prime), color: COLORS[0], term: '1' }];
};

export type Kept = { name: string; on: boolean };
/** 묶음의 칸을 직접 보고 센다: 0 과 1 이 다 있으면 사라지고, 한 값만 있으면 남는다 */
export function reasonOf(cells: number[], config: KMapConfig): { gone: string[]; kept: Kept[] } {
  const gone: string[] = [], kept: Kept[] = [];
  config.vars.forEach((name, i) => {
    const seen = new Set(cells.map(m => (m >> (config.size - 1 - i)) & 1));
    if (seen.size === 2) gone.push(name); else kept.push({ name, on: seen.has(1) });
  });
  return { gone, kept };
}

/** 양 끝이 이어진 방향. 묶음이 두 조각으로 갈라져 그려지는 쪽 */
export function wrapOf(cells: number[], config: KMapConfig): { row: boolean; col: boolean } {
  const rects = getGroupRects(cells, config);
  return { row: new Set(rects.map(r => r.row)).size > 1, col: new Set(rects.map(r => r.col)).size > 1 };
}
