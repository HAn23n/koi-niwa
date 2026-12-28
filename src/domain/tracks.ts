/** The record shelf. Titles live in the translations; the colour is the record label. */
import type { Settings, Theme } from '@/domain/settings';

export const TRACKS = [
  { id: 'garden', color: '#86a55c' },
  { id: 'sakura', color: '#e58fa9' },
  { id: 'piano', color: '#d8ad5c' },
  { id: 'lofi', color: '#cf6f47' },
  { id: 'box', color: '#86b1cf' },
  { id: 'moon', color: '#7d82bd' },
  { id: 'ranat', color: '#b98a3a' },
] as const;
export type TrackId = (typeof TRACKS)[number]['id'];

const SEASON_TRACK: Record<Theme, TrackId> = { garden: 'garden', sakura: 'sakura', autumn: 'piano', winter: 'box' };
export const currentTrack = (s: Settings): TrackId => (s.track === 'auto' ? SEASON_TRACK[s.theme] : s.track);
