// Taches de peinture générées une fois (graine fixe : toujours le même dessin).
const COLORS = ['#e5322d', '#f7c51e', '#2aa8e0', '#8e1f6b', '#f08a1c', '#7cc242', '#1f6fd1'];

function rng(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function blobPath(r, cx, cy, rad) {
  const n = 18;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const k = r() < 0.22 ? 1.5 + r() * 0.5 : 0.75 + r() * 0.35; // quelques pointes
    return [cx + Math.cos(a) * rad * k, cy + Math.sin(a) * rad * k];
  });
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const f = (p) => `${p[0].toFixed(0)} ${p[1].toFixed(0)}`;
  let d = `M${f(mid(pts[n - 1], pts[0]))}`;
  pts.forEach((p, i) => { d += `Q${f(p)} ${f(mid(p, pts[(i + 1) % n]))}`; });
  return d + 'Z';
}

function build() {
  const r = rng(42);
  const spots = [
    [150, 120, 80], [340, 210, 85], [540, 110, 85], [760, 250, 85], [920, 120, 70],
    [1090, 210, 70], [420, 350, 55], [990, 370, 50], [60, 330, 55], [690, 370, 45],
  ];
  const shapes = [];
  spots.forEach(([cx, cy, rad], i) => {
    const color = COLORS[i % COLORS.length];
    shapes.push(<path key={`b${i}`} d={blobPath(r, cx, cy, rad)} fill={color} />);
    for (let j = 0; j < 14; j++) {
      const a = r() * Math.PI * 2;
      const dist = rad * (1.2 + r() * 1.3);
      shapes.push(
        <circle key={`c${i}-${j}`} cx={(cx + Math.cos(a) * dist).toFixed(0)} cy={(cy + Math.sin(a) * dist).toFixed(0)}
          r={(2 + r() * 7).toFixed(1)} fill={color} />,
      );
    }
    for (let j = 0; j < 4; j++) {
      const a = r() * Math.PI * 2;
      const l1 = rad * 0.6, l2 = rad * (1.4 + r() * 0.9);
      shapes.push(
        <line key={`l${i}-${j}`} x1={(cx + Math.cos(a) * l1).toFixed(0)} y1={(cy + Math.sin(a) * l1).toFixed(0)}
          x2={(cx + Math.cos(a) * l2).toFixed(0)} y2={(cy + Math.sin(a) * l2).toFixed(0)}
          stroke={color} strokeWidth={(2 + r() * 3).toFixed(1)} strokeLinecap="round" />,
      );
    }
  });
  return shapes;
}

const SHAPES = build();

export default function Splash() {
  return (
    <svg className="splash" viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {SHAPES}
    </svg>
  );
}
