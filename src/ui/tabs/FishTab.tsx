import { changePet } from '@/app/actions';
import { place } from '@/domain/place';
import { grown, KIND_COUNT, type Pet, petStage } from '@/domain/pets';
import { Group, Label, Note, Range, Switch } from '../components/controls';
import { useMessages } from '../i18n';
import { useApp } from '../useApp';

export function FishTab() {
  const { fish: t, animals } = useMessages(),
    pets = useApp((s) => s.pets);
  return (
    <>
      <Range
        setting={place.kind === 'mine' ? 'gardenFishN' : 'fishN'}
        title={t.count}
        min={1}
        max={20}
        step={1}
        format={animals}
      />
      <Range setting="fishSp" title={t.speed} min={0.4} max={1.8} step={0.1} />
      <Range setting="fishSz" title={t.size} min={0.7} max={1.3} step={0.05} />
      <Group>
        <Switch setting="fry" title={t.fry} />
        <Note>{t.fryNote}</Note>
      </Group>
      <Group>
        <Label title={t.mine} />
        <Note>{t.mineNote}</Note>
        <div className="pets">
          {pets.map((pet, id) => (
            <PetCard key={id} id={id} pet={pet} />
          ))}
        </div>
      </Group>
    </>
  );
}

function PetCard({ id, pet }: { id: number; pet: Pet }) {
  const { fish: t } = useMessages(),
    hasFry = useApp((s) => s.settings.fry);
  return (
    <div className="pet">
      <div className="top">
        <input
          value={pet.name}
          maxLength={16}
          aria-label={t.name(id + 1)}
          onChange={(e) => changePet(id, { name: e.target.value })}
        />
        <button type="button" className="new" onClick={() => changePet(id, { seed: Math.random() })}>
          {t.shuffle}
        </button>
      </div>
      <div className="kinds" role="group" aria-label={t.pattern}>
        {Array.from({ length: KIND_COUNT }, (_, kind) => (
          <button
            key={kind}
            type="button"
            className={`k${kind}`}
            title={t.kinds[kind]}
            aria-label={t.kinds[kind]}
            aria-pressed={pet.kind === kind}
            onClick={() => changePet(id, { kind })}
          />
        ))}
      </div>
      <div className="grow">
        <i>
          <b style={{ width: `${Math.round(4 + 96 * grown(pet.meals))}%` }} />
        </i>
        <span>
          {t.eaten(pet.meals)} · {t.stages[petStage(pet.meals, hasFry)]}
        </span>
      </div>
    </div>
  );
}
