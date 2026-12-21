import { Food3D, FOOD_ORDER } from './Splash.jsx';

// Écran de chargement : les aliments de l'en-tête dansent en 3D (sauts, pirouettes, ombre au sol),
// chacun avec un temps de décalage.
export default function Loader({ leaving }) {
  return (
    <div className={`loader${leaving ? ' leaving' : ''}`} role="status" aria-label="Chargement de ton stock">
      <div className="dance" aria-hidden="true">
        {FOOD_ORDER.map((name, i) => (
          <span key={name} className="dslot" style={{ '--i': i }}>
            <Food3D name={name} className="dancer" />
            <i className="dshadow" />
          </span>
        ))}
      </div>
      <p className="loader-txt" aria-hidden="true">
        Je compte tes provisions<span className="dots"><i>.</i><i>.</i><i>.</i></span>
      </p>
    </div>
  );
}
