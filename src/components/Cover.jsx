import { useEffect, useRef } from 'react';
import { Food3D } from './Splash.jsx';
import { fmtDate } from '../lib/stock.js';

// Aliments autour du titre.
// [aliment, gauche %, haut % (grand écran), gauche %, haut % (téléphone : bandes en haut et en bas), taille, rotation]
const AROUND = [
  ['tomato', 6, 8, 2, 2, 84, -10],
  ['carrot', 34, 3, 22, 1, 70, 15],
  ['cheese', 66, 5, 42, 3, 64, 8],
  ['milk', 4, 38, 62, 1, 70, 6],
  ['banana', 82, 24, 80, 3, 80, -12],
  ['eggplant', 8, 70, 2, 86, 78, 10],
  ['fish', 84, 56, 22, 89, 64, -6],
  ['strawberry', 30, 84, 42, 86, 62, 12],
  ['blueberries', 64, 86, 62, 88, 58, 0],
  ['broccoli', 86, 80, 80, 85, 70, -8],
];

// Page de couverture affichée à l'ouverture, avant la liste.
export default function Cover({ rows, onEnter, leaving }) {
  const btn = useRef(null);
  const foods = useRef(null);
  useEffect(() => { btn.current?.focus({ preventScroll: true, focusVisible: false }); }, []);
  // Relief : les aliments s'inclinent doucement en suivant la souris ou le doigt
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const move = (e) => {
      const el = foods.current;
      if (!el) return;
      const x = e.clientX / window.innerWidth - 0.5;
      const y = e.clientY / window.innerHeight - 0.5;
      el.style.setProperty('--px', `${(x * 16).toFixed(2)}deg`);
      el.style.setProperty('--py', `${(-y * 12).toFixed(2)}deg`);
    };
    window.addEventListener('pointermove', move);
    return () => window.removeEventListener('pointermove', move);
  }, []);

  const next = rows.filter((r) => r.c.outDate).sort((a, b) => a.c.outDate - b.c.outDate)[0];
  const out = rows.filter((r) => r.c.now <= 0).length;

  return (
    <section className={`cover${leaving ? ' leaving' : ''}`} aria-labelledby="coverTitle">
      <div ref={foods} className="cover-foods" aria-hidden="true">
        {AROUND.map(([name, x, y, mx, my, size, rot], i) => (
          <Food3D key={name} name={name} className="floater"
            style={{ '--x': `${x}%`, '--y': `${y}%`, '--mx': `${mx}%`, '--my': `${my}%`, '--s': size, '--r': `${rot}deg`, '--i': i }} />
        ))}
      </div>

      <div className="cover-card">
        <p className="cover-kicker">Bienvenue dans</p>
        <h1 id="coverTitle">Mon stock de nourriture</h1>
        <p className="cover-sub">Ce qu'il te reste, combien de jours ça va durer, et quand racheter.</p>

        <ul className="cover-stats">
          {rows.length ? (
            <>
              <li><b>{rows.length}</b> produit{rows.length > 1 ? 's' : ''} suivi{rows.length > 1 ? 's' : ''}</li>
              {next && <li>À racheter en premier : <b>{next.it.name}</b> ({fmtDate(next.c.outDate)})</li>}
              {out > 0 && <li className="warn"><b>{out}</b> produit{out > 1 ? 's' : ''} épuisé{out > 1 ? 's' : ''}</li>}
            </>
          ) : (
            <li>Ton garde-manger est vide pour l'instant : ajoute ton premier produit.</li>
          )}
        </ul>

        <button ref={btn} type="button" className="btn primary cover-go" onClick={onEnter}>
          Ouvrir mon stock <span aria-hidden="true">→</span>
        </button>
      </div>
    </section>
  );
}
