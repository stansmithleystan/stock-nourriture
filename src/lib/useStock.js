import { useEffect, useMemo, useState } from 'react';
import { U, calc, iso, today } from './stock.js';

const KEY = 'stock-nourriture-v1';

const sample = () => ({
  days: 30,
  sample: true,
  items: [{ id: 1, name: 'Riz', qty: 1000, base: 'g', use: 200, start: iso(today()), qu: 'kg', uu: 'g', up: 0.00189, spent: 1.89 }],
});

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && Array.isArray(s.items)) return s;
  } catch { /* données illisibles : on repart de l'exemple */ }
  return sample();
}

const prune = (it) => { for (const d in it.log) if (d < it.start) delete it.log[d]; };

// Fige le stock du jour : la quantité de départ devient celle de ce matin.
const freeze = (it) => { const c = calc(it, 0); it.qty = c.dayStart; it.start = iso(today()); prune(it); return c; };

export function useStock() {
  const [state, setState] = useState(load);

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* stockage plein ou bloqué */ }
  }, [state]);

  // Plusieurs onglets ouverts : on suit les changements des autres.
  useEffect(() => {
    const f = (e) => {
      if (e.key !== KEY || !e.newValue) return;
      try { setState(JSON.parse(e.newValue)); } catch { /* ignore */ }
    };
    window.addEventListener('storage', f);
    return () => window.removeEventListener('storage', f);
  }, []);

  const actions = useMemo(() => {
    const edit = (id, fn) =>
      setState((s) => ({
        ...s,
        sample: false,
        items: s.items.map((x) => {
          if (x.id !== id) return x;
          const it = { ...x, log: { ...(x.log || {}) } };
          fn(it, s);
          return it;
        }),
      }));

    return {
      setDays: (v) => setState((s) => ({ ...s, days: Math.max(1, Math.min(999, Math.round(+v) || 1)) })),

      saveProduct: (f, editId) => {
        const newId = Date.now();
        setState((s) => {
          const old = editId != null ? s.items.find((x) => x.id === editId) : null;
          const it = {
            id: old ? old.id : newId,
            name: f.name.trim() || 'Produit',
            qu: f.qu,
            uu: f.uu,
            base: U[f.qu].b,
            qty: (+f.qty || 0) * U[f.qu].f,
            use: (+f.use || 0) * U[f.uu].f,
            start: f.start || iso(today()),
            log: old && old.base === U[f.qu].b ? { ...(old.log || {}) } : {},
          };
          const price = Math.max(0, +f.price || 0);
          it.up = it.qty > 0 ? price / it.qty : 0;
          it.spent = old ? Math.max(0, (old.spent || 0) - (old.up || 0) * old.qty + price) : price;
          prune(it);
          return {
            ...s,
            sample: false,
            items: old ? s.items.map((x) => (x.id === old.id ? it : x)) : [...s.items, it],
          };
        });
      },

      eat: (id, v) => edit(id, (it) => { const k = iso(today()); it.log[k] = (it.log[k] || 0) + v; prune(it); }),
      uneat: (id) => edit(id, (it) => { delete it.log[iso(today())]; }),

      ration: (id) =>
        edit(id, (it, s) => {
          const c = freeze(it);
          it.use = c.now / s.days;
          if (it.uu === 'kg' || it.uu === 'L') it.uu = it.base === 'g' ? 'g' : 'ml';
        }),

      setUse: (id, v, u) => edit(id, (it) => { freeze(it); it.uu = u; it.use = v * U[u].f; }),
      setUseUnit: (id, u) => edit(id, (it) => { it.uu = u; }),

      adjust: (id, mode, v, price) =>
        edit(id, (it) => {
          const c = calc(it, 0);
          if (mode === 'restock') {
            const paid = price > 0 ? price : (it.up || 0) * v; // sans prix : même prix unitaire qu'avant
            it.up = c.now + v > 0 ? ((it.up || 0) * c.now + paid) / (c.now + v) : it.up;
            it.spent = (it.spent || 0) + paid;
          }
          it.qty = (mode === 'restock' ? c.now + v : v) + c.todayUsed;
          it.start = iso(today());
          prune(it);
        }),

      remove: (id) => setState((s) => ({ ...s, sample: false, items: s.items.filter((x) => x.id !== id) })),
    };
  }, []);

  return [state, actions];
}
