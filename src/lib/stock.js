// Unités : chaque produit est stocké dans une unité de base (g, ml ou pièce).
export const U = {
  g: { b: 'g', f: 1 },
  kg: { b: 'g', f: 1000 },
  ml: { b: 'ml', f: 1 },
  L: { b: 'ml', f: 1000 },
  'pièce(s)': { b: 'pc', f: 1 },
};
export const unitsFor = (b) => Object.keys(U).filter((k) => !b || U[k].b === b);
export const baseUnit = (b) => (b === 'g' ? 'g' : b === 'ml' ? 'ml' : 'pièce(s)');
export const inUnit = (v, u) => +(v / U[u].f).toFixed(3);

// Dates (jours calendaires, insensibles aux changements d'heure)
export const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
export const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
export const iso = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const daysBetween = (a, b) => Math.round((b - a) / 864e5);

// Formats
export const fmtDate = (d) => d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'long' });
export const eur = (v) => v.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });
const nf = (n, max = 2) => n.toLocaleString('fr-FR', { maximumFractionDigits: max });
export function show(v, b) {
  if (b === 'g') return v >= 1000 ? nf(v / 1000) + ' kg' : nf(v, 0) + ' g';
  if (b === 'ml') return v >= 1000 ? nf(v / 1000) + ' L' : nf(v, 0) + ' ml';
  return nf(v, 1) + ' pièce' + (v > 1 ? 's' : '');
}

// Suivi « manual » : le stock ne baisse que par « J'ai consommé ».
export const isManual = (it) => it.mode === 'manual';

// Stock d'un produit aujourd'hui et dans n jours
export function calc(it, n) {
  const t = today();
  const start = parse(it.start);
  const log = it.log || {};
  const el = Math.max(0, daysBetween(start, t));
  let used = 0; // jours passés : ce que tu as noté, sinon ta consommation habituelle
  for (let i = 0; i < el; i++) {
    const k = iso(addDays(start, i));
    // automatique : sans note, on compte la consommation habituelle ; manuel : seulement ce qui est noté
    used += k in log ? log[k] : isManual(it) ? 0 : it.use;
  }
  const todayUsed = log[iso(t)] || 0;
  const raw = it.qty - used - todayUsed;
  const now = Math.max(0, raw);
  const later = raw - it.use * n;
  return {
    el,
    now,
    todayUsed,
    dayStart: now + todayUsed,
    later: Math.max(0, later),
    missing: Math.max(0, -later),
    daysLeft: it.use > 0 ? now / it.use : Infinity,
    outDate: it.use > 0 && now > 0 ? addDays(t, Math.ceil(now / it.use)) : null,
  };
}

// ===== Historique de consommation =====
// Le journal (log) ne couvre que les jours depuis « start ». Avant que start ne change (achat,
// correction, réglage…), archive() recopie dans it.hist ce qui a été consommé chaque jour passé,
// pour pouvoir retrouver plus tard ce qui a été utilisé un jour donné.
const HIST_DAYS = 400;
export function archive(it) {
  const t = iso(today());
  const log = it.log || {};
  const hist = { ...(it.hist || {}) };
  if (it.start) {
    for (let d = parse(it.start); iso(d) < t; d = addDays(d, 1)) {
      const k = iso(d);
      hist[k] = k in log ? log[k] : isManual(it) ? 0 : it.use;
    }
  }
  const oldest = iso(addDays(today(), -HIST_DAYS));
  for (const k in hist) if (k < oldest || !hist[k]) delete hist[k];
  it.hist = hist;
}

// Quantité utilisée un jour donné (clé AAAA-MM-JJ). est = estimée (consommation habituelle, rien de noté).
export function usedOn(it, k) {
  const t = iso(today());
  if (k > t) return { v: 0, est: false };
  if (it.start && k >= it.start) {
    const log = it.log || {};
    if (k in log) return { v: log[k], est: false };
    if (k === t || isManual(it)) return { v: 0, est: false };
    return { v: it.use, est: true };
  }
  return { v: (it.hist && it.hist[k]) || 0, est: false };
}

// Pas de la barre de réglage et affichage dans une unité imposée
export const STEP = { g: 10, kg: 0.05, ml: 10, L: 0.05, 'pièce(s)': 1 };
export const snap = (v, u) => +(Math.round(v / STEP[u]) * STEP[u]).toFixed(3);
export const fmtIn = (v, u) =>
  `${v.toLocaleString('fr-FR', { maximumFractionDigits: u === 'kg' || u === 'L' ? 2 : 0 })} ${u === 'pièce(s)' ? (v > 1 ? 'pièces' : 'pièce') : u}`;

// ===== Niveau du stock et liste de courses =====
// Référence 100 % : la quantité du dernier achat (« full »), sinon la quantité de départ.
export const LOW = 0.2; // en dessous de 20 %, le produit part dans la liste de courses
export const level = (it, c = calc(it, 0)) => {
  const ref = it.full || it.qty;
  return ref > 0 ? Math.min(1, c.now / ref) : 0;
};

// Produits à racheter, du plus urgent au moins urgent.
// Ce fichier est aussi utilisé par le serveur (functions/) pour la notification du matin.
export function shoppingList(items) {
  return items
    .map((it) => { const c = calc(it, 0); return { it, c, lv: level(it, c) }; })
    .filter((x) => x.lv < LOW)
    .sort((a, b) => a.lv - b.lv);
}

export const levelTxt = (lv) => (lv <= 0 ? 'épuisé' : `reste ${Math.max(1, Math.round(lv * 100))} %`);
