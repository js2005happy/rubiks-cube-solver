// Cube model for the make.fun Rubik's solver entry.
// Own implementation of the standard Kociemba cubie model: cp/co (8 corners),
// ep/eo (12 edges). A move is a face number 0..5 (U R F D L B) times 3 plus a
// power 0 (quarter), 1 (half), 2 (counter-quarter). Facelet strings are
// Kociemba order: faces U, R, F, D, L, B, nine facelets each, row by row as
// the face is seen from outside with U up for R, F, L and B.

export const FACES = 'URFDLB';

// Corners URF, UFL, ULB, UBR, DFR, DLF, DBL, DRB; edges UR, UF, UL, UB,
// DR, DF, DL, DB, FR, FL, BL, BR.
const URF = 0, UFL = 1, ULB = 2, UBR = 3, DFR = 4, DLF = 5, DBL = 6, DRB = 7;
const UR = 0, UF = 1, UL = 2, UB = 3, DR = 4, DF = 5, DL = 6, DB = 7, FR = 8, FL = 9, BL = 10, BR = 11;

const f = (face: string, n: number): number => 9 * FACES.indexOf(face) + n - 1;
const CORNER_FACELET: number[][] = [
  [f('U', 9), f('R', 1), f('F', 3)], [f('U', 7), f('F', 1), f('L', 3)],
  [f('U', 1), f('L', 1), f('B', 3)], [f('U', 3), f('B', 1), f('R', 3)],
  [f('D', 3), f('F', 9), f('R', 7)], [f('D', 1), f('L', 9), f('F', 7)],
  [f('D', 7), f('B', 9), f('L', 7)], [f('D', 9), f('R', 9), f('B', 7)],
];
const EDGE_FACELET: number[][] = [
  [f('U', 6), f('R', 2)], [f('U', 8), f('F', 2)], [f('U', 4), f('L', 2)], [f('U', 2), f('B', 2)],
  [f('D', 6), f('R', 8)], [f('D', 2), f('F', 8)], [f('D', 4), f('L', 8)], [f('D', 8), f('B', 8)],
  [f('F', 6), f('R', 4)], [f('F', 4), f('L', 6)], [f('B', 6), f('L', 4)], [f('B', 4), f('R', 6)],
];
const CORNER_COLOR = ['URF', 'UFL', 'ULB', 'UBR', 'DFR', 'DLF', 'DBL', 'DRB'];
const EDGE_COLOR = ['UR', 'UF', 'UL', 'UB', 'DR', 'DF', 'DL', 'DB', 'FR', 'FL', 'BL', 'BR'];

export interface CubieMove {
  cp: number[];
  co: number[];
  ep: number[];
  eo: number[];
}

// The six face turns. cp[to] is the position the cubie now at `to` came
// from; co[to] the twist added there. A clockwise turn moves cubies
// clockwise round the face as seen from outside it.
export const BASIC: CubieMove[] = [
  { cp: [UBR, URF, UFL, ULB, DFR, DLF, DBL, DRB], co: [0, 0, 0, 0, 0, 0, 0, 0],
    ep: [UB, UR, UF, UL, DR, DF, DL, DB, FR, FL, BL, BR], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [DFR, UFL, ULB, URF, DRB, DLF, DBL, UBR], co: [2, 0, 0, 1, 1, 0, 0, 2],
    ep: [FR, UF, UL, UB, BR, DF, DL, DB, DR, FL, BL, UR], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [UFL, DLF, ULB, UBR, URF, DFR, DBL, DRB], co: [1, 2, 0, 0, 2, 1, 0, 0],
    ep: [UR, FL, UL, UB, DR, FR, DL, DB, UF, DF, BL, BR], eo: [0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0] },
  { cp: [URF, UFL, ULB, UBR, DLF, DBL, DRB, DFR], co: [0, 0, 0, 0, 0, 0, 0, 0],
    ep: [UR, UF, UL, UB, DF, DL, DB, DR, FR, FL, BL, BR], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [URF, ULB, DBL, UBR, DFR, UFL, DLF, DRB], co: [0, 1, 2, 0, 0, 2, 1, 0],
    ep: [UR, UF, BL, UB, DR, DF, FL, DB, FR, UL, DL, BR], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [URF, UFL, UBR, DRB, DFR, DLF, ULB, DBL], co: [0, 0, 1, 2, 0, 0, 2, 1],
    ep: [UR, UF, UL, BR, DR, DF, DL, BL, FR, FL, UB, DB], eo: [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1] },
];

export class Cube {
  cp: number[];
  co: number[];
  ep: number[];
  eo: number[];

