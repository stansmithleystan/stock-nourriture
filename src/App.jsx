import { useEffect, useMemo, useState } from 'react';
import Header from './components/Header.jsx';
import ItemCard from './components/ItemCard.jsx';
import QuickCalc from './components/QuickCalc.jsx';
import Loader from './components/Loader.jsx';
import Cover from './components/Cover.jsx';
import { AdjustDialog, ProductDialog } from './components/Dialogs.jsx';
import { calc, iso, today } from './lib/stock.js';
import { useStock } from './lib/useStock.js';

// Recalcule quand la date change (appli laissée ouverte après minuit, retour sur l'onglet).
function useDay() {
  const [day, setDay] = useState(() => iso(today()));
  useEffect(() => {
    const check = () => setDay(iso(today()));
    const t = setInterval(check, 60_000);
    document.addEventListener('visibilitychange', check);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', check); };
  }, []);
  return day;
}

const LOADER_MIN_MS = 1500; // le temps de voir danser les aliments
const LEAVE_MS = 420; // durée des animations de sortie (voir styles.css)

// Ouverture : chargement → couverture → appli.
function useIntro() {
  const [phase, setPhase] = useState('loading');
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    let alive = true;
    const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
    Promise.all([fonts, new Promise((r) => setTimeout(r, LOADER_MIN_MS))]).then(() => {
      if (!alive) return;
      setLeaving(true);
      setTimeout(() => { if (alive) { setPhase('cover'); setLeaving(false); } }, LEAVE_MS);
    });
    return () => { alive = false; };
  }, []);

  // Pas de défilement de la page derrière le chargement et la couverture
  useEffect(() => {
    document.body.style.overflow = phase === 'app' ? '' : 'hidden';
  }, [phase]);

  const enter = () => {
    setLeaving(true);
    setTimeout(() => { setPhase('app'); setLeaving(false); window.scrollTo(0, 0); }, LEAVE_MS);
  };
  return { phase, leaving, enter };
}

export default function App() {
  const intro = useIntro();
  const [state, actions] = useStock();
  const day = useDay();
  const n = state.days;
  const rows = useMemo(() => state.items.map((it) => ({ it, c: calc(it, n) })), [state.items, n, day]);

  const [form, setForm] = useState(null); // { item } | null
  const [adj, setAdj] = useState(null); // { item, mode } | null

  return (
    <>
      {intro.phase === 'loading' && <Loader leaving={intro.leaving} />}
      {intro.phase === 'cover' && <Cover rows={rows} onEnter={intro.enter} leaving={intro.leaving} />}

      <div inert={intro.phase !== 'app'}>
      <Header days={n} setDays={actions.setDays} rows={rows} />

      <main className="wrap">
        <div className="listhead">
          <h2>Mes produits</h2>
          <div className="addbar">
            <button type="button" className="btn primary add" onClick={() => setForm({ item: null })}>
              + Ajouter un produit
            </button>
          </div>
        </div>
        <p className="meta">Tes données sont enregistrées dans ce navigateur, sur cet appareil.</p>

        <div className="list">
          {rows.length ? (
            rows.map(({ it, c }) => (
              <ItemCard key={it.id} it={it} c={c} n={n} actions={actions}
                onEdit={(item) => setForm({ item })} onAdjust={(item, mode) => setAdj({ item, mode })} />
            ))
          ) : (
            <p className="empty">Aucun produit. Appuie sur « Ajouter un produit » pour commencer.</p>
          )}
        </div>

        <QuickCalc />
      </main>
      </div>

      {form && (
        <ProductDialog item={form.item} onClose={() => setForm(null)}
          onSave={(f) => { actions.saveProduct(f, form.item?.id); setForm(null); }} />
      )}
      {adj && (
        <AdjustDialog item={adj.item} mode={adj.mode} onClose={() => setAdj(null)}
          onSave={(v, price) => { actions.adjust(adj.item.id, adj.mode, v, price); setAdj(null); }} />
      )}
    </>
  );
}
