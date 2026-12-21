import { useEffect, useRef, useState } from 'react';
import ModeSwitch, { MODE_HELP } from './ModeSwitch.jsx';
import { CATS, catOf, guessCat } from '../lib/categories.js';
import { STEP, U, baseUnit, calc, eur, fmtIn, inUnit, iso, show, snap, today, unitsFor } from '../lib/stock.js';

// Feuille modale : en bas de l'écran sur mobile, centrée sur grand écran.
function Sheet({ title, hint, onClose, onSubmit, submitLabel = 'Enregistrer', children }) {
  const ref = useRef(null);
  useEffect(() => {
    // Pas de close() au démontage : il enverrait un événement « close » qui referme
    // aussitôt la fenêtre (React monte les effets deux fois en développement).
    // Retirer le <dialog> de la page suffit à le faire disparaître.
    const d = ref.current;
    if (!d.open) d.showModal();
  }, []);
  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      <form onSubmit={(e) => { e.preventDefault(); onSubmit(); }}>
        <div className="grip" aria-hidden="true" />
        <h2>{title}</h2>
        {hint && <p className="hint">{hint}</p>}
        {children}
        <div className="fbtn">
          <button type="button" className="btn ghost" onClick={onClose}>Annuler</button>
          <button type="submit" className="btn primary">{submitLabel}</button>
        </div>
      </form>
    </dialog>
  );
}

const num = (v) => +String(v).replace(',', '.') || 0;

export function ProductDialog({ item, onClose, onSave }) {
  const [f, setF] = useState(() =>
    item
      ? {
          name: item.name, cat: catOf(item), qu: item.qu, uu: item.uu, start: item.start, mode: item.mode || 'auto',
          qty: String(inUnit(item.qty, item.qu)), use: String(inUnit(item.use, item.uu)),
          price: item.up ? String(+(item.up * item.qty).toFixed(2)) : '',
        }
      : { name: '', cat: 'autre', qty: '', qu: 'kg', use: '', uu: 'g', price: '', start: iso(today()), mode: 'auto' },
  );
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));
  // Tant que la catégorie n'a pas été choisie à la main, on la devine d'après le nom
  const [catTouched, setCatTouched] = useState(!!item);
  const setName = (e) => {
    const name = e.target.value;
    setF((p) => ({ ...p, name, cat: catTouched ? p.cat : guessCat(name) }));
  };
  const setQu = (e) => {
    const qu = e.target.value;
    setF((p) => ({ ...p, qu, uu: U[p.uu].b === U[qu].b ? p.uu : baseUnit(U[qu].b) }));
  };

  return (
    <Sheet title={item ? 'Modifier le produit' : 'Ajouter un produit'} onClose={onClose}
      onSubmit={() => onSave({ ...f, qty: num(f.qty), use: num(f.use), price: num(f.price) })}>
      <div className="f">
        <label htmlFor="fName">Produit</label>
        <input id="fName" required placeholder="ex. Riz, pâtes, lait…" value={f.name} onChange={setName}
          autoFocus={!item} enterKeyHint="next" />
      </div>
      <div className="f">
        <label htmlFor="fCat">Catégorie</label>
        <select id="fCat" value={f.cat} onChange={(e) => { setCatTouched(true); set('cat')(e); }}>
          {CATS.map((c) => <option key={c.id} value={c.id}>{c.icon} {c.label}</option>)}
        </select>
        {!catTouched && f.name.trim() && <span className="hint">Proposée d'après le nom, tu peux la changer.</span>}
      </div>
      <div className="f">
        <label htmlFor="fQty">Quantité achetée</label>
        <div className="two">
          <input id="fQty" type="number" step="any" min="0" required inputMode="decimal" value={f.qty} onChange={set('qty')} />
          <select aria-label="Unité de la quantité" value={f.qu} onChange={setQu}>
            {unitsFor().map((k) => <option key={k}>{k}</option>)}
          </select>
        </div>
      </div>
      <div className="f">
        <span className="flabel" id="fModeL">Suivi du stock</span>
        <ModeSwitch id="fModeL" value={f.mode} onChange={(mode) => setF((p) => ({ ...p, mode }))} />
        <span className="hint">{MODE_HELP[f.mode]}</span>
      </div>
      <div className="f">
        <label htmlFor="fUse">{f.mode === 'manual' ? "J'en utilise environ par jour" : "J'en utilise chaque jour"}</label>
        <div className="two">
          <input id="fUse" type="number" step="any" min="0" required={f.mode !== 'manual'} inputMode="decimal"
            placeholder={f.mode === 'manual' ? 'facultatif' : ''} value={f.use} onChange={set('use')} />
          <select aria-label="Unité de la consommation" value={f.uu} onChange={set('uu')}>
            {unitsFor(U[f.qu].b).map((k) => <option key={k}>{k}</option>)}
          </select>
        </div>
      </div>
      <div className="f">
        <label htmlFor="fPrice">Prix payé (€)</label>
        <input id="fPrice" type="number" step="0.01" min="0" inputMode="decimal" placeholder="ex. 1,89" value={f.price}
          onChange={set('price')} />
        <span className="hint">Prix total pour la quantité achetée. Laisse vide si tu ne le connais pas.</span>
      </div>
      <div className="f">
        <label htmlFor="fDate">Acheté le</label>
        <input id="fDate" type="date" required value={f.start} onChange={set('start')} />
        <span className="hint">Le compte des jours démarre à cette date.</span>
      </div>
    </Sheet>
  );
}