  constructor(o?: Cube) {
    this.cp = o ? o.cp.slice() : [0, 1, 2, 3, 4, 5, 6, 7];
    this.co = o ? o.co.slice() : [0, 0, 0, 0, 0, 0, 0, 0];
    this.ep = o ? o.ep.slice() : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
    this.eo = o ? o.eo.slice() : [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  }

  clone(): Cube {
    return new Cube(this);
  }

  cornerMultiply(m: CubieMove): Cube {
    const cp = new Array<number>(8);
    const co = new Array<number>(8);
    for (let to = 0; to < 8; to++) {
      const from = m.cp[to];
      cp[to] = this.cp[from];
      co[to] = (this.co[from] + m.co[to]) % 3;
    }
    this.cp = cp;
    this.co = co;
    return this;
  }

  edgeMultiply(m: CubieMove): Cube {
    const ep = new Array<number>(12);
    const eo = new Array<number>(12);
    for (let to = 0; to < 12; to++) {
      const from = m.ep[to];
      ep[to] = this.ep[from];
      eo[to] = (this.eo[from] + m.eo[to]) % 2;
    }
    this.ep = ep;
    this.eo = eo;
    return this;
  }

  turn(m: number): Cube {
    const face = BASIC[(m / 3) | 0];
    for (let k = 0; k <= m % 3; k++) this.cornerMultiply(face).edgeMultiply(face);
    return this;
  }

  apply(moves: number[]): Cube {
    for (const m of moves) this.turn(m);
    return this;
  }

  isSolved(): boolean {
    for (let i = 0; i < 8; i++) if (this.cp[i] !== i || this.co[i] !== 0) return false;
    for (let i = 0; i < 12; i++) if (this.ep[i] !== i || this.eo[i] !== 0) return false;
    return true;
  }

  toFacelets(): string {
    const out = new Array<string>(54);
    for (let i = 0; i < 6; i++) out[9 * i + 4] = FACES[i];
    for (let i = 0; i < 8; i++)
      for (let n = 0; n < 3; n++) out[CORNER_FACELET[i][(n + this.co[i]) % 3]] = CORNER_COLOR[this.cp[i]][n];
    for (let i = 0; i < 12; i++)
      for (let n = 0; n < 2; n++) out[EDGE_FACELET[i][(n + this.eo[i]) % 2]] = EDGE_COLOR[this.ep[i]][n];
    return out.join('');
  }

  static fromFacelets(s: string): Cube | null {
    if (typeof s !== 'string' || !/^[URFDLB]{54}$/.test(s)) return null;
    for (let i = 0; i < 6; i++) if (s[9 * i + 4] !== FACES[i]) return null;
    const c = new Cube();
    const seenC = new Set<number>();
    for (let i = 0; i < 8; i++) {
      let ori = 0;
      while (ori < 3 && s[CORNER_FACELET[i][ori]] !== 'U' && s[CORNER_FACELET[i][ori]] !== 'D') ori++;
      if (ori === 3) return null;
      const col1 = s[CORNER_FACELET[i][(ori + 1) % 3]];
      const col2 = s[CORNER_FACELET[i][(ori + 2) % 3]];
      const j = CORNER_COLOR.findIndex((cc) => cc[0] === s[CORNER_FACELET[i][ori]] && cc[1] === col1 && cc[2] === col2);
      if (j < 0 || seenC.has(j)) return null;
      seenC.add(j);
      c.cp[i] = j;
      c.co[i] = ori;
    }
    const seenE = new Set<number>();
    for (let i = 0; i < 12; i++) {
      const a = s[EDGE_FACELET[i][0]];
      const b = s[EDGE_FACELET[i][1]];
      let j = EDGE_COLOR.findIndex((ec) => ec[0] === a && ec[1] === b);
      let o = 0;
      if (j < 0) {
        j = EDGE_COLOR.findIndex((ec) => ec[0] === b && ec[1] === a);
        o = 1;
      }
      if (j < 0 || seenE.has(j)) return null;
      seenE.add(j);
      c.ep[i] = j;
      c.eo[i] = o;
    }
    if (c.toFacelets() !== s) return null;
    return c;
  }
}

export const moveName = (m: number): string => FACES[(m / 3) | 0] + ['', '2', "'"][m % 3];

export function parseMoves(text: string): number[] | null {
  const out: number[] = [];
  for (const tok of text.split(/\s+/)) {
    if (tok === '') continue;
    const m = /^([URFDLB])([2']?)$/.exec(tok);
    if (m === null) return null;
    out.push(FACES.indexOf(m[1]) * 3 + (m[2] === '' ? 0 : m[2] === '2' ? 1 : 2));
  }
  return out;
}

/** The inverse of a move list: reversed, each move inverted. */
export function invertMoves(moves: number[]): number[] {
  return moves.slice().reverse().map((m) => ((m / 3) | 0) * 3 + (m % 3 === 0 ? 2 : m % 3 === 2 ? 0 : 1));
}

/** The inverse cube: undoing this cube's permutation and orientation. */
export function invertCube(cube: Cube): Cube {
  const inv = new Cube();
  for (let i = 0; i < 8; i++) {
    inv.cp[cube.cp[i]] = i;
    inv.co[cube.cp[i]] = (3 - cube.co[i]) % 3;
  }
  for (let i = 0; i < 12; i++) {
    inv.ep[cube.ep[i]] = i;
    inv.eo[cube.ep[i]] = cube.eo[i];
  }
  return inv;
}

// ------------------------------------------------------------------
// Whole-cube rotations, for solving under a different UD axis.
// A rotation is a 3D signed permutation; facelets are located by their
// 3D position and outward normal, derived from the net above.
// ------------------------------------------------------------------

const FACE_NORMAL: number[][] = [[0, 1, 0], [1, 0, 0], [0, 0, 1], [0, -1, 0], [-1, 0, 0], [0, 0, -1]];

function faceletPos(face: number, r: number, c: number): number[] {
  switch (face) {
    case 0: return [c - 2, 1, r - 2]; // U: rows B->F, cols L->R
    case 1: return [1, 2 - r, 2 - c]; // R: rows U->D, cols F->B
    case 2: return [c - 2, 2 - r, 1]; // F: rows U->D, cols L->R
    case 3: return [c - 2, -1, 2 - r]; // D: rows F->B, cols L->R
    case 4: return [-1, 2 - r, c - 2]; // L: rows U->D, cols B->F
    default: return [2 - c, 2 - r, -1]; // B: rows U->D, cols R->L
  }
}

const posKey = (p: number[], n: number[]): string => p.join(',') + '|' + n.join(',');
const POS_TO_INDEX = new Map<string, number>();
for (let f = 0; f < 6; f++)
  for (let r = 1; r <= 3; r++)
    for (let c = 1; c <= 3; c++)
      POS_TO_INDEX.set(posKey(faceletPos(f, r, c), FACE_NORMAL[f]), f * 9 + (r - 1) * 3 + (c - 1));

export interface Rotation {
  // perm[j]: the old facelet position that moves to new position j.
  perm: number[];
  // faceMap[newFace]: the old face that is now at newFace.
  faceMap: number[];
  // fwdMap[oldFace]: the new face an old face moves to (colour relabel).
  fwdMap: number[];
  // invertPower: a reflection reverses turn direction (quarter turns swap
  // with counter-quarters); rotations do not.
  invertPower: boolean;
}

export function makeRotation(rot: (p: number[]) => number[]): Rotation {
  const perm = new Array<number>(54);
  const faceMap = new Array<number>(6).fill(-1);
  for (let f = 0; f < 6; f++)
    for (let r = 1; r <= 3; r++)
      for (let c = 1; c <= 3; c++) {
        const j = POS_TO_INDEX.get(posKey(rot(faceletPos(f, r, c)), rot(FACE_NORMAL[f]))) as number;
        perm[j] = f * 9 + (r - 1) * 3 + (c - 1);
        if (r === 2 && c === 2) faceMap[(j / 9) | 0] = f;
      }
  const fwdMap = new Array<number>(6).fill(-1);
  for (let n = 0; n < 6; n++) fwdMap[faceMap[n]] = n;
  return { perm, faceMap, fwdMap, invertPower: false };
}

/** A reflection: mirror across the x = 0 plane (L and R swap sides). */
export const MIRROR: Rotation = (() => {
  const r = makeRotation(([x, y, z]) => [-x, y, z]);
  return { ...r, invertPower: true };
})();

/** Compose two transforms: apply `a` first, then `b`. */
export function composeTransforms(a: Rotation, b: Rotation): Rotation {
  const perm = new Array<number>(54);
  for (let j = 0; j < 54; j++) perm[j] = a.perm[b.perm[j]];
  const faceMap = new Array<number>(6).fill(-1);
  const fwdMap = new Array<number>(6).fill(-1);
  for (let n = 0; n < 6; n++) {
    faceMap[n] = a.faceMap[b.faceMap[n]];
    fwdMap[n] = b.fwdMap[a.fwdMap[n]];
  }
  return { perm, faceMap, fwdMap, invertPower: a.invertPower !== b.invertPower };
}

// Identity, and the two 90-degree rotations that put a different axis on
// U/D: RX turns F onto U (new UD axis = old FB axis), RZ turns R onto U
// (new UD axis = old RL axis).
export const ROT_IDENTITY = makeRotation((p) => p);
export const ROT_RX = makeRotation(([x, y, z]) => [x, z, -y]);
export const ROT_RZ = makeRotation(([x, y, z]) => [-y, x, z]);
export const ROTATIONS: Rotation[] = [ROT_IDENTITY, ROT_RX, ROT_RZ];
// All twelve orientation frames: three rotations, each plain or mirrored.
export const TRANSFORMS: Rotation[] = (() => {
  const out: Rotation[] = [];
  for (const r of ROTATIONS) {
    out.push(r);
    out.push(composeTransforms(r, MIRROR));
  }
  return out;
})();

/** Rotate the cube (rigid motion) and relabel colours so centres match. */
export function rotateFacelets(s: string, rot: Rotation): string {
  let o = '';
  for (let j = 0; j < 54; j++) o += FACES[rot.fwdMap[FACES.indexOf(s[rot.perm[j]])]];
  return o;
}

/** Map moves solved in the rotated frame back to the original frame. */
export function mapMovesBack(moves: number[], rot: Rotation): number[] {
  return moves.map((m) => {
    const p = m % 3;
    const q = rot.invertPower ? (p === 0 ? 2 : p === 2 ? 0 : 1) : p;
    return rot.faceMap[(m / 3) | 0] * 3 + q;
  });
}
