/** Green garden: large leaves on the front branches. */
import { gardenBase } from '@/scenes/ground';
import { release } from '@/engine/gpu';
import { leafBatch } from '@/engine/mesh';
import type { SeasonKit } from '@/scenes/seasons/kit';

export function createGarden(): SeasonKit {
  const { broadLeaves } = gardenBase().twigs;
  const batch = leafBatch(12, 8, broadLeaves.length, broadLeaves);
  return { meshes: () => [], broadLeaves: batch, dispose: () => release(batch) };
}
