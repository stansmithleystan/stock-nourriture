// Choix du mode de suivi d'un produit.
export const MODE_HELP = {
  auto: "Chaque jour, le stock baisse tout seul de ta consommation habituelle (sauf si tu notes autre chose ce jour-là).",
  manual: "Le stock ne baisse que quand tu notes « J'ai consommé ». La consommation habituelle sert seulement à estimer la durée.",
};

export default function ModeSwitch({ value, onChange, id }) {
  const v = value === 'manual' ? 'manual' : 'auto';
  return (
    <div className="seg" role="radiogroup" aria-labelledby={id}>
      {[['auto', 'Automatique'], ['manual', 'Manuel']].map(([k, l]) => (
        <button key={k} type="button" role="radio" aria-checked={v === k} className={v === k ? 'on' : ''}
          onClick={() => v !== k && onChange(k)}>
          {l}
        </button>
      ))}
    </div>
  );
}
