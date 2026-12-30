import { openTab } from '@/app/actions';
import type { TabId } from '@/app/state';
import { place } from '@/domain/place';
import { useMessages } from '../i18n';
import { useApp } from '../useApp';
import { Icon, type IconName } from './Icon';

const ITEMS: { id: TabId; icon: IconName }[] = [
  { id: 'scene', icon: 'scene' },
  { id: 'garden', icon: 'blossom' },
  { id: 'fish', icon: 'fish' },
  { id: 'life', icon: 'life' },
  { id: 'sound', icon: 'sound' },
  { id: 'wish', icon: 'wish' },
  { id: 'prefs', icon: 'settings' },
];

export function Dock() {
  const t = useMessages(),
    tab = useApp((s) => s.tab);
  return (
    <nav className="dock" aria-label={t.dock}>
      {/* No animals live on the plot yet. */}
      {ITEMS.filter(({ id }) => place.kind !== 'mine' || id !== 'life').map(({ id, icon }) => (
        <button
          key={id}
          type="button"
          id={`dock-${id}`}
          aria-expanded={tab === id}
          aria-controls="panel"
          onClick={() => openTab(id)}
        >
          <Icon name={icon} />
          <span>{t.tabs[id]}</span>
        </button>
      ))}
    </nav>
  );
}
