import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { publishAll } from '@/app/state';
import { settings } from '@/domain/settings';
import { loadSave } from '@/services/storage';
import { App } from '@/ui/App';
import { ErrorBoundary } from '@/ui/components/ErrorBoundary';
import '@/ui/styles.css';

const query = new URLSearchParams(location.search),
  garden = query.get('place');
// A link such as /?place=mine opens that garden, whatever was open last.
loadSave(garden === 'mine' || garden === 'classic' ? garden : undefined);
if (garden) {
  // Only once: should that garden fail to start, loading again opens the one that is known to run.
  const address = new URL(location.href);
  address.searchParams.delete('place');
  history.replaceState(null, '', address);
}
// A link such as /?lang=en opens in that language.
const wanted = query.get('lang');
if (wanted === 'th' || wanted === 'en') settings.lang = wanted;
publishAll();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
