import { useMemo, useState } from 'react';
import { addDays, eur, fmtDate, iso, parse, show, today, usedOn } from '../lib/stock.js';

// Onglet « Consommé le… » : les produits utilisés un jour choisi, avec la quantité et le coût.
export default function DayUsage({ items, onBack, onHome }) {
  const t = iso(today());
  const [day, setDay] = useState(t);
  const k = day > t ? t : day;

  const list = useMemo(() => items
    .map((it) => ({ it, ...usedOn(it, k) }))
    .filter((x) => x.v > 0)
    .sort((a, b) => a.it.name.localeCompare(b.it.name, 'fr')), [items, k]);
  const total = list.reduce((s, x) => s + (x.it.up || 0) * x.v, 0);
  const anyEst = list.some((x) => x.est);
  const move = (n) => setDay((d) => { const x = iso(addDays(parse(d), n)); return x > t ? t : x; });

  return (
    <main className="wrap daypage">
    <nav className="daybar">
      <button type="button" className="btn ghost" onClick={onBack}>← Mon stock</button>
      <button type="button" className="btn ghost" onClick={onHome}>Accueil</button>
    </nav>
    <section className="dayuse" aria-labelledby="dutitle">
      <h1 id="dutitle"><span aria-hidden="true">🍽️</span> Consommé le…</h1>
      <div className="dnav">
        <button type="button" className="btn ghost" onClick={() => move(-1)} aria-label="Jour précédent">←</button>
        <input type="date" value={k} max={t} aria-label="Jour"
          onChange={(e) => e.target.value && setDay(e.target.value)} />
        <button type="button" className="btn ghost" onClick={() => move(1)} disabled={k >= t} aria-label="Jour suivant">→</button>
      </div>
      <p className="meta">{k === t ? "Aujourd'hui" : fmtDate(parse(k))}</p>

      {list.length ? (
        <>
          <ul>
            {list.map(({ it, v, est }) => (
              <li key={it.id}>
                <span className="nm">{it.name}{est && <sup title="Consommation habituelle, rien de noté ce jour-là"> *</sup>}</span>
                <span className="q">{show(v, it.base)}{it.up > 0 && <small> · {eur(it.up * v)}</small>}</span>
              </li>
            ))}
          </ul>
          <p className="dtotal">Total : <b>{eur(total)}</b> pour {list.length} produit{list.length > 1 ? 's' : ''}</p>
          {anyEst && <p className="hint">* Estimé : ta consommation habituelle (suivi automatique, rien de noté ce jour-là).</p>}
        </>
      ) : (
        <p className="empty">{items.length ? 'Rien de consommé ce jour-là.' : "Aucun produit pour l'instant."}</p>
      )}
    </section>
    </main>
  );
}
