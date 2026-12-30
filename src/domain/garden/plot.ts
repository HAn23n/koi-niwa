/** The player's own garden in place of the classic one, and every change to it while it is open. */
import { boats } from '@/domain/boats';
import { emit } from '@/domain/events';
import { pond, settleFish } from '@/domain/fish';
import { CATALOG } from '@/domain/garden/catalog';
import { emptyCells, starterCells } from '@/domain/garden/cells';
import { type Item, type Layout, decodeCells, encodeCells, itemCentre, parseLayout } from '@/domain/garden/layout';
import { buildShore } from '@/domain/garden/ponds';
import { choosePlace } from '@/domain/place';
import { clearance, setObstacles, setShore } from '@/domain/pond';
import { wishes } from '@/domain/wishes';

/** The garden as it lies there now. Only `openPlot` and `setLayout` change it. */
export const garden: { layout: Layout; cells: Uint8Array } = {
  layout: { water: '', items: [] },
  cells: emptyCells(),
};

/** What fish swim around, turned with the items: their front looks to +z, +x, -z, -x. */
const obstacles = (items: readonly Item[]) =>
  items.flatMap((item) => {
    const [x, z] = itemCentre(item),
      c = [1, 0, -1, 0][item.turn],
      s = [0, 1, 0, -1][item.turn];
    return (CATALOG[item.id].blocks ?? []).map(([bx, bz, r]) => [x + c * bx + s * bz, z - s * bx + c * bz, r] as const);
  });

/** Without water a fish can live in, the starter ponds are used instead. */
export function openPlot(layout: Layout = { water: encodeCells(starterCells()), items: [] }): void {
  const cells = decodeCells(layout.water),
    shore = cells && buildShore(cells);
  if (!shore?.basins.length) return openPlot(parseLayout(layout)!);
  choosePlace('mine');
  setShore(shore);
  setObstacles(obstacles(layout.items));
  Object.assign(garden, { layout, cells });
}

/** The one way to change the open garden: edits, undo and redo. Listeners hear of it when everything agrees again. */
export function setLayout(next: Layout) {
  const water = next.water !== garden.layout.water;
  if (water) {
    const cells = decodeCells(next.water)!;
    setShore(buildShore(cells));
    garden.cells = cells;
  }
  garden.layout = next;
  setObstacles(obstacles(next.items));
  settleFish();
  const afloat = (o: { x: number; z: number }) => clearance(o.x, o.z) >= 0;
  pond.pellets = pond.pellets.filter(afloat);
  for (const list of [boats, wishes]) for (let i = list.length; i--;) if (!afloat(list[i])) list.splice(i, 1);
  emit('gardenChanged', water);
}

export function closePlot() {
  choosePlace('classic');
  setShore(null);
}
