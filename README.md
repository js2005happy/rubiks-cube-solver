# Rubik's Cube Solver

[![make.fun](https://img.shields.io/badge/make.fun-bounty-blue)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129)
[![score](https://img.shields.io/badge/practice%20score-721246-green)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129)

A Kociemba two-phase Rubik's cube solver, written from scratch in
erasable TypeScript for the make.fun bounty
[Make the best Rubik's cube solver](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129).

## How it works

- `cube.ts` — a cubie model (corner/edge permutation and orientation),
  the 18 face turns, whole-cube rotations, and a mirror (reflection)
  transform, with move mapping between frames.
- `twophase.ts` — a Kociemba two-phase search: phase 1 drives the cube
  into the subgroup H (oriented corners/edges, middle slice aligned),
  phase 2 finishes inside H. Pruning tables are built by BFS from the
  coordinates (twist, flip, slice, corner and edge permutations, parity).
  The search is budgeted by nodes counted, never by the clock, so two
  runs write identical output.
- `main.ts` — reads the ten cubes from the input directory and solves
  each under six frames (three whole-cube orientations, each plain and
  inverted), keeping the shortest solution found. A first-solution pass
  always runs first, so every cube gets a valid answer of at most 22
  moves even if a later frame's budget runs out.

## Running it

```sh
MAKEFUN_INPUT_DIR=<input dir> MAKEFUN_OUTPUT_DIR=<output dir> node main.ts
```

It writes `<output>/<id>/solution.txt` for each cube, a space-separated
list of moves such as `R U R' U'`.

## Development grade

Practice set, kit scorer (`program/scorer/score.ts`):

- **Score 721,246** — house baseline (make.fun two-phase 1.0.0) scores
  **564,967** on the same set, so this beats the baseline by 156,279
  points (+27.7%).
- Solution lengths: 16, 18, 18, 20, 17, 19, 20, 19, 20, 17 — average
  18.4 moves (par averages 14.7). All 10 instances answered.
- Runtime: about 27 s wall / 19 s CPU on the development machine
  (Node 24), well inside the 60 s wall budget; the search is bounded
  by node budgets, not by the clock, so a slower machine still
  finishes within the budget.
