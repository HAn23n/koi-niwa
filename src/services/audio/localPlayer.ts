/**
 * Plays the listener's own music files, one after another. The files never leave the device and are forgotten when
 * the page closes.
 */
export interface LocalSong {
  name: string;
  index: number;
  count: number;
}

export function createLocalPlayer(onSong: (song: LocalSong | null) => void) {
  let element: HTMLAudioElement | null = null;
  let files: File[] = [],
    index = 0,
    failures = 0,
    url = '',
    wanted = false;

  const release = () => {
    if (url) URL.revokeObjectURL(url);
    url = '';
  };
  // Autoplay may be refused until the next tap; the play button is there for that.
  const play = () => void element?.play().catch(() => {});
  const load = (next: number) => {
    if (!element) return;
    index = (next + files.length) % files.length;
    release();
    url = URL.createObjectURL(files[index]);
    element.src = url;
    onSong({ name: files[index].name.replace(/\.[^.]+$/, ''), index, count: files.length });
    if (wanted) play();
  };
  const clear = () => {
    element?.pause();
    element?.removeAttribute('src');
    release();
    files = [];
    onSong(null);
  };
  return {
    get active() {
      return files.length > 0;
    },
    open(chosen: File[]) {
      if (!chosen.length) return;
      if (!element) {
        element = new window.Audio();
        element.addEventListener('ended', () => load(index + 1));
        element.addEventListener('playing', () => {
          failures = 0;
        });
        // A file the browser cannot read is passed over; when none can be read, the records come back.
        element.addEventListener('error', () => {
          if (!files.length) return;
          if (++failures >= files.length) clear();
          else load(index + 1);
        });
      }
      files = chosen;
      failures = 0;
      load(0);
    },
    skip(by: number) {
      if (files.length) load(index + by);
    },
    /** Whether music should be sounding now. */
    run(on: boolean) {
      wanted = on;
      if (!files.length) return;
      if (on) play();
      else element?.pause();
    },
    volume(v: number) {
      if (element) element.volume = v;
    },
    clear,
  };
}
