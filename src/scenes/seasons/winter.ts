/** Winter: pine needles and tufts of snow. */
import { settings } from '@/domain/settings';
import { gardenBase } from '@/scenes/ground';
import { release } from '@/engine/gpu';
import { leafBatch } from '@/engine/mesh';
import { buildCanopy, meshFrom } from '@/scenes/canopy';
import { buildFoliage } from '@/scenes/foliage';
import type { SeasonKit } from '@/scenes/seasons/kit';

export function createWinter(): SeasonKit {
  const { twigs } = gardenBase(),
    c = buildCanopy(twigs),
    f = buildFoliage(twigs, c);
  const trunks = meshFrom(c.trunks),
    wagasa = meshFrom(c.wagasa),
    snow = meshFrom(f.snow);
  const canopy = leafBatch(3, 1, f.pine.length, f.pine);
  return {
    meshes: () => (settings.wagasa ? [trunks, wagasa, snow] : [trunks, snow]),
    canopy,
    dispose: () => [trunks, wagasa, snow, canopy].forEach(release),
  };
}
