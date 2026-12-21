import { useRef, useState } from 'react';
import { parseBackup, saveFile, toFile } from '../lib/backup.js';

const fmt = (d) => new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
const daysSince = (d) => Math.floor((Date.now() - new Date(d)) / 86_400_000);

export default function Backup({ state, actions }) {
  const input = useRef(null);
  const [msg, setMsg] = useState(null); // { ok, text }
  const n = state.items.length;
  const last = state.lastBackup;
  const old = n > 0 && (!last || daysSince(last) >= 14);

  const save = async () => {
    setMsg(null);
    if (await saveFile(toFile(state))) {
      actions.markBackup();
      setMsg({ ok: true, text: 'Copie créée. Range-la en lieu sûr (iCloud Drive, e-mail…).' });
    }
  };

  const restore = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = ''; // pour pouvoir choisir le même fichier deux fois
    if (!f) return;
    setMsg(null);
    try {
      const { data, exportedAt } = parseBackup(await f.text());
      const k = data.items.length;
      const ok = window.confirm(
        `Restaurer cette sauvegarde${exportedAt ? ` du ${fmt(exportedAt)}` : ''} (${k} produit${k > 1 ? 's' : ''}) ?`
        + (n ? '\n\n' : '')
        + (n ? `Elle remplacera ${n > 1 ? `les ${n} produits` : 'le produit'} actuellement dans l'appli.` : ''),
      );
      if (!ok) return;
      actions.restore(data);
      setMsg({ ok: true, text: `Sauvegarde restaurée : ${k} produit${k > 1 ? 's' : ''}.` });
    } catch (err) {
      setMsg({ ok: false, text: err.message });
    }
  };

  return (
    <section className="backup" aria-labelledby="btitle">
      <h2 id="btitle">Sauvegarder mes données</h2>
      <p className="meta">
        Tes données restent sur ce téléphone. Fais-en une copie de temps en temps pour ne rien perdre
        s'il casse : enregistre-la dans <b>iCloud Drive</b> («&nbsp;Enregistrer dans Fichiers&nbsp;») ou envoie-la-toi par e-mail.
      </p>
      <p className={`last${old ? ' warn' : ''}`}>
        {last
          ? `Dernière copie : le ${fmt(last)}${daysSince(last) > 0 ? ` (il y a ${daysSince(last)} jour${daysSince(last) > 1 ? 's' : ''})` : " (aujourd'hui)"}.`
          : 'Aucune copie pour le moment.'}
      </p>
      <div className="bbtns">
        <button type="button" className="btn sun" onClick={save} disabled={!n}>Enregistrer une copie</button>
        <button type="button" className="btn ghost" onClick={() => input.current.click()}>Restaurer une copie</button>
        <input ref={input} type="file" accept=".json,application/json" hidden onChange={restore} />
      </div>
      {msg && <p className={`preview${msg.ok ? '' : ' warn'}`} role="status">{msg.text}</p>}
    </section>
  );
}