export function AdjustDialog({ item, mode, onClose, onSave }) {
  const restock = mode === 'restock';
  const [qty, setQty] = useState('');
  const [u, setU] = useState(item.qu);
  const [price, setPrice] = useState('');
  const now = calc(item, 0).now;

  return (
    <Sheet
      title={restock ? "J'en ai racheté" : 'Corriger le stock actuel'}
      hint={restock
        ? `La quantité s'ajoute à ce qu'il te reste aujourd'hui (${show(now, item.base)}).`
        : "Indique ce que tu as vraiment dans tes placards aujourd'hui."}
      submitLabel="Valider"
      onClose={onClose}
      onSubmit={() => onSave(num(qty) * U[u].f, num(price))}>
      <div className="f">
        <label htmlFor="aQty">Quantité</label>
        <div className="two">
          <input id="aQty" type="number" step="any" min="0" required inputMode="decimal" autoFocus value={qty}
            onChange={(e) => setQty(e.target.value)} />
          <select aria-label="Unité" value={u} onChange={(e) => setU(e.target.value)}>
            {unitsFor(item.base).map((k) => <option key={k}>{k}</option>)}
          </select>
        </div>
      </div>
      {restock && (
        <div className="f">
          <label htmlFor="aPrice">Prix payé pour ce rachat (€)</label>
          <input id="aPrice" type="number" step="0.01" min="0" inputMode="decimal" placeholder="facultatif" value={price}
            onChange={(e) => setPrice(e.target.value)} />
        </div>
      )}
    </Sheet>
  );
}

// Petite fenêtre « J'ai consommé » : barre à glisser dans l'unité choisie.
export function EatDialog({ item, unit, onClose, onSave }) {
  const c = calc(item, 0);
  const [u, setU] = useState(unit);
  const toU = (base, uu = u) => base / U[uu].f;
  // Max de la barre : ce qui reste (au moins deux portions, pour pouvoir noter un écart)
  const maxFor = (uu) => Math.max(STEP[uu] * 10, snap(Math.ceil(toU(Math.max(c.now, item.use * 2), uu) / STEP[uu]) * STEP[uu], uu));
  const max = maxFor(u);
  const [v, setV] = useState(() => Math.min(maxFor(unit), snap(toU(item.use, unit), unit) || STEP[unit]));

  const changeUnit = (nu) => { // on garde la même quantité en changeant d'unité
    setV(Math.min(maxFor(nu), snap((v * U[u].f) / U[nu].f, nu)));
    setU(nu);
  };
  const clamp = (x) => Math.max(0, Math.min(max, snap(x, u)));
  const amount = v * U[u].f;
  const tooMuch = amount > c.now;
  const portion = snap(toU(item.use), u);
  const chips = item.use > 0
    ? [['½ portion', portion / 2], ['Ma portion', portion], ['× 2', portion * 2]].map(([l, x]) => [l, clamp(x)])
    : [];

  return (
    <Sheet title={`J'ai consommé : ${item.name}`} submitLabel="Retirer du stock" onClose={onClose}
      onSubmit={() => amount > 0 && onSave(amount)}>
      <div className="seg" role="radiogroup" aria-label="Unité">
        {unitsFor(item.base).map((k) => (
          <button key={k} type="button" role="radio" aria-checked={k === u} className={k === u ? 'on' : ''}
            onClick={() => changeUnit(k)}>{k}</button>
        ))}
      </div>

      <output className="bigval" htmlFor="eatRange">{fmtIn(v, u)}</output>

      <div className="stepper">
        <button type="button" aria-label={`Moins ${fmtIn(STEP[u], u)}`} onClick={() => setV(clamp(v - STEP[u]))}>−</button>
        <input id="eatRange" type="range" min="0" max={max} step={STEP[u]} value={v}
          aria-valuetext={fmtIn(v, u)} onChange={(e) => setV(+e.target.value)} />
        <button type="button" aria-label={`Plus ${fmtIn(STEP[u], u)}`} onClick={() => setV(clamp(v + STEP[u]))}>+</button>
      </div>
      <div className="scale meta" aria-hidden="true"><span>0</span><span>{fmtIn(max, u)}</span></div>

      {chips.length > 0 && (
        <div className="chips">
          {chips.map(([l, x]) => (
            <button key={l} type="button" className={x === v ? 'on' : ''} onClick={() => setV(x)}>
              {l}<small>{fmtIn(x, u)}</small>
            </button>
          ))}
        </div>
      )}

      <p className={`preview${tooMuch ? ' warn' : ''}`} aria-live="polite">
        {amount <= 0
          ? 'Glisse la barre pour choisir la quantité.'
          : tooMuch
            ? `Attention : c'est plus que ton stock (${show(c.now, item.base)}).`
            : `Il te restera ${show(c.now - amount, item.base)}.`}
      </p>
      {amount > 0 && item.up > 0 && (
        <p className="eatcost" aria-live="polite">
          Coût : <b>{eur(item.up * amount)}</b>
          {c.todayUsed > 0 && <> · total aujourd'hui : <b>{eur(item.up * (c.todayUsed + amount))}</b></>}
        </p>
      )}
    </Sheet>
  );
}
