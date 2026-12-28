import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { publishAll } from '@/app/state';
import { settings } from '@/domain/settings';
import { loadSave } from '@/services/storage';
import { App } from '@/ui/App';
import { ErrorBoundary } from '@/ui/components/ErrorBoundary';
import '@/ui/styles.css';

loadSave();
// A link such as /?lang=en opens in that language.
const wanted = new URLSearchParams(location.search).get('lang');
if (wanted === 'th' || wanted === 'en') settings.lang = wanted;
publishAll();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
