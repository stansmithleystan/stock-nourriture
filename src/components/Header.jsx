import { useEffect, useState } from 'react';
import Splash from './Splash.jsx';
import { addDays, eur, fmtDate, today } from '../lib/stock.js';

const PRESETS = [7, 14, 30, 60, 90];
const plural = (n, w) => `${w}${n > 1 ? 's' : ''}`;

export default function Header({ days, setDays, rows, onHome, onDay }) {
  const [draft, setDraft] = useState(String(days));
  useEffect(() => setDraft(String(days)), [days]);

  const outs = rows.filter((r) => r.c.missing > 0 || r.c.later === 0).length;
  const firstOut = rows.filter((r) => r.c.outDate).sort((a, b) => a.c.outDate - b.c.outDate)[0];
  const sum = (f) => eur(rows.reduce((s, r) => s + f(r), 0));

  const stats = [
    [rows.length, plural(rows.length, 'produit')],
    [sum((r) => (r.it.up || 0) * r.c.todayUsed), "consommé aujourd'hui"],
    [outs, `${plural(outs, 'épuisé')} dans ${days} j`],
    firstOut
      ? [firstOut.it.name, `à racheter en premier (${fmtDate(firstOut.c.outDate)})`]
      : ['—', 'rien ne manque'],
    [sum((r) => r.it.spent || 0), 'dépensé au total'],
    [sum((r) => (r.it.up || 0) * r.it.use), 'coût par jour'],
    [sum((r) => (r.it.up || 0) * r.it.use * days), `coût sur ${days} j`],
    [sum((r) => (r.it.up || 0) * r.c.missing), `courses à prévoir pour ${days} j`],
  ];

  return (
    <header className="hero">
      <Splash />
      <button type="button" className="home-btn" onClick={onHome}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 11 12 3l9 8M5.5 9.5V20h5v-6h3v6h5V9.5" fill="none" stroke="currentColor" strokeWidth="2.2"
            strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Accueil
      </button>
      <button type="button" className="home-btn tab-btn" onClick={onDay}>
        <span aria-hidden="true">🍽️</span> Consommé le…
      </button>
      <div className="wrap">
        <div className="title">
          <h1>Mon stock de nourriture</h1>
          <p>
            Ajoute ce que tu as acheté et ce que tu en utilises par jour. L'appli calcule ce qu'il te reste aujourd'hui,
            au bout du nombre de jours que tu choisis, et le jour où tu seras à court.
          </p>
        </div>

        <section className="horizon" aria-label="Horizon de calcul">
          <label htmlFor="days">
            Voir mon stock dans…{' '}
            <span className="dlabel">
              {days} {plural(days, 'jour')} (le {fmtDate(addDays(today(), days))})
            </span>
          </label>
          <div className="hrow">
            <input id="days" type="range" min="1" max="120" value={Math.min(days, 120)}
              onChange={(e) => setDays(e.target.value)} />
            <input className="dnum" type="number" min="1" max="999" inputMode="numeric" aria-label="Nombre de jours (saisie)"
              value={draft} onChange={(e) => setDraft(e.target.value)} onBlur={() => setDays(draft)}
              onKeyDown={(e) => e.key === 'Enter' && setDays(draft)} />
          </div>
          <div className="presets">
            {PRESETS.map((p) => (
              <button key={p} type="button" className={p === days ? 'on' : ''} aria-pressed={p === days}
                onClick={() => setDays(p)}>
                {p} j
              </button>
            ))}
          </div>
          <div className="sum">
            {stats.map(([v, l]) => (
              <div key={l}><b>{v}</b>{l}</div>
            ))}
          </div>
        </section>
      </div>
    </header>
  );
}
