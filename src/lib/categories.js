// Catégories de rangement, dans l'ordre d'affichage.
// words : débuts de mots reconnus dans le nom du produit pour proposer la catégorie.
export const CATS = [
  { id: 'viande', label: 'Viande', icon: '🥩', color: 'var(--red)',
    words: ['viande', 'boeuf', 'bœuf', 'steak', 'poulet', 'dinde', 'porc', 'jambon', 'lard', 'saucisse', 'merguez', 'veau', 'agneau', 'mouton', 'chevre', 'canard', 'lapin', 'hache', 'escalope', 'cote', 'roti', 'saucisson', 'chorizo', 'bacon', 'cuisse', 'aile', 'filet de poulet'] },
  { id: 'poisson', label: 'Poisson', icon: '🐟', color: 'var(--blue)',
    words: ['poisson', 'thon', 'saumon', 'sardine', 'maquereau', 'cabillaud', 'colin', 'merlu', 'tilapia', 'crevette', 'moule', 'surimi', 'hareng', 'truite', 'morue'] },
  { id: 'feculents', label: 'Féculents', icon: '🍚', color: 'var(--sun)',
    words: ['riz', 'pate', 'pâte', 'spaghetti', 'macaroni', 'coquillette', 'tagliatelle', 'penne', 'nouille', 'semoule', 'couscous', 'boulgour', 'quinoa', 'pomme de terre', 'patate', 'igname', 'manioc', 'banane plantain', 'plantain', 'pain', 'biscotte', 'cereale', 'céréale', 'flocon', 'avoine', 'lentille', 'haricot sec', 'pois chiche', 'fufu', 'attieke', 'attiéké'] },
  { id: 'farines', label: 'Farines et protéines', icon: '🌾', color: 'var(--orange)',
    words: ['farine', 'proteine', 'protéine', 'whey', 'maizena', 'maïzena', 'fecule', 'fécule', 'levure', 'chapelure', 'gluten', 'caseine', 'caséine', 'poudre'] },
  { id: 'legumes', label: 'Légumes', icon: '🥕', color: 'var(--green)',
    words: ['legume', 'légume', 'carotte', 'tomate', 'oignon', 'ail', 'poireau', 'courgette', 'aubergine', 'poivron', 'brocoli', 'chou', 'salade', 'laitue', 'epinard', 'épinard', 'haricot vert', 'petit pois', 'concombre', 'champignon', 'navet', 'betterave', 'gombo', 'mais', 'maïs', 'avocat', 'potiron', 'citrouille', 'courge'] },
  { id: 'fruits', label: 'Fruits', icon: '🍎', color: 'var(--purple)',
    words: ['fruit', 'pomme', 'poire', 'banane', 'orange', 'clementine', 'clémentine', 'mandarine', 'citron', 'fraise', 'framboise', 'myrtille', 'raisin', 'kiwi', 'ananas', 'mangue', 'peche', 'pêche', 'abricot', 'prune', 'cerise', 'melon', 'pasteque', 'pastèque', 'datte', 'compote'] },
  { id: 'laitiers', label: 'Produits laitiers et œufs', icon: '🧀', color: 'var(--blue)',
    words: ['lait', 'fromage', 'yaourt', 'yogourt', 'beurre', 'creme', 'crème', 'oeuf', 'œuf', 'emmental', 'gruyere', 'gruyère', 'comte', 'comté', 'mozzarella', 'camembert', 'skyr', 'fromage blanc', 'petit suisse', 'lait en poudre'] },
  { id: 'boissons', label: 'Boissons', icon: '🧃', color: 'var(--purple)',
    words: ['eau', 'jus', 'soda', 'cafe', 'café', 'the', 'thé', 'tisane', 'sirop', 'boisson', 'biere', 'bière', 'vin', 'cola', 'chocolat en poudre', 'cacao'] },
  { id: 'epicerie', label: 'Épicerie', icon: '🫙', color: 'var(--orange)',
    words: ['huile', 'sucre', 'sel', 'poivre', 'epice', 'épice', 'vinaigre', 'moutarde', 'ketchup', 'mayonnaise', 'sauce', 'concentre', 'concentré', 'conserve', 'confiture', 'miel', 'pate a tartiner', 'chocolat', 'biscuit', 'gateau', 'gâteau', 'bouillon', 'cube', 'noix', 'amande', 'cacahuete', 'cacahuète', 'arachide'] },
  { id: 'autre', label: 'Autre', icon: '📦', color: 'var(--soft)', words: [] },
];

export const CAT = Object.fromEntries(CATS.map((c) => [c.id, c]));

// Minuscules, sans accents ni pluriels : « Pommes de terre » = « pomme de terre »
const norm = (s) => s.toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9]+/g, ' ').replace(/\b(\w{3,}?)[sx]\b/g, '$1').trim();

// Propose une catégorie d'après le nom : la plus longue expression trouvée l'emporte
// (« pomme de terre » → féculents, et non « pomme » → fruits).
export function guessCat(name) {
  const n = ` ${norm(name || '')} `;
  let best = 'autre';
  let len = 0;
  for (const c of CATS) {
    for (const w of c.words) {
      const k = norm(w);
      if (k.length > len && n.includes(` ${k} `)) { best = c.id; len = k.length; }
    }
  }
  return best;
}

// Catégorie d'un produit (les anciens produits sans catégorie sont devinés d'après leur nom)
export const catOf = (it) => (it.cat && CAT[it.cat] ? it.cat : guessCat(it.name));
