/** Opens the player's own garden in place of the classic one. */
import { starterCells } from '@/domain/garden/cells';
import { buildShore } from '@/domain/garden/ponds';
import { choosePlace } from '@/domain/place';
import { setShore } from '@/domain/pond';

/** Without water a fish can live in, the starter ponds are used instead. */
export function openPlot(cells = starterCells()) {
  const shore = buildShore(cells);
  choosePlace('mine');
  setShore(shore.basins.length ? shore : buildShore(starterCells()));
}

export function closePlot() {
  choosePlace('classic');
  setShore(null);
}
