import { callBird } from '@/app/actions';
import type { Settings } from '@/domain/settings';
import { Chip, Group, Note, Range, Switch, Tiles } from '../components/controls';
import { useMessages } from '../i18n';
import { useApp } from '../useApp';

const COATS: Record<Settings['coat'], string> = {
  orange: '#d98a3c',
  black: '#2a282b',
  calico: 'linear-gradient(100deg,#f1e8da 38%,#d98a3c 38% 68%,#2a282b 68%)',
  grey: 'repeating-linear-gradient(100deg,#a9a49d 0 6px,#5e5a56 6px 9px)',
  white: '#f3ecdf',
  siam: 'radial-gradient(circle,#4a2d20 32%,#e2cba8 60%)',
  tux: 'linear-gradient(#2a282b 55%,#f1e8da 55%)',
  spot: 'radial-gradient(circle at 30% 35%,#4a2a14 12%,transparent 14%),radial-gradient(circle at 68% 62%,#4a2a14 12%,transparent 14%),#cf9a52',
};
const EYES: Record<Settings['eyec'], string> = {
  auto: 'linear-gradient(90deg,#7d9430 50%,#d99a1c 50%)',
  gold: '#dda21c',
  green: '#7fae34',
  blue: '#4a9bd8',
  copper: '#c4611f',
};
const keys = <K extends string>(o: Record<K, unknown>) => Object.keys(o) as K[];

export function AnimalsTab() {
  const { life: t, animals, none } = useMessages(),
    s = useApp((state) => state.settings),
    count = (n: number) => (n ? animals(n) : none);
  return (
    <>
      <Range setting="flies" title={t.dragonflies} min={0} max={4} step={1} format={count} />
      <Range setting="butts" title={t.butterflies} min={0} max={6} step={1} format={count} />
      <Range setting="fireflies" title={t.fireflies} min={0} max={80} step={5} format={count} />
      <Group>
        <Switch setting="frog" title={t.frog} />
        <Switch setting="turtle" title={t.turtle} />
        <Switch setting="cat" title={t.cat} />
        <Switch setting="bird" title={t.bird} />
        <Switch setting="birdPair" title={t.birdPair} />
        <Switch setting="ducks" title={t.ducks} />
        <Switch setting="rabbit" title={t.rabbit} />
        <Switch setting="squirrel" title={t.squirrel} />
        <Switch setting="owl" title={t.owl} />
        <Note>{t.guestNote}</Note>
      </Group>
      {s.cat && (
        <>
          <Tiles
            setting="coat"
            title={t.coat}
            columns={4}
            options={keys(COATS).map((value) => ({ value, label: t.coats[value], swatch: COATS[value] }))}
          />
          <Tiles
            setting="face"
            title={t.face}
            options={keys(t.faces).map((value) => ({ value, label: t.faces[value] }))}
          />
          <Tiles
            setting="eyec"
            title={t.eyes}
            options={keys(EYES).map((value) => ({ value, label: t.eyeColors[value], swatch: EYES[value] }))}
          />
        </>
      )}
      {s.bird && (
        <Group>
          <Chip onClick={callBird}>{t.callBird}</Chip>
          <Note>{t.callBirdNote}</Note>
        </Group>
      )}
      <Note>{s.theme === 'winter' ? t.winterNote : s.lotus ? t.insectNote : t.lotusNote}</Note>
    </>
  );
}
