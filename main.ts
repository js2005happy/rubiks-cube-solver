// Entry point for the make.fun Rubik's solver entry.
// Reads /input/<id>/cube.txt (ten cubes, i001..i010), writes a solution
// for each to /output/<id>/solution.txt. Input and output directories come
// from MAKEFUN_INPUT_DIR / MAKEFUN_OUTPUT_DIR, defaulting to /input and
// /output as the grader mounts them.
//
// Method: Kociemba two-phase search (twophase.ts) run under six frames --
// three whole-cube orientations, each plain and inverted -- keeping the
// shortest solution found. Each frame gets the same node budget, and a
// frame stops early once its solution is 17 moves or fewer. The search
// counts nodes, never the clock, so two runs write the same bytes.
// A first-solution pass (identity frame, first solution of at most 22
// moves) always runs first, so every cube has a valid answer even if a
// later frame's budget runs out before it finds one.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, invertCube, invertMoves, mapMovesBack, moveName, rotateFacelets, ROTATIONS } from './cube.ts';
import { initTables, solve } from './twophase.ts';

const INPUT_DIR = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Node budget per two-phase run. The first solution of a cube costs at
// most about 1.2M nodes; 5M leaves room to look for shorter ones.
const NODES_PER_RUN = 5000000;
// Stop improving a frame once its solution is this short.
const STOP_AT = 17;
// Hard cap on a solution: the baseline's first solution is at most 22.
const MAX_LENGTH = 22;

function solveCube(facelets: string): number[] {
  const cube = Cube.fromFacelets(facelets);
  if (cube === null) throw new Error('cube.txt names no cube');

  // Fallback first: the first solution of at most 22 moves, identity frame.
  const fallback = solve(cube, { maxLength: MAX_LENGTH, nodes: NODES_PER_RUN, first: true, useTwistFlip: true });
  let best: number[] | null = fallback.moves;
  if (best !== null && best.length <= STOP_AT) return best;

  // Six frames: three orientations, each plain and inverted. A solution
  // found for the inverted cube inverts back to a solution for the cube.
  for (const rot of ROTATIONS) {
    const rotated = Cube.fromFacelets(rotateFacelets(facelets, rot));
    if (rotated === null) throw new Error('rotated cube names no cube');
    const frames: Cube[] = [rotated, invertCube(rotated)];
    for (let v = 0; v < frames.length; v++) {
      if (best !== null && best.length <= STOP_AT) return best;
      const { moves } = solve(frames[v], {
        maxLength: MAX_LENGTH,
        nodes: NODES_PER_RUN,
        stopAt: STOP_AT,
        useTwistFlip: true,
      });
      if (moves === null) continue;
      let m = v === 1 ? invertMoves(moves) : moves;
      m = mapMovesBack(m, rot);
      if (best === null || m.length < best.length) best = m;
    }
  }
  // The fallback guarantees a solution; this is unreachable in practice.
  if (best === null) throw new Error('no solution found');
  return best;
}

initTables(true);

const ids = readdirSync(INPUT_DIR).sort();
for (const id of ids) {
  const facelets = readFileSync(join(INPUT_DIR, id, 'cube.txt'), 'utf8').trim();
  const moves = solveCube(facelets);
  mkdirSync(join(OUTPUT_DIR, id), { recursive: true });
  writeFileSync(join(OUTPUT_DIR, id, 'solution.txt'), moves.map(moveName).join(' ') + '\n');
}
