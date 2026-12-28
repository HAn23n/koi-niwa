/** Sakura: blossom on every bough, weeping branches, and petals on the moss. */
import { settings } from '@/domain/settings';
import { gardenBase } from '@/scenes/ground';
import { release } from '@/engine/gpu';
import { leafBatch } from '@/engine/mesh';
import { buildCanopy, meshFrom } from '@/scenes/canopy';
import type { SeasonKit } from '@/scenes/seasons/kit';

export function createSakura(): SeasonKit {
  const c = buildCanopy(gardenBase().twigs);
  const trunks = meshFrom(c.trunks),
    wagasa = meshFrom(c.wagasa),
    streamers = meshFrom(c.streamers);
  const canopy = leafBatch(3, 2, c.blossoms.length, c.blossoms),
    litter = leafBatch(2, 2, c.petals.length, c.petals);
  return {
    meshes: () => (settings.wagasa ? [trunks, wagasa, streamers] : [trunks, streamers]),
    canopy,
    litter,
    dispose: () => [trunks, wagasa, streamers, canopy, litter].forEach(release),
  };
}
