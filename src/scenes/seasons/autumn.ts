/** Autumn: red maple on the same boughs, and fallen leaves on the moss. */
import { settings } from '@/domain/settings';
import { gardenBase } from '@/scenes/ground';
import { release } from '@/engine/gpu';
import { leafBatch } from '@/engine/mesh';
import { buildCanopy, meshFrom } from '@/scenes/canopy';
import { buildFoliage } from '@/scenes/foliage';
import type { SeasonKit } from '@/scenes/seasons/kit';

export function createAutumn(): SeasonKit {
  const { twigs } = gardenBase(),
    c = buildCanopy(twigs),
    f = buildFoliage(twigs, c);
  const trunks = meshFrom(c.trunks),
    wagasa = meshFrom(c.wagasa);
  const canopy = leafBatch(3, 2, f.maples.length, f.maples),
    litter = leafBatch(2, 2, f.mapleLitter.length, f.mapleLitter);
  return {
    meshes: () => (settings.wagasa ? [trunks, wagasa] : [trunks]),
    canopy,
    litter,
    dispose: () => [trunks, wagasa, canopy, litter].forEach(release),
  };
}
