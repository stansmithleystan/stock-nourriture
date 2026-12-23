import { useEffect, useMemo, useState } from 'react';
import { U, archive, calc, iso, today } from './stock.js';
import { CAT, guessCat } from './categories.js';

const KEY = 'stock-nourriture-v1';

const empty = () => ({ days: 30, items: [] });

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && Array.isArray(s.items)) {
      // L'ancien produit d'exemple, jamais modifié, n'est plus gardé
      if (s.sample) return { days: s.days || 30, items: [] };
      return s;
    }
  } catch { /* données illisibles : on repart d'une liste vide */ }
  return empty();
}

const prune = (it) => { for (const d in it.log) if (d < it.start) delete it.log[d]; };

// Fige le stock du jour : la quantité de départ devient celle de ce matin.
const freeze = (it) => { const c = calc(it, 0); archive(it); it.qty = c.dayStart; it.start = iso(today()); prune(it); return c; };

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
            mode: f.mode === 'manual' ? 'manual' : 'auto',
            cat: CAT[f.cat] ? f.cat : guessCat(f.name),
            log: old && old.base === U[f.qu].b ? { ...(old.log || {}) } : {},
            hist: {},
          };
          // Historique : on fige les jours passés de l'ancienne version (même unité de base seulement)
          if (old && old.base === it.base) { const h = { ...old }; archive(h); it.hist = h.hist; }
          const price = Math.max(0, +f.price || 0);
          it.up = it.qty > 0 ? price / it.qty : 0;
          it.spent = old ? Math.max(0, (old.spent || 0) - (old.up || 0) * old.qty + price) : price;
          // Changement de mode sans toucher à la quantité ni à la date : on garde le stock d'aujourd'hui
          // (sinon passer en manuel « rendrait » tout ce qui a été décompté automatiquement).
          if (old && (old.mode || 'auto') !== it.mode && Math.abs(it.qty - old.qty) <= U[f.qu].f * 0.001 + 1e-9 && it.start === old.start) {
            const c = calc(old, 0);
            it.qty = c.dayStart;
            it.start = iso(today());
          }
          // 100 % = la quantité achetée ; on garde l'ancienne si on n'a changé que le mode ou les réglages
          it.full = old && Math.abs(+f.qty * U[f.qu].f - old.qty) <= U[f.qu].f * 0.001 + 1e-9 && old.base === it.base
            ? (old.full || old.qty) : it.qty;
          prune(it);
          return {
            ...s,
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
      setMode: (id, mode) => edit(id, (it) => { freeze(it); it.mode = mode; }),

      adjust: (id, mode, v, price) =>
        edit(id, (it) => {
          const c = calc(it, 0);
          if (mode === 'restock') {
            const paid = price > 0 ? price : (it.up || 0) * v; // sans prix : même prix unitaire qu'avant
            it.up = c.now + v > 0 ? ((it.up || 0) * c.now + paid) / (c.now + v) : it.up;
            it.spent = (it.spent || 0) + paid;
          }
          archive(it);
          it.qty = (mode === 'restock' ? c.now + v : v) + c.todayUsed;
          if (mode === 'restock') it.full = c.now + v; // nouvel achat : c'est le nouveau 100 %
          else it.full = Math.max(it.full || 0, v); // correction : on garde la référence
          it.start = iso(today());
          prune(it);
        }),

      // Sauvegarde : on note la date, et on remplace tout lors d'une restauration
      markBackup: () => setState((s) => ({ ...s, lastBackup: new Date().toISOString() })),
      restore: (data) => setState({ ...data }),

      remove: (id) => setState((s) => ({ ...s, items: s.items.filter((x) => x.id !== id) })),
    };
  }, []);

  return [state, actions];
}
