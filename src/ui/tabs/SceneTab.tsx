import { changeSettings, startBreathing } from '@/app/actions';
import { CITIES, type CityId } from '@/domain/cities';
import { place } from '@/domain/place';
import type { Settings } from '@/domain/settings';
import { Chip, Group, Label, Note, Range, Switch, Tiles } from '../components/controls';
import { useLocale, useMessages } from '../i18n';
import type { Messages } from '../i18n/th';
import { useApp } from '../useApp';

const PRESETS: Record<keyof Messages['scene']['preset'], Partial<Settings>> = {
  mistyMorning: { time: 'dawn', weather: 'mist', theme: 'garden' },
  sunnyNoon: { time: 'day', weather: 'clear', theme: 'garden' },
  sakuraDusk: { time: 'dusk', weather: 'clear', theme: 'sakura' },
  redDusk: { time: 'dusk', weather: 'clear', theme: 'autumn' },
  snowNight: { time: 'night', weather: 'clear', theme: 'winter', lamps: true, floatLamps: true },
  fireflyNight: { time: 'night', weather: 'clear', theme: 'garden', lamps: true, floatLamps: true, fireflies: 40 },
  drizzle: { time: 'day', weather: 'rain', theme: 'garden', rainAmt: 0.6 },
};

export function SceneTab() {
  const { scene: t } = useMessages(),
    weather = useApp((s) => s.settings.weather),
    winter = useApp((s) => s.settings.theme === 'winter');
  return (
    <>
      <Group>
        <Label title={t.presets} />
        <div className="chips">
          {(Object.keys(PRESETS) as (keyof typeof PRESETS)[]).map((id) => (
            <Chip key={id} onClick={() => changeSettings(PRESETS[id])}>
              {t.preset[id]}
            </Chip>
          ))}
        </div>
      </Group>
      {/* The plot has its own camera. */}
      {place.kind !== 'mine' && (
        <Tiles
          setting="view"
          title={t.view}
          options={[
            { value: 'pond', label: t.views.pond, icon: 'day' },
            { value: 'low', label: t.views.low, icon: 'cam' },
            { value: 'under', label: t.views.under, icon: 'fish' },
          ]}
        />
      )}
      <Group>
        <button type="button" className="go soft" onClick={startBreathing}>
          {t.relax}
        </button>
        <Note>{t.relaxNote}</Note>
      </Group>
      <Tiles
        setting="time"
        title={t.time}
        options={(['dawn', 'day', 'dusk', 'night'] as const).map((id) => ({ value: id, label: t.times[id], icon: id }))}
      />
      <Tiles
        setting="time"
        title={t.times.auto}
        hideTitle
        wide
        options={[{ value: 'auto', label: t.times.auto, icon: 'auto' }]}
      />
      <Tiles
        setting="weather"
        title={t.weather}
        options={[
          { value: 'clear', label: t.weathers.clear, icon: 'day' },
          { value: 'mist', label: t.weathers.mist, icon: 'mist' },
          winter
            ? { value: 'rain', label: t.heavySnow, icon: 'snow' }
            : { value: 'rain', label: t.weathers.rain, icon: 'rain' },
        ]}
      />
      {weather === 'mist' && <Range setting="mistAmt" title={t.mistAmount} min={0.2} max={1} step={0.05} />}
      {weather === 'rain' && (
        <Range setting="rainAmt" title={winter ? t.snowAmount : t.rainAmount} min={0.2} max={1.6} step={0.1} />
      )}
      {weather === 'rain' && !winter && (
        <Group>
          <Switch setting="bolt" title={t.lightning} />
        </Group>
      )}
      <Range setting="wind" title={t.wind} min={0} max={2} step={0.1} />
      <LiveWeatherGroup />
    </>
  );
}

function LiveWeatherGroup() {
  const { scene: t, cities } = useMessages(),
    on = useApp((s) => s.settings.live),
    city = useApp((s) => s.settings.city);
  return (
    <Group>
      <Switch setting="live" title={t.live} />
      {on && (
        <>
          <select
            className="sel"
            aria-label={t.city}
            value={city}
            onChange={(e) => changeSettings({ city: e.target.value as CityId })}
          >
            {(Object.keys(CITIES) as CityId[]).map((id) => (
              <option key={id} value={id}>
                {cities[id]}
              </option>
            ))}
          </select>
          <LiveReport />
        </>
      )}
    </Group>
  );
}

function LiveReport() {
  const { scene: t, cities } = useMessages(),
    locale = useLocale(),
    live = useApp((s) => s.live);
  const city = useApp((s) => s.settings.city),
    weather = useApp((s) => s.settings.weather);
  if (live.state === 'loading') return <Note>{t.liveLoading}</Note>;
  if (live.state === 'failed') return <Note>{t.liveFailed}</Note>;
  const time = new Date(live.at).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
  return (
    <Note>
      {t.liveNow(cities[city], t.liveWeathers[weather], live.wind, time)}{' '}
      <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
        {t.liveSource}
      </a>
    </Note>
  );
}
