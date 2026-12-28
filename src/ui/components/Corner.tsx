import { changeSettings, openTab, toggleInterface, toggleSound } from '@/app/actions';
import { useMessages } from '../i18n';
import { useApp } from '../useApp';
import { Icon } from './Icon';

export function Corner() {
  const t = useMessages(),
    playing = useApp((s) => s.playing),
    hidden = useApp((s) => s.hidden);
  const dot = useApp((s) => s.bookNew.length > 0 && s.tab !== 'book'),
    bookOpen = useApp((s) => s.tab === 'book'),
    lang = useApp((s) => s.settings.lang);
  const sound = playing ? t.soundOff : t.soundOn,
    eye = hidden ? t.showUi : t.hideUi;
  return (
    <div className="corner">
      <button
        type="button"
        className="lang-button"
        lang={lang === 'th' ? 'en' : 'th'}
        aria-label={t.switchLanguage}
        title={t.switchLanguage}
        onClick={() => changeSettings({ lang: lang === 'th' ? 'en' : 'th' })}
      >
        {lang === 'th' ? 'EN' : 'ไทย'}
      </button>
      <button
        type="button"
        className="sound-button"
        aria-pressed={playing}
        aria-label={sound}
        title={sound + t.shortcut('M')}
        onClick={toggleSound}
      >
        <Icon name="music" also={playing ? undefined : 'slash'} />
      </button>
      <button
        type="button"
        id="dock-book"
        className={dot ? 'book-button new' : 'book-button'}
        aria-expanded={bookOpen}
        aria-controls="panel"
        aria-label={t.tabs.book}
        title={t.tabs.book}
        onClick={() => openTab('book')}
      >
        <Icon name="book" />
      </button>
      <button type="button" className="eye" aria-label={eye} title={eye + t.shortcut('H')} onClick={toggleInterface}>
        <Icon name="eye" also={hidden ? undefined : 'slash'} />
      </button>
    </div>
  );
}
