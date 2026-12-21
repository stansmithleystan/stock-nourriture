import { useEffect, useId, useState } from 'react';
import { LOW, U, eur, fmtDate, inUnit, isManual, level, parse, show, unitsFor } from '../lib/stock.js';
import { EatDialog } from './Dialogs.jsx';
import ModeSwitch, { MODE_HELP } from './ModeSwitch.jsx';

function UnitSelect({ base, value, onChange, label = 'Unité' }) {
  return (
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
      {unitsFor(base).map((k) => <option key={k}>{k}</option>)}
    </select>
  );
}

export default function ItemCard({ it, c, n, actions, onAdjust, onEdit }) {
  const b = it.base;
  const manual = isManual(it);
  const panelId = useId();
  const [open, setOpen] = useState(false);
  const [eatUnit, setEatUnit] = useState(null); // unité choisie → ouvre la petite fenêtre
  const [useV, setUseV] = useState(String(inUnit(it.use, it.uu)));
  const [sure, setSure] = useState(false);

  useEffect(() => setUseV(String(inUnit(it.use, it.uu))), [it.use, it.uu]);
  useEffect(() => {
    if (!sure) return;
    const t = setTimeout(() => setSure(false), 4000);
    return () => clearTimeout(t);
  }, [sure]);

  const lv = level(it, c);
  const pct = lv * 100;
  const status = c.now <= 0 ? 'out' : c.daysLeft < n ? 'low' : 'ok';
  const daysTxt = c.now <= 0
    ? ['0', 'épuisé']
    : c.daysLeft === Infinity
      ? (manual ? ['?', "pas d'estimation"] : ['∞', 'pas de conso'])
      : [Math.floor(c.daysLeft), (Math.floor(c.daysLeft) > 1 ? 'jours' : 'jour') + (manual ? ' (estim.)' : '')];
  const ration = c.now / n;

  const commitUse = () => {
    const v = Math.max(0, +String(useV).replace(',', '.') || 0);
    if (Math.abs(v * U[it.uu].f - it.use) < 1e-9) return;
    actions.setUse(it.id, v, it.uu);
  };

  return (
    <article className={`item${open ? ' open' : ''}`}>
      {/* Partie simple : toujours visible, appuyer pour voir le détail */}
      <button type="button" className="head" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen((o) => !o)}>
        <span className="name">
          <span className="nm"><strong>{it.name}</strong>{manual && <span className="mode-badge">manuel</span>}</span>
          <span className="chev" aria-hidden="true">▾</span></span>
        <span className="kpis">
          <span><b>{show(c.now, b)}</b>reste</span>
          <span className={`days ${status}`}><b>{daysTxt[0]}</b>{daysTxt[1]}</span>
        </span>
        <span className={`bar${lv < LOW ? ' low' : ''}`} aria-hidden="true"><i style={{ width: `${pct}%` }} /></span>
      </button>

      <div className="tin">
        <span className="tinlabel" id={`tl${it.id}`}>
          J'ai consommé
          {c.todayUsed > 0 && (
            <span className="meta"> · déjà {show(c.todayUsed, b)} aujourd'hui{it.up > 0 && <> (<b className="cost">{eur(it.up * c.todayUsed)}</b>)</>}</span>
          )}
        </span>
        <div className="unitbtns" role="group" aria-labelledby={`tl${it.id}`}>
          {unitsFor(b).map((k) => (
            <button key={k} type="button" className={k === it.uu ? 'main' : ''} onClick={() => setEatUnit(k)}>
              {k === 'pièce(s)' ? 'pièces' : `en ${k}`}
            </button>
          ))}
        </div>
      </div>
      {eatUnit && (
        <EatDialog item={it} unit={eatUnit} onClose={() => setEatUnit(null)}
          onSave={(v) => { actions.eat(it.id, v); setEatUnit(null); }} />
      )}

      {/* Détail : prix, ration, réglages */}
      <div id={panelId} className="detail" hidden={!open}>
        <p className="meta">
          {show(it.qty, b)} au {fmtDate(parse(it.start))} · {show(it.use, b)} par jour{manual ? ' (estimation)' : ''}
          {' · '}suivi {manual ? 'manuel' : 'automatique'}
        </p>

        <div className="figs three">
          <div className={c.later <= 0 ? 'bad' : ''}><b>{show(c.later, b)}</b>reste dans {n} j</div>
          <div><b>{c.outDate ? fmtDate(c.outDate) : c.now <= 0 ? 'déjà fini' : 'jamais'}</b>date d'épuisement</div>
          <div>
            <b>{show(c.todayUsed, b)}</b>consommé aujourd'hui
            {it.up > 0 && <span className="cost">soit {eur(it.up * c.todayUsed)}</span>}
            {c.todayUsed > 0 && (
              <button type="button" className="link" onClick={() => actions.uneat(it.id)}>remettre à zéro</button>
            )}
          </div>
        </div>

        <div className="ration">
          <span>
            Pour que ça dure <b>{n} jours</b> : <b>{show(ration, b)} par jour maximum</b>
            {c.now > 0 && it.use > 0 &&
              (it.use > ration ? ` (tu en utilises ${show(it.use, b)}, c'est trop)` : ' (ta consommation actuelle passe)')}
          </span>
          {c.now > 0 && Math.abs(it.use - ration) > 0.01 && (
            <button type="button" className="btn sun" onClick={() => actions.ration(it.id)}>Appliquer cette ration</button>
          )}
        </div>

        {c.missing > 0 && (
          <div className="note">
            Pour tenir {n} jours, il te manque <b>{show(c.missing, b)}</b> {manual
              ? `(besoin estimé : ${show(it.use * n, b)} pour ${n} jours).`
              : `(besoin total : ${show(it.use * (c.el + n), b)} depuis l'achat).`}
          </div>
        )}

        {it.up ? (
          <div className="figs money">
            <div><b>{eur(it.up * (b === 'pc' ? 1 : 1000))}</b>prix {b === 'g' ? 'au kg' : b === 'ml' ? 'au litre' : 'à la pièce'}</div>
            <div><b>{eur(it.up * it.use)}</b>coût par jour</div>
            <div><b>{eur(it.up * it.use * n)}</b>coût pour {n} j</div>
            <div><b>{eur(it.up * c.now)}</b>valeur restante</div>
            <div><b>{eur(it.spent || 0)}</b>total dépensé</div>
            {c.missing > 0 && <div className="bad"><b>{eur(it.up * c.missing)}</b>à prévoir pour racheter</div>}
          </div>
        ) : (
          <p className="meta">Ajoute le prix avec « Modifier » pour voir le coût par jour.</p>
        )}

        <div className="cur">
          <span className="flabel" id={`m${it.id}`}>Suivi du stock</span>
          <ModeSwitch id={`m${it.id}`} value={it.mode} onChange={(m) => actions.setMode(it.id, m)} />
          <span className="hint">{MODE_HELP[manual ? 'manual' : 'auto']}</span>
        </div>

        <div className="cur">
          <label htmlFor={`u${it.id}`}>{manual ? 'Ma consommation estimée (par jour)' : 'Ma consommation actuelle (par jour)'}</label>
          <div className="two">
            <input id={`u${it.id}`} type="number" step="any" min="0" inputMode="decimal" value={useV}
              onChange={(e) => setUseV(e.target.value)} onBlur={commitUse}
              onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} />
            <UnitSelect base={b} value={it.uu} onChange={(u) => actions.setUseUnit(it.id, u)} />
          </div>
        </div>

        <div className="acts">
          <button type="button" onClick={() => onAdjust(it, 'restock')}>+ J'en ai racheté</button>
          <button type="button" onClick={() => onAdjust(it, 'set')}>Corriger le stock</button>
          <button type="button" onClick={() => onEdit(it)}>Modifier</button>
          <button type="button" className={sure ? 'danger' : ''}
            onClick={() => (sure ? actions.remove(it.id) : setSure(true))}>
            {sure ? 'Confirmer la suppression' : 'Supprimer'}
          </button>
        </div>
      </div>
    </article>
  );
}
