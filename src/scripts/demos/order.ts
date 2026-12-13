// Demo: a customer ordering app for a café, on a phone. Menu, basket, pickup time, live order status.
import { rs, esc, tick, back, onAct, keepFocus, focusTo, langOf } from './util';

type Item = { id: string; cat: number; price: number };
const ITEMS: Item[] = [
  { id: 'esp', cat: 0, price: 90 }, { id: 'flat', cat: 0, price: 140 }, { id: 'cap', cat: 0, price: 130 }, { id: 'van', cat: 0, price: 155 },
  { id: 'ice', cat: 1, price: 160 }, { id: 'lemon', cat: 1, price: 120 }, { id: 'tea', cat: 1, price: 110 },
  { id: 'crois', cat: 2, price: 75 }, { id: 'wrap', cat: 2, price: 210 }, { id: 'bread', cat: 2, price: 95 },
];
const T = {
  en: {
    cats: ['Coffee', 'Cold drinks', 'Food'],
    items: {
      esp: ['Espresso', 'Single or double shot'], flat: ['Flat white', 'Whole, oat or almond milk'], cap: ['Cappuccino', 'With cocoa on top'],
      van: ['Vanilla latte', 'Made with local vanilla'], ice: ['Iced latte', 'Over ice, any milk'], lemon: ['Fresh lemonade', 'Lemon, mint and cane sugar'],
      tea: ['Iced tea', 'Black tea with passion fruit'], crois: ['Butter croissant', 'Baked this morning'], wrap: ['Chicken wrap', 'Grilled chicken, salad, chilli mayo'],
      bread: ['Banana bread', 'A thick slice, toasted'],
    } as Record<string, [string, string]>,
    times: ['As soon as possible', 'In 15 minutes', 'In 30 minutes'],
    status: ['Order received', 'Being prepared', 'Ready for pickup'],
    brand: 'Your café', sub: 'Order ahead, pick up at the counter', sections: 'Menu sections',
    add: 'Add', addMore: 'Add another', remove: 'Remove one', view: 'View order', hint: 'Add something to start an order.',
    back: 'Back to the menu', yours: 'Your order', pickup: 'Pickup time', totalNote: 'Total, paid at the counter', place: 'Place order',
    order: 'Order', big: ['We have your order.', 'Your order is being made.', 'Ready. Show this screen at the counter.'],
    pickupLine: 'Pickup', total: 'Total', again: 'Start a new order', ready: (n: string) => `Order ${n} is ready for pickup.`,
  },
  fr: {
    cats: ['Cafés', 'Boissons fraîches', 'À manger'],
    items: {
      esp: ['Espresso', 'Simple ou double'], flat: ['Flat white', 'Lait entier, avoine ou amande'], cap: ['Cappuccino', 'Saupoudré de cacao'],
      van: ['Latte vanille', 'À la vanille de l’île'], ice: ['Latte glacé', 'Sur glace, lait au choix'], lemon: ['Citronnade maison', 'Citron, menthe et sucre de canne'],
      tea: ['Thé glacé', 'Thé noir et fruit de la passion'], crois: ['Croissant au beurre', 'Cuit ce matin'], wrap: ['Wrap au poulet', 'Poulet grillé, salade, mayo pimentée'],
      bread: ['Cake à la banane', 'Une belle tranche, grillée'],
    } as Record<string, [string, string]>,
    times: ['Dès que possible', 'Dans 15 minutes', 'Dans 30 minutes'],
    status: ['Commande reçue', 'En préparation', 'Prête à retirer'],
    brand: 'Votre café', sub: 'Commandez, retirez au comptoir', sections: 'Rubriques de la carte',
    add: 'Ajouter', addMore: 'Ajouter un autre', remove: 'Retirer un', view: 'Voir la commande', hint: 'Ajoutez un article pour commencer.',
    back: 'Retour à la carte', yours: 'Votre commande', pickup: 'Heure de retrait', totalNote: 'Total, à régler au comptoir', place: 'Commander',
    order: 'Commande', big: ['Votre commande est bien reçue.', 'Votre commande est en préparation.', 'C’est prêt. Montrez cet écran au comptoir.'],
    pickupLine: 'Retrait', total: 'Total', again: 'Nouvelle commande', ready: (n: string) => `La commande ${n} est prête.`,
  },
};

