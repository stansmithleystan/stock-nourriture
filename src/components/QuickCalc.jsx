import { useState } from 'react';
import { U, show, unitsFor } from '../lib/stock.js';

export default function QuickCalc() {
  const [qty, setQty] = useState('1');
  const [u, setU] = useState('kg');
  const [days, setDays] = useState('30');

  const q = (+String(qty).replace(',', '.') || 0) * U[u].f;
  const d = Math.max(1, Math.round(+days) || 1);
  const per = q / d;

  return (
    <section className="calc" aria-labelledby="ctitle">
      <h2 id="ctitle">Combien par jour pour que ça dure ?</h2>
      <div className="cgrid">
        <label>Quantité que j'ai
          <input type="number" step="any" min="0" inputMode="decimal" value={qty} onChange={(e) => setQty(e.target.value)} />
        </label>
        <label>Unité
          <select value={u} onChange={(e) => setU(e.target.value)}>
            {unitsFor().map((k) => <option key={k}>{k}</option>)}
          </select>
        </label>
        <label className="wide">Je veux que ça dure (jours)
          <input type="number" min="1" inputMode="numeric" value={days} onChange={(e) => setDays(e.target.value)} />
        </label>
      </div>
      <div className="cres" aria-live="polite">
        {q > 0 ? (
          <>
            Maximum <b>{show(per, U[u].b)}</b> par jour pour tenir {d} jour{d > 1 ? 's' : ''}.
            <br />
            <span className="meta">
              Calcul : {show(q, U[u].b)} ÷ {d} jours. Par semaine, ça fait {show(per * 7, U[u].b)}.
            </span>
          </>
        ) : (
          <span className="meta">Entre une quantité.</span>
        )}
      </div>
    </section>
  );
}
