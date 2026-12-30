import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { publishAll } from '@/app/state';
import { openPlot } from '@/domain/garden/plot';
import { settings } from '@/domain/settings';
import { loadSave } from '@/services/storage';
import { App } from '@/ui/App';
import { ErrorBoundary } from '@/ui/components/ErrorBoundary';
import '@/ui/styles.css';

const query = new URLSearchParams(location.search);
// Not finished, so nothing on the page leads here yet.
if (query.get('place') === 'mine') openPlot();
loadSave();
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
