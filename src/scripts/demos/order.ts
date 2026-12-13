// Demo: a customer ordering app for a café, on a phone. Menu, basket, pickup time, live order status.
import { rs, esc, tick, back, onAct, keepFocus, focusTo } from './util';

type Item = { id: string; cat: string; name: string; note: string; price: number };
const CATS = ['Coffee', 'Cold drinks', 'Food'];
const ITEMS: Item[] = [
  { id: 'esp', cat: 'Coffee', name: 'Espresso', note: 'Single or double shot', price: 90 },
  { id: 'flat', cat: 'Coffee', name: 'Flat white', note: 'Whole, oat or almond milk', price: 140 },
  { id: 'cap', cat: 'Coffee', name: 'Cappuccino', note: 'With cocoa on top', price: 130 },
  { id: 'mocha', cat: 'Coffee', name: 'Vanilla latte', note: 'Made with local vanilla', price: 155 },
  { id: 'ice', cat: 'Cold drinks', name: 'Iced latte', note: 'Over ice, any milk', price: 160 },
  { id: 'lemon', cat: 'Cold drinks', name: 'Fresh lemonade', note: 'Lemon, mint and cane sugar', price: 120 },
  { id: 'tea', cat: 'Cold drinks', name: 'Iced tea', note: 'Black tea with passion fruit', price: 110 },
  { id: 'crois', cat: 'Food', name: 'Butter croissant', note: 'Baked this morning', price: 75 },
  { id: 'wrap', cat: 'Food', name: 'Chicken wrap', note: 'Grilled chicken, salad, chilli mayo', price: 210 },
  { id: 'bread', cat: 'Food', name: 'Banana bread', note: 'A thick slice, toasted', price: 95 },
];
const TIMES = ['As soon as possible', 'In 15 minutes', 'In 30 minutes'];
const STATUS = ['Order received', 'Being prepared', 'Ready for pickup'];

export function order(root: HTMLElement) {
  let screen: 'menu' | 'cart' | 'status' = 'menu';
  let cat = CATS[0];
  let pickup = TIMES[0];
  let no = 41;
  let stage = 0;
  let timers: number[] = [];
  const cart = new Map<string, number>();

  root.innerHTML = '<div class="phone"><div class="phone__island" aria-hidden="true"></div><div class="phone__screen" data-screen></div></div>';
  const scr = root.querySelector<HTMLElement>('[data-screen]')!;

  const item = (id: string) => ITEMS.find((i) => i.id === id)!;
  const count = () => [...cart.values()].reduce((a, b) => a + b, 0);
  const total = () => [...cart].reduce((a, [id, q]) => a + item(id).price * q, 0);

  const stepper = (i: Item) => {
    const q = cart.get(i.id) ?? 0;
    if (!q) return `<button class="o-add" data-act="inc" data-id="${i.id}" data-focus="inc-${i.id}" aria-label="Add ${esc(i.name)}">+</button>`;
    return `<span class="o-step">
      <button data-act="dec" data-id="${i.id}" data-focus="dec-${i.id}" aria-label="Remove one ${esc(i.name)}">−</button>
      <b aria-live="polite">${q}</b>
      <button data-act="inc" data-id="${i.id}" data-focus="inc-${i.id}" aria-label="Add another ${esc(i.name)}">+</button>
    </span>`;
  };

  const head = `<header class="o-head"><span class="o-logo" aria-hidden="true">Y</span><span><b>Your café</b><small>Order ahead, pick up at the counter</small></span></header>`;

  function menu() {
    const list = ITEMS.filter((i) => i.cat === cat)
      .map((i) => `<li class="o-item"><span><b>${esc(i.name)}</b><small>${esc(i.note)}</small><em>${rs(i.price)}</em></span>${stepper(i)}</li>`)
      .join('');
    const n = count();
    return `${head}
      <div class="o-cats" role="group" aria-label="Menu sections">${CATS.map((c) => `<button data-act="cat" data-cat="${c}" data-focus="cat-${c}" aria-pressed="${c === cat}">${c}</button>`).join('')}</div>
      <ul class="o-list" data-lenis-prevent>${list}</ul>
      <div class="o-foot">${
        n
          ? `<button class="o-bar" data-act="cart" data-focus="cart"><span>View order <i>${n}</i></span><span>${rs(total())}</span></button>`
          : '<p class="o-hint">Add something to start an order.</p>'
      }</div>`;
  }

  function basket() {
    const lines = [...cart]
      .map(([id, q]) => {
        const i = item(id);
        return `<li class="o-item"><span><b>${esc(i.name)}</b><em>${rs(i.price * q)}</em></span>${stepper(i)}</li>`;
      })
      .join('');
    return `<header class="o-top"><button class="o-back" data-act="menu" data-focus="back" aria-label="Back to the menu">${back}</button><b>Your order</b></header>
      <ul class="o-list" data-lenis-prevent>${lines}
        <li class="o-pick"><b>Pickup time</b>${TIMES.map((t) => `<button data-act="time" data-time="${t}" data-focus="time-${t}" aria-pressed="${t === pickup}">${t}</button>`).join('')}</li>
      </ul>
      <div class="o-foot">
        <p class="o-sum"><span>Total, paid at the counter</span><b>${rs(total())}</b></p>
        <button class="o-bar" data-act="place" data-focus="place"><span>Place order</span><span>${rs(total())}</span></button>
      </div>`;
  }

  function status() {
    const lines = [...cart].map(([id, q]) => `${q} × ${esc(item(id).name)}`).join(', ');
    return `<header class="o-top"><b>Order A${no}</b></header>
      <div class="o-status">
        <p class="o-big">${stage === 2 ? 'Ready. Show this screen at the counter.' : stage === 1 ? 'Your order is being made.' : 'We have your order.'}</p>
        <ol class="o-track">${STATUS.map((s, i) => `<li class="${i < stage ? 'is-done' : i === stage ? 'is-on' : ''}"><i>${i < stage || (i === stage && stage === 2) ? tick : ''}</i>${s}</li>`).join('')}</ol>
        <p class="o-meta">${lines}<br>Pickup: ${pickup.toLowerCase()}. Total ${rs(total())}.</p>
      </div>
      <div class="o-foot"><button class="o-bar o-bar--ghost" data-act="again" data-focus="again"><span>Start a new order</span></button></div>`;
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
    n.innerHTML = `<span class="o-logo" aria-hidden="true">Y</span><span><b>Your café</b>${esc(msg)}</span>`;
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
    if (act === 'cat') cat = el.dataset.cat!;
    if (act === 'cart') screen = 'cart';
    if (act === 'menu') screen = 'menu';
    if (act === 'time') pickup = el.dataset.time!;
    if (act === 'place') {
      screen = 'status';
      stage = 0;
      no += 1;
      timers = [
        window.setTimeout(() => { stage = 1; render(); }, 2400),
        window.setTimeout(() => { stage = 2; render(); notify(`Order A${no} is ready for pickup.`); }, 5600),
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
