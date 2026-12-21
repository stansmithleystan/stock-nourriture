// Bandeau d'en-tête : des aliments dessinés, aux couleurs de l'appli.
// Chaque aliment est dessiné dans une boîte de -50 à 50 centrée sur 0.
const C = {
  red: '#e5322d', sun: '#f7c51e', blue: '#2aa8e0', purple: '#8e1f6b',
  orange: '#f08a1c', green: '#7cc242', navy: '#1f6fd1',
};
const LEAF = '#2f8f4e';
const SHINE = { fill: '#fff', opacity: 0.35 };

export const FOODS = {
  tomato: () => (
    <>
      <circle r="42" fill={C.red} />
      <ellipse cx="-17" cy="-10" rx="8" ry="13" {...SHINE} />
      <path d="M0-36 L-20-44 L-9-31 L-24-24 L-4-28 L0-16 L4-28 L24-24 L9-31 L20-44Z" fill={LEAF} />
      <rect x="-3" y="-52" width="6" height="14" rx="3" fill={LEAF} />
    </>
  ),
  banana: () => (
    <>
      <path d="M-44-16 Q-30 52 46 20 Q50 12 44 8 Q-8 30 -30-22 Z" fill={C.sun} />
      <path d="M-30-22 Q-8 30 44 8 Q30 20 6 16 Q-18 8 -30-22Z" fill="#000" opacity=".08" />
      <circle cx="-38" cy="-21" r="6" fill="#6b4a1f" />
      <circle cx="47" cy="15" r="4" fill="#6b4a1f" />
    </>
  ),
  milk: () => (
    <>
      <path d="M-28-18 L-15-44 L15-44 L28-18Z" fill={C.blue} />
      <path d="M-28-18 L-15-44 L15-44 L28-18Z" {...SHINE} />
      <rect x="-28" y="-20" width="56" height="70" rx="4" fill={C.blue} />
      <rect x="-6" y="-54" width="12" height="10" rx="2" fill="#fff" />
      <rect x="-20" y="2" width="40" height="28" rx="5" fill="#fff" />
      <path d="M0 7 Q8 17 8 21 A8 8 0 0 1-8 21 Q-8 17 0 7Z" fill={C.blue} />
    </>
  ),
  eggplant: () => (
    <g transform="rotate(-35)">
      <ellipse cy="10" rx="29" ry="40" fill={C.purple} />
      <ellipse cx="-12" cy="10" rx="5" ry="17" {...SHINE} />
      <path d="M-22-22 Q0-42 22-22 Q12-16 0-24 Q-12-16-22-22Z" fill={LEAF} />
      <rect x="-4" y="-48" width="8" height="18" rx="3" fill={LEAF} />
    </g>
  ),
  carrot: () => (
    <g transform="rotate(28)">
      <path d="M0-30 Q-14-50-6-62 Q2-48 0-30 M0-30 Q4-54 16-60 Q10-44 0-30 M0-30 Q-24-44-26-56 Q-10-48 0-30" fill={LEAF} />
      <path d="M-17-30 Q0-37 17-30 L3 48 Q0 53-3 48Z" fill={C.orange} />
      <path d="M-10-14h9 M3 0h8 M-8 16h7 M2 30h5" stroke="#c4650a" strokeWidth="3" strokeLinecap="round" />
    </g>
  ),
  broccoli: () => (
    <>
      <path d="M-10 0 Q-6 30-14 46 L14 46 Q6 30 10 0Z" fill="#a6d67a" />
      <circle cx="-24" cy="-8" r="19" fill={C.green} />
      <circle cx="24" cy="-8" r="19" fill={C.green} />
      <circle cy="-24" r="23" fill={C.green} />
      <circle cx="-10" cy="4" r="15" fill={C.green} />
      <circle cx="12" cy="4" r="15" fill={C.green} />
      <circle cx="-8" cy="-30" r="5" fill={LEAF} opacity=".5" />
      <circle cx="18" cy="-14" r="4" fill={LEAF} opacity=".5" />
      <circle cx="-26" cy="-10" r="4" fill={LEAF} opacity=".5" />
    </>
  ),
  blueberries: () => (
    <>
      <path d="M2-34 Q22-50 36-36 Q20-26 2-34Z" fill={LEAF} />
      {[[-18, 10], [18, 10], [0, -18]].map(([x, y]) => (
        <g key={`${x}${y}`}>
          <circle cx={x} cy={y} r="21" fill={C.navy} />
          <circle cx={x - 7} cy={y - 7} r="5" {...SHINE} />
          <path d={`M${x - 5} ${y + 2} l5-5 l5 5 l-5 5Z`} fill="#133f7a" />
        </g>
      ))}
    </>
  ),
  strawberry: () => (
    <>
      <path d="M-36-18 Q0-34 36-18 Q38 14 0 48 Q-38 14-36-18Z" fill={C.red} />
      {[[-18, -8], [0, -12], [18, -8], [-10, 8], [10, 8], [-20, 18], [20, 18], [0, 24], [-8, 34], [8, 34]].map(([x, y]) => (
        <ellipse key={`${x}${y}`} cx={x} cy={y} rx="2.2" ry="3.5" fill={C.sun} />
      ))}
      <path d="M0-24 L-26-34 L-10-20 L-20-10 L0-18 L20-10 L10-20 L26-34Z" fill={LEAF} />
      <rect x="-3" y="-40" width="6" height="14" rx="3" fill={LEAF} />
    </>
  ),
  cheese: () => (
    <>
      <path d="M-46-2 L40-26 L48-12 Z" fill="#ffe27a" />
      <path d="M-46-2 L48-12 L48 30 L-46 30Z" fill={C.sun} />
      <circle cx="-22" cy="12" r="7" fill="#d9a300" />
      <circle cx="10" cy="18" r="5" fill="#d9a300" />
      <circle cx="30" cy="4" r="8" fill="#d9a300" />
      <circle cx="-4" cy="2" r="3.5" fill="#d9a300" />
    </>
  ),
  fish: () => (
    <>
      <path d="M22 0 L48-22 L44 0 L48 22Z" fill={C.blue} />
      <ellipse cx="-6" rx="36" ry="22" fill={C.blue} />
      <path d="M-10-20 Q4-36 18-18Z" fill={C.blue} />
      <path d="M-14 0 Q-4 10 8 4" stroke="#fff" strokeWidth="3" fill="none" opacity=".5" strokeLinecap="round" />
      <circle cx="-26" cy="-5" r="6" fill="#fff" />
      <circle cx="-27" cy="-5" r="3" fill="#1b1b22" />
    </>
  ),
};