export function order(root: HTMLElement) {
  const L = T[langOf(root)];
  let screen: 'menu' | 'cart' | 'status' = 'menu';
  let cat = 0;
  let pickup = 0;
  let no = 41;
  let stage = 0;
  let timers: number[] = [];
  const cart = new Map<string, number>();

  root.innerHTML = '<div class="phone"><div class="phone__island" aria-hidden="true"></div><div class="phone__screen" data-screen></div></div>';
  const scr = root.querySelector<HTMLElement>('[data-screen]')!;

  const item = (id: string) => ITEMS.find((i) => i.id === id)!;
  const name = (id: string) => L.items[id][0];
  const count = () => [...cart.values()].reduce((a, b) => a + b, 0);
  const total = () => [...cart].reduce((a, [id, q]) => a + item(id).price * q, 0);

  const stepper = (i: Item) => {
    const q = cart.get(i.id) ?? 0, n = esc(name(i.id));
    if (!q) return `<button class="o-add" data-act="inc" data-id="${i.id}" data-focus="inc-${i.id}" aria-label="${L.add}: ${n}">+</button>`;
    return `<span class="o-step">
      <button data-act="dec" data-id="${i.id}" data-focus="dec-${i.id}" aria-label="${L.remove}: ${n}">−</button>
      <b aria-live="polite">${q}</b>
      <button data-act="inc" data-id="${i.id}" data-focus="inc-${i.id}" aria-label="${L.addMore}: ${n}">+</button>
    </span>`;
  };

  const head = `<header class="o-head"><span class="o-logo" aria-hidden="true">${L.brand[0] === 'V' ? 'V' : 'Y'}</span><span><b>${L.brand}</b><small>${L.sub}</small></span></header>`;

  function menu() {
    const list = ITEMS.filter((i) => i.cat === cat)
      .map((i) => `<li class="o-item"><span><b>${esc(name(i.id))}</b><small>${esc(L.items[i.id][1])}</small><em>${rs(i.price)}</em></span>${stepper(i)}</li>`)
      .join('');
    const n = count();
    return `${head}
      <div class="o-cats" role="group" aria-label="${L.sections}">${L.cats.map((c, k) => `<button data-act="cat" data-cat="${k}" data-focus="cat-${k}" aria-pressed="${k === cat}">${c}</button>`).join('')}</div>
      <ul class="o-list" data-lenis-prevent>${list}</ul>
      <div class="o-foot">${
        n
          ? `<button class="o-bar" data-act="cart" data-focus="cart"><span>${L.view} <i>${n}</i></span><span>${rs(total())}</span></button>`
          : `<p class="o-hint">${L.hint}</p>`
      }</div>`;
  }

  function basket() {
    const lines = [...cart]
      .map(([id, q]) => `<li class="o-item"><span><b>${esc(name(id))}</b><em>${rs(item(id).price * q)}</em></span>${stepper(item(id))}</li>`)
      .join('');
    return `<header class="o-top"><button class="o-back" data-act="menu" data-focus="back" aria-label="${L.back}">${back}</button><b>${L.yours}</b></header>
      <ul class="o-list" data-lenis-prevent>${lines}
        <li class="o-pick"><b>${L.pickup}</b>${L.times.map((t, k) => `<button data-act="time" data-time="${k}" data-focus="time-${k}" aria-pressed="${k === pickup}">${t}</button>`).join('')}</li>
      </ul>
      <div class="o-foot">
        <p class="o-sum"><span>${L.totalNote}</span><b>${rs(total())}</b></p>
        <button class="o-bar" data-act="place" data-focus="place"><span>${L.place}</span><span>${rs(total())}</span></button>
      </div>`;
  }

  function status() {
    const lines = [...cart].map(([id, q]) => `${q} × ${esc(name(id))}`).join(', ');
    return `<header class="o-top"><b>${L.order} A${no}</b></header>
      <div class="o-status">
        <p class="o-big">${L.big[stage]}</p>
        <ol class="o-track">${L.status.map((s, i) => `<li class="${i < stage ? 'is-done' : i === stage ? 'is-on' : ''}"><i>${i < stage || (i === stage && stage === 2) ? tick : ''}</i>${s}</li>`).join('')}</ol>
        <p class="o-meta">${lines}<br>${L.pickupLine}: ${L.times[pickup].toLowerCase()}. ${L.total} ${rs(total())}.</p>
      </div>
      <div class="o-foot"><button class="o-bar o-bar--ghost" data-act="again" data-focus="again"><span>${L.again}</span></button></div>`;
  }

  function render() {
    keepFocus(root, () => {
      scr.innerHTML = screen === 'menu' ? menu() : screen === 'cart' ? basket() : status();
    });
  }

  function notify(msg: string) {
    const n = document.createElement('p');
    n.className = 'o-push';
    n.setAttribute('role', 'status');
    n.innerHTML = `<span class="o-logo" aria-hidden="true">${L.brand[0] === 'V' ? 'V' : 'Y'}</span><span><b>${L.brand}</b>${esc(msg)}</span>`;
    root.querySelector('.phone')!.append(n);
    setTimeout(() => n.remove(), 4200);
  }

  onAct(root, (act, el) => {
    const id = el.dataset.id ?? '';
    if (act === 'inc') cart.set(id, (cart.get(id) ?? 0) + 1);
    if (act === 'dec') {
      const q = (cart.get(id) ?? 0) - 1;
      if (q > 0) cart.set(id, q);
      else cart.delete(id);
      if (screen === 'cart' && !cart.size) screen = 'menu';
    }
    if (act === 'cat') cat = Number(el.dataset.cat);
    if (act === 'cart') screen = 'cart';
    if (act === 'menu') screen = 'menu';
    if (act === 'time') pickup = Number(el.dataset.time);
    if (act === 'place') {
      screen = 'status';
      stage = 0;
      no += 1;
      timers = [
        window.setTimeout(() => { stage = 1; render(); }, 2400),
        window.setTimeout(() => { stage = 2; render(); notify(L.ready(`A${no}`)); }, 5600),
      ];
    }
    if (act === 'again') {
      timers.forEach(clearTimeout);
      cart.clear();
      screen = 'menu';
    }
    render();
    if (act === 'cart' || act === 'menu' || act === 'place' || act === 'again') focusTo(scr.querySelector<HTMLElement>('button'));
  });

  render();
}
