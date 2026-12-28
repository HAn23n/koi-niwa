/** Builds a season the first time it is shown, and keeps only the last few on the GPU. */
import { type Theme, settings } from '@/domain/settings';
import { createAutumn } from '@/scenes/seasons/autumn';
import { createGarden } from '@/scenes/seasons/garden';
import type { SeasonKit } from '@/scenes/seasons/kit';
import { createSakura } from '@/scenes/seasons/sakura';
import { createWinter } from '@/scenes/seasons/winter';

const CREATE: Record<Theme, () => SeasonKit> = {
  garden: createGarden,
  sakura: createSakura,
  autumn: createAutumn,
  winter: createWinter,
};
const KEEP = 2;
/** Most recently used last. */
const loaded = new Map<Theme, SeasonKit>();

export function currentSeason(): SeasonKit {
  const theme = settings.theme;
  let kit = loaded.get(theme);
  if (kit && [...loaded.keys()].at(-1) === theme) return kit;
  kit ??= CREATE[theme]();
  loaded.delete(theme);
  loaded.set(theme, kit);
  while (loaded.size > KEEP) {
    const [oldest, old] = loaded.entries().next().value!;
    old.dispose();
    loaded.delete(oldest);
  }
  return kit;
}

export const loadedSeasons = () => [...loaded.keys()];
