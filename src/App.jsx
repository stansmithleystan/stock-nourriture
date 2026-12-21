import { useEffect, useMemo, useState } from 'react';
import Header from './components/Header.jsx';
import ItemCard from './components/ItemCard.jsx';
import QuickCalc from './components/QuickCalc.jsx';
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

export default function App() {
  const [state, actions] = useStock();
  const day = useDay();
  const n = state.days;
  const rows = useMemo(() => state.items.map((it) => ({ it, c: calc(it, n) })), [state.items, n, day]);

  const [form, setForm] = useState(null); // { item } | null
  const [adj, setAdj] = useState(null); // { item, mode } | null

  return (
    <>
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
        {state.sample && (
          <p className="meta">Exemple de départ : 1 kg de riz à 1,89 €, 200 g par jour. Modifie-le ou supprime-le.</p>
        )}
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
