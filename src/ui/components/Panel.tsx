import type { ReactNode } from 'react';
import { closeTab } from '@/app/actions';
import type { TabId } from '@/app/state';
import type { WallpaperId } from '@/services/wallpaper';
import { useMessages } from '../i18n';
import { AnimalsTab } from '../tabs/AnimalsTab';
import { BookTab } from '../tabs/BookTab';
import { FishTab } from '../tabs/FishTab';
import { GardenTab } from '../tabs/GardenTab';
import { PrefsTab } from '../tabs/PrefsTab';
import { SceneTab } from '../tabs/SceneTab';
import { SoundTab } from '../tabs/SoundTab';
import { WishTab } from '../tabs/WishTab';
import { Icon } from './Icon';

export function Panel({ tab, onWallpaper }: { tab: TabId; onWallpaper(id: WallpaperId): void }) {
  const t = useMessages();
  const content: Record<TabId, () => ReactNode> = {
    scene: () => <SceneTab />,
    garden: () => <GardenTab />,
    fish: () => <FishTab />,
    life: () => <AnimalsTab />,
    sound: () => <SoundTab />,
    wish: () => <WishTab />,
    prefs: () => <PrefsTab onWallpaper={onWallpaper} />,
    book: () => <BookTab />,
  };
  const close = () => {
    document.getElementById(`dock-${tab}`)?.focus();
    closeTab();
  };
  return (
    <section className={tab === 'book' ? 'panel paper' : 'panel'} id="panel" aria-labelledby="panel-title">
      <header>
        <h2 id="panel-title">{t.tabs[tab]}</h2>
        <button type="button" className="panel-close" aria-label={t.close} onClick={close}>
          <Icon name="x" />
        </button>
      </header>
      {/* The key puts a newly opened tab back at the top. */}
      <div className="panel-body" key={tab}>
        {content[tab]()}
      </div>
    </section>
  );
}
