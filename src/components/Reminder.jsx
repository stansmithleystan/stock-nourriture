import { useState } from 'react';
import { HOUR, disable, enable, isOn, sendTest, support } from '../lib/notify.js';

// Section « Rappel des courses » : notification chaque matin s'il y a des produits sous 20 %.
export default function Reminder({ state }) {
  const [on, setOn] = useState(isOn);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null); // { ok, text }
  const sup = support();
  if (sup === 'not-configured') return null;

  const run = (fn) => async () => {
    setBusy(true); setMsg(null);
    try { await fn(); } catch (e) { setMsg({ ok: false, text: e.message || String(e) }); }
    setBusy(false);
  };

  return (
    <section className="reminder" aria-labelledby="rtitle">
      <h2 id="rtitle">Rappel des courses</h2>
      <p className="meta">
        Chaque jour à {HOUR} h, une notification te donne la liste des produits qui passent sous 20 %
        (ou qui sont épuisés). Pas de notification les jours où rien ne manque.
      </p>

      {sup === 'ios-install' && (
        <div className="note">
          Sur iPhone, les notifications ne marchent que depuis l'appli installée : appuie sur
          <b> Partager</b> puis <b>« Sur l'écran d'accueil »</b>, et ouvre « Mon stock » depuis son icône.
          <br /><br />
          L'appli installée a ses propres données : fais d'abord <b>« Enregistrer une copie »</b> ici,
          puis <b>« Restaurer une copie »</b> dans l'appli installée.
        </div>
      )}
      {sup === 'unsupported' && <p className="note">Ce navigateur ne gère pas les notifications.</p>}
      {sup === 'denied' && !on && (
        <p className="note">Les notifications sont refusées pour cette appli. Autorise-les dans les réglages du téléphone, puis reviens ici.</p>
      )}

      {sup !== 'ios-install' && sup !== 'unsupported' && (on ? (
        <>
          <p className="last ok">✅ Rappel activé sur cet appareil, chaque jour à {HOUR} h.</p>
          <div className="bbtns">
            <button type="button" className="btn sun" disabled={busy} onClick={run(async () => {
              const r = await sendTest(state);
              setMsg({ ok: true, text: r?.sent ? 'Notification envoyée : elle arrive dans quelques secondes.' : 'Aucun appareil enregistré : désactive puis réactive le rappel.' });
            })}>M'envoyer un essai</button>
            <button type="button" className="btn ghost" disabled={busy} onClick={run(async () => {
              await disable(); setOn(false);
              setMsg({ ok: true, text: 'Rappel désactivé. Ton stock a été effacé du serveur.' });
            })}>Désactiver</button>
          </div>
        </>
      ) : (
        <>
          <p className="meta">
            En l'activant, ton stock est envoyé sur le serveur Firebase de l'appli, qui en a besoin pour
            préparer la liste. Le désactiver l'efface.
          </p>
          <div className="bbtns">
            <button type="button" className="btn primary" disabled={busy || sup === 'denied'} onClick={run(async () => {
              await enable(state); setOn(true);
              setMsg({ ok: true, text: `C'est activé. Prochain rappel demain à ${HOUR} h s'il manque quelque chose.` });
            })}>{busy ? 'Activation…' : `Activer le rappel de ${HOUR} h`}</button>
          </div>
        </>
      ))}
      {msg && <p className={`preview${msg.ok ? '' : ' warn'}`} role="status">{msg.text}</p>}
    </section>
  );
}
