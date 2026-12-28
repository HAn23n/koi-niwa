import { clearWater } from '@/app/actions';
import { Chip, Group, Note, Range, Switch, Tiles } from '../components/controls';
import { useMessages } from '../i18n';
import { useApp } from '../useApp';

export function GardenTab() {
  const { garden: t } = useMessages(),
    { theme, lamps, floatLamps } = useApp((s) => s.settings);
  return (
    <>
      <Tiles
        setting="theme"
        title={t.season}
        columns={2}
        options={[
          { value: 'garden', label: t.seasons.garden, icon: 'leaf' },
          { value: 'sakura', label: t.seasons.sakura, icon: 'blossom' },
          { value: 'autumn', label: t.seasons.autumn, icon: 'maple' },
          { value: 'winter', label: t.seasons.winter, icon: 'snow' },
        ]}
      />
      <Range setting="leaves" title={t.falling[theme]} min={0} max={2} step={0.1} />
      {theme !== 'garden' && <Range setting="bloom" title={t.bloom[theme]} min={0.3} max={1} step={0.05} />}
      {(theme === 'sakura' || theme === 'autumn') && (
        <>
          <Range setting="carpet" title={t.carpet[theme]} min={0} max={1} step={0.05} />
          <Group>
            <Chip onClick={clearWater}>{t.clear}</Chip>
            <Note>{t.clearNote}</Note>
          </Group>
        </>
      )}
      {theme !== 'garden' && (
        <Group>
          {theme !== 'winter' && <Switch setting="gusts" title={t.gusts} />}
          <Switch setting="wagasa" title={t.umbrella} />
        </Group>
      )}
      <Range setting="moss" title={t.moss} min={0} max={1} step={0.05} />
      <Range setting="duck" title={t.duckweed} min={0} max={1} step={0.05} />
      <Group>
        <Switch setting="lotus" title={t.lotus} />
        <Switch setting="shishi" title={t.bamboo} />
        <Switch setting="toro" title={t.toro} />
        <Switch setting="glowShroom" title={t.mushrooms} />
        <Switch setting="torii" title={t.torii} />
        <Switch setting="waterfall" title={t.waterfall} />
        {theme === 'winter' && <Switch setting="snowman" title={t.snowman} />}
        <Switch setting="realMoon" title={t.realMoon} />
      </Group>
      <Group>
        <Switch setting="lamps" title={t.lamps} />
      </Group>
      {lamps && <Range setting="lampN" title={t.lampCount} min={1} max={4} step={1} format={String} />}
      <Group>
        <Switch setting="floatLamps" title={t.floatLamps} />
      </Group>
      {floatLamps && <Range setting="floatN" title={t.floatCount} min={1} max={8} step={1} format={String} />}
      <Note>{t.lampsNote}</Note>
    </>
  );
}
