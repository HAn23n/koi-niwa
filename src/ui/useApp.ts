import { useSyncExternalStore } from 'react';
import { app, type AppState } from '@/app/state';

/** Reads one part of the state. The selector must return something already in the state, never a new object. */
export const useApp = <T>(select: (state: AppState) => T): T =>
  useSyncExternalStore(app.subscribe, () => select(app.get()));
