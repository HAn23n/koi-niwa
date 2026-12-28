/** What a season adds to the shared garden. */
import type { LeafBatch, Mesh } from '@/engine/mesh';

export interface SeasonKit {
  /** Solid parts to draw now, which can depend on settings such as the umbrella. */
  meshes(): Mesh[];
  /** Leaves on the trees, thinned by the "bloom" setting. */
  canopy?: LeafBatch;
  /** Leaves lying on the ground, thinned by the "carpet" setting. */
  litter?: LeafBatch;
  /** The large leaves of the green garden. */
  broadLeaves?: LeafBatch;
  /** Frees everything this season put on the GPU. */
  dispose(): void;
}
