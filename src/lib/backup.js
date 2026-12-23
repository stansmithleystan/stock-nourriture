import { U } from './stock.js';

const APP = 'stock-nourriture';

export const fileName = () => `mon-stock-${new Date().toISOString().slice(0, 10)}.json`;

export function toFile(state) {
  const { lastBackup, ...data } = state;
  const json = JSON.stringify({ app: APP, version: 1, exportedAt: new Date().toISOString(), data }, null, 2);
  return new File([json], fileName(), { type: 'application/json' });
}

const isItem = (it) =>
  it && typeof it === 'object' && typeof it.name === 'string' && U[it.qu] && Number.isFinite(+it.qty)
  && Number.isFinite(+it.use) && /^\d{4}-\d{2}-\d{2}$/.test(it.start || '');

// Lit un fichier de sauvegarde. Renvoie { data, exportedAt } ou lève une erreur lisible.
export function parseBackup(text) {
  let o;
  try { o = JSON.parse(text); } catch { throw new Error("Ce fichier n'est pas une sauvegarde lisible."); }
  const data = o && o.app === APP ? o.data : o; // accepte aussi les données brutes
  if (!data || !Array.isArray(data.items)) throw new Error("Ce fichier n'est pas une sauvegarde de « Mon stock de nourriture ».");
  const bad = data.items.filter((it) => !isItem(it)).length;
  if (bad) throw new Error(`Ce fichier est abîmé : ${bad} produit${bad > 1 ? 's sont illisibles' : ' est illisible'}.`);
  const items = data.items.map((it, i) => ({
    ...it, id: it.id ?? Date.now() + i, base: U[it.qu].b, uu: U[it.uu] && U[it.uu].b === U[it.qu].b ? it.uu : it.qu,
    qty: +it.qty, use: +it.use, log: it.log && typeof it.log === 'object' ? it.log : {},
    hist: it.hist && typeof it.hist === 'object' ? it.hist : {},
  }));
  const exportedAt = o.exportedAt || null;
  return { data: { days: Math.max(1, Math.min(999, Math.round(+data.days) || 30)), items, lastBackup: exportedAt || undefined }, exportedAt };
}

// iPhone / Android : la feuille de partage (« Enregistrer dans Fichiers », iCloud Drive, e-mail…).
// Ordinateur : un téléchargement classique.
export async function saveFile(file) {
  const touch = window.matchMedia?.('(pointer: coarse)').matches;
  if (touch && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: 'Sauvegarde de mon stock' });
      return true;
    } catch (e) {
      if (e.name === 'AbortError') return false; // l'utilisateur a fermé la feuille
    }
  }
  const url = URL.createObjectURL(file);
  const a = Object.assign(document.createElement('a'), { href: url, download: file.name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return true;
}