// [aliment, x, y, taille, couleur des petits points]
// Placés dans la bande visible au-dessus du titre (le titre recouvre le bas du bandeau).
const LAYOUT = [
  ['tomato', 120, 150, 72, C.red],
  ['cheese', 245, 95, 46, C.sun],
  ['banana', 345, 205, 70, C.sun],
  ['milk', 500, 125, 66, C.blue],
  ['blueberries', 625, 225, 46, C.navy],
  ['eggplant', 745, 140, 68, C.purple],
  ['fish', 865, 235, 48, C.blue],
  ['carrot', 940, 120, 64, C.orange],
  ['strawberry', 1045, 220, 50, C.red],
  ['broccoli', 1135, 130, 64, C.green],
];

function rng(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function build() {
  const r = rng(7);
  const dots = [];
  const foods = LAYOUT.map(([name, x, y, size, color], i) => {
    for (let j = 0; j < 7; j++) {
      const a = r() * Math.PI * 2;
      const d = size * (0.8 + r() * 0.7);
      dots.push(
        <circle key={`d${i}-${j}`} cx={(x + Math.cos(a) * d).toFixed(0)} cy={(y + Math.sin(a) * d).toFixed(0)}
          r={(2 + r() * 5).toFixed(1)} fill={color} opacity=".7" />,
      );
    }
    const rot = (r() * 30 - 15).toFixed(0);
    const Food = FOODS[name];
    return (
      <g key={name + i} transform={`translate(${x} ${y}) rotate(${rot}) scale(${(size / 50).toFixed(2)})`}>
        <Food />
      </g>
    );
  });
  return [...dots, ...foods];
}

const SHAPES = build();

// Les mêmes aliments, dans l'ordre de l'en-tête, pour le chargement et la couverture.
export const FOOD_ORDER = LAYOUT.map(([name]) => name);

// Un aliment seul, dans son propre petit SVG.
export function Food({ name, className, style }) {
  const F = FOODS[name];
  return (
    <svg className={className} style={style} viewBox="-66 -66 132 132" aria-hidden="true">
      <F />
    </svg>
  );
}

// Le même aliment en relief : plusieurs couches empilées en profondeur, les couches du fond
// assombries pour faire la tranche. Il peut tourner sur lui-même en 3D.
export function Food3D({ name, className = '', style, depth = 7 }) {
  const layers = [];
  for (let k = depth; k >= 1; k--) {
    layers.push(<Food key={k} name={name} className="f3d-layer f3d-side" style={{ '--z': -k }} />);
  }
  return (
    <span className={`f3d ${className}`} style={style} aria-hidden="true">
      {layers}
      <Food name={name} className="f3d-layer" />
    </span>
  );
}

export default function Splash() {
  return (
    <svg className="splash" viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {SHAPES}
    </svg>
  );
}
