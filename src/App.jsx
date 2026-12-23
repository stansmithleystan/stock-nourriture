import { useEffect, useMemo, useRef, useState } from 'react';
import Header from './components/Header.jsx';
import ItemCard from './components/ItemCard.jsx';
import QuickCalc from './components/QuickCalc.jsx';
import Backup from './components/Backup.jsx';
import Reminder from './components/Reminder.jsx';
import ShoppingList from './components/ShoppingList.jsx';
import DayUsage from './components/DayUsage.jsx';
import { sync } from './lib/notify.js';
import Loader from './components/Loader.jsx';
import Cover from './components/Cover.jsx';
import { AdjustDialog, ProductDialog } from './components/Dialogs.jsx';
import { calc, iso, shoppingList, today } from './lib/stock.js';
import { CATS, catOf } from './lib/categories.js';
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
      // Ouverture depuis la notification : directement la liste de courses, sans la couverture
      setTimeout(() => { if (alive) { setPhase(location.hash === '#courses' ? 'app' : 'cover'); setLeaving(false); } }, LEAVE_MS);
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
  // Retour à la couverture depuis l'appli (bouton « Accueil » de l'en-tête)
  const home = () => { setLeaving(false); setPhase('cover'); };
  return { phase, leaving, enter, home };
}

// Onglet affiché : la liste du stock, ou « Consommé le… » (adresse …#jour, le bouton retour du téléphone marche)
function useView() {
  const get = () => (location.hash === '#jour' ? 'day' : 'stock');
  const [view, setView] = useState(get);
  const pushed = useRef(false); // ouvert depuis l'appli : « retour » revient simplement en arrière
  useEffect(() => {
    const f = () => { const v = get(); if (v === 'stock') pushed.current = false; setView(v); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', f);
    return () => window.removeEventListener('hashchange', f);
  }, []);
  const open = () => { pushed.current = true; location.hash = 'jour'; };
  const close = () => {
    if (pushed.current) { pushed.current = false; history.back(); return; }
    history.replaceState(null, '', location.pathname + location.search);
    setView('stock'); window.scrollTo(0, 0);
  };
  return { view, open, close };
}

export default function App() {
  const intro = useIntro();
  const tab = useView();
  const [state, actions] = useStock();
  const day = useDay();
  const n = state.days;
  const rows = useMemo(() => state.items.map((it) => ({ it, c: calc(it, n) })), [state.items, n, day]);

  const [form, setForm] = useState(null); // { item } | null
  const [adj, setAdj] = useState(null); // { item, mode } | null
  const shop = useMemo(() => shoppingList(state.items), [state.items, day]);
  // Rappels activés : le serveur garde une copie à jour du stock pour la liste du matin
  useEffect(() => { sync(state); }, [state]);
  // Ouverture depuis la notification (…/#courses) : on passe la couverture et on montre la liste
  useEffect(() => {
    if (intro.phase === 'app' && location.hash === '#courses') {
      requestAnimationFrame(() => document.getElementById('courses')?.scrollIntoView({ block: 'start' }));
    }
  }, [intro.phase]);
  const [filter, setFilter] = useState('all'); // id de catégorie ou 'all'

  // Produits rangés par catégorie, dans l'ordre de CATS ; les catégories vides sont masquées
  const groups = useMemo(() => {
    const by = {};
    for (const r of rows) (by[catOf(r.it)] ||= []).push(r);
    return CATS.filter((c) => by[c.id]).map((c) => ({ ...c, rows: by[c.id] }));
  }, [rows]);
  const shown = groups.some((g) => g.id === filter) ? groups.filter((g) => g.id === filter) : groups;

  return (
    <>
      {intro.phase === 'loading' && <Loader leaving={intro.leaving} />}
      {intro.phase === 'cover' && <Cover rows={rows} onEnter={intro.enter} leaving={intro.leaving} />}

      <div inert={intro.phase !== 'app'}>
      {tab.view === 'day' ? (
        <DayUsage items={state.items} onBack={tab.close} onHome={intro.home} />
      ) : (
      <>
      <Header days={n} setDays={actions.setDays} rows={rows} onHome={intro.home} onDay={tab.open} />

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

        <ShoppingList list={shop} />

        {groups.length > 1 && (
          <nav className="catbar" aria-label="Filtrer par catégorie">
            <button type="button" aria-pressed={filter === 'all' || !groups.some((g) => g.id === filter)}
              onClick={() => setFilter('all')}>Tout <small>{rows.length}</small></button>
            {groups.map((g) => (
              <button key={g.id} type="button" aria-pressed={filter === g.id} onClick={() => setFilter(g.id)}>
                <span aria-hidden="true">{g.icon}</span> {g.label} <small>{g.rows.length}</small>
              </button>
            ))}
          </nav>
        )}

        {rows.length ? (
          shown.map((g) => (
            <section key={g.id} className="cat" style={{ '--c': g.color }} aria-labelledby={`cat-${g.id}`}>
              <h3 id={`cat-${g.id}`}><span aria-hidden="true">{g.icon}</span> {g.label} <small>{g.rows.length}</small></h3>
              <div className="list">
                {g.rows.map(({ it, c }) => (
                  <ItemCard key={it.id} it={it} c={c} n={n} actions={actions}
                    onEdit={(item) => setForm({ item })} onAdjust={(item, mode) => setAdj({ item, mode })} />
                ))}
              </div>
            </section>
          ))
        ) : (
          <p className="empty">Aucun produit. Appuie sur « Ajouter un produit » pour commencer.</p>
        )}

        <QuickCalc />
        <Reminder state={state} />
        <Backup state={state} actions={actions} />
      </main>
      </>
      )}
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
