import { levelTxt, show } from '../lib/stock.js';

// Liste de courses : produits sous 20 % (c'est aussi ce que contient la notification du matin)
export default function ShoppingList({ list }) {
  if (!list.length) return null;
  return (
    <section id="courses" className="shop" aria-labelledby="stitle">
      <h2 id="stitle"><span aria-hidden="true">🛒</span> À racheter <small>{list.length}</small></h2>
      <ul>
        {list.map(({ it, c, lv }) => (
          <li key={it.id} className={lv <= 0 ? 'out' : ''}>
            <span className="nm">{it.name}</span>
            <span className="lv">{levelTxt(lv)}{lv > 0 && <small> · {show(c.now, it.base)}</small>}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
