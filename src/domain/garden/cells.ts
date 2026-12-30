/** The grid of the player's garden: which cells are water. */
export const COLS = 64,
  ROWS = 48,
  CELL = 0.25;
/** x, z, width and depth of the plot in metres. */
export const PLOT = [-8, -9, 16, 12] as const;

/** Row by row from the corner of the plot; 1 = water. */
export const emptyCells = () => new Uint8Array(COLS * ROWS);

/** Sets every cell whose middle lies within `r` of a point. Changes `cells`. */
export function paint(cells: Uint8Array, x: number, z: number, r: number, value: 0 | 1) {
  for (let j = 0; j < ROWS; j++)
    for (let i = 0; i < COLS; i++)
      if (Math.hypot(PLOT[0] + (i + 0.5) * CELL - x, PLOT[1] + (j + 0.5) * CELL - z) <= r) cells[j * COLS + i] = value;
}

const STREAM = { from: [2.2, -4], to: [4.5, -5.7], r: 0.25, steps: 28 };

/** A large pond, a small one, a stream between them and a basin that is only for show. */
export function starterCells() {
  const cells = emptyCells();
  for (const [x, z, r] of [
    [0, -3, 1.9],
    [1.2, -2.6, 1.7],
    [-1.4, -3.3, 1.5],
    [5.2, -6.2, 1.1],
    [-5.5, -0.5, 0.4],
  ])
    paint(cells, x, z, r, 1);
  const { from, to, r, steps } = STREAM;
  for (let i = 0; i <= steps; i++)
    paint(cells, from[0] + ((to[0] - from[0]) * i) / steps, from[1] + ((to[1] - from[1]) * i) / steps, r, 1);
  return cells;
}
