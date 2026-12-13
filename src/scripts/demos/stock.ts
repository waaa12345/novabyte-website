// Demo: a stock and invoicing system for an office-supplies distributor.
// Issuing an invoice takes the goods out of stock; low stock can be reordered from the same screen.
import { rs, esc, onAct, toast, keepFocus, focusTo } from './util';

type Product = { id: string; name: string; qty: number; min: number; price: number };
type Line = { id: string; qty: number };
type Invoice = { no: number; customer: string; total: number; items: number; date: string };

const VAT = 0.15; // Mauritius standard VAT rate
const CUSTOMERS = ['Retail shop, Curepipe', 'Clinic, Rose-Hill', 'Hotel, Grand Baie', 'School, Quatre Bornes'];

export function stock(root: HTMLElement) {
  const products: Product[] = [
    { id: 'p1', name: 'A4 printer paper, box of 5', qty: 42, min: 20, price: 950 },
    { id: 'p2', name: 'Black toner cartridge', qty: 9, min: 10, price: 2400 },
    { id: 'p3', name: 'Ballpoint pens, pack of 50', qty: 64, min: 25, price: 450 },
    { id: 'p4', name: 'Ergonomic office chair', qty: 6, min: 4, price: 6900 },
    { id: 'p5', name: 'LED desk lamp', qty: 14, min: 8, price: 1250 },
    { id: 'p6', name: 'Heavy-duty stapler', qty: 3, min: 5, price: 780 },
  ];
  const invoices: Invoice[] = [
    { no: 1027, customer: 'School, Quatre Bornes', total: 33925, items: 3, date: '11 Dec' },
    { no: 1026, customer: 'Hotel, Grand Baie', total: 79350, items: 2, date: '9 Dec' },
    { no: 1025, customer: 'Retail shop, Curepipe', total: 12305, items: 4, date: '6 Dec' },
  ];
  let sales = 184350;
  let view: 'stock' | 'invoices' = 'stock';
  let drawer = false;
  let customer = CUSTOMERS[2];
  let lines: Line[] = [{ id: 'p1', qty: 2 }];
  let error = '';
  let fresh = 0;

  const p = (id: string) => products.find((x) => x.id === id)!;
  const low = () => products.filter((x) => x.qty < x.min).length;
  const sub = () => lines.reduce((a, l) => a + p(l.id).price * l.qty, 0);

  root.innerHTML = '<div class="win"><div class="win__bar"><span class="win__dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="win__url">admin.yourcompany.mu</span></div><div class="win__body s-app" data-body></div></div>';
  const body = root.querySelector<HTMLElement>('[data-body]')!;

  function kpis() {
    const l = low();
    return `<div class="s-kpis">
      <p><small>Sales this month</small><b>${rs(sales)}</b></p>
      <p><small>Invoices issued</small><b>${invoices.length + 24}</b></p>
      <p class="${l ? 'is-warn' : ''}"><small>Below reorder level</small><b>${l} item${l === 1 ? '' : 's'}</b></p>
    </div>`;
  }

  function table() {
    const rows = products
      .map((x) => {
        const isLow = x.qty < x.min;
        return `<tr class="${isLow ? 'is-low' : ''}">
          <th scope="row">${esc(x.name)}</th>
          <td class="s-num">${x.qty}</td>
          <td class="s-num s-hide">${x.min}</td>
          <td class="s-num s-hide">${rs(x.price)}</td>
          <td>${isLow ? `<button class="s-reorder" data-act="reorder" data-id="${x.id}" data-focus="re-${x.id}">Reorder</button>` : '<span class="s-ok">In stock</span>'}</td>
        </tr>`;
      })
      .join('');
    return `<table class="s-table"><thead><tr><th scope="col">Item</th><th scope="col" class="s-num">In stock</th><th scope="col" class="s-num s-hide">Reorder at</th><th scope="col" class="s-num s-hide">Price</th><th scope="col">Status</th></tr></thead><tbody>${rows}</tbody></table>`;
  }

  function list() {
    return `<ul class="s-invs">${invoices
      .map((i) => `<li class="${i.no === fresh ? 'is-new' : ''}"><b>INV-${i.no}</b><span>${esc(i.customer)}</span><span class="s-hide">${i.items} line${i.items === 1 ? '' : 's'}, ${i.date}</span><em>${rs(i.total)}</em></li>`)
      .join('')}</ul>`;
  }

  function form() {
    const s = sub();
    const opts = (sel: string) => products.map((x) => `<option value="${x.id}" ${x.id === sel ? 'selected' : ''}>${esc(x.name)} (${x.qty} left)</option>`).join('');
    return `<aside class="s-drawer" aria-label="New invoice">
      <header><b>New invoice</b><button class="s-x" data-act="close" data-focus="close" aria-label="Close the new invoice">×</button></header>
      <div class="s-form" data-lenis-prevent>
        <label class="s-field"><span>Customer</span><select data-field="customer" data-focus="customer">${CUSTOMERS.map((c) => `<option ${c === customer ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
        ${lines
          .map(
            (l, i) => `<div class="s-line">
              <label class="s-field"><span>Item ${i + 1}</span><select data-field="item" data-i="${i}" data-focus="item-${i}">${opts(l.id)}</select></label>
              <label class="s-field s-qty"><span>Qty</span><input type="number" inputmode="numeric" min="1" value="${l.qty}" data-field="qty" data-i="${i}" data-focus="qty-${i}"></label>
              ${lines.length > 1 ? `<button class="s-x" data-act="rm" data-i="${i}" data-focus="rm-${i}" aria-label="Remove item ${i + 1}">×</button>` : ''}
            </div>`,
          )
          .join('')}
        ${lines.length < 4 ? '<button class="s-link" data-act="add" data-focus="add">Add another item</button>' : ''}
        <p class="s-err" role="alert">${esc(error)}</p>
        <dl class="s-totals"><div><dt>Subtotal</dt><dd>${rs(s)}</dd></div><div><dt>VAT 15%</dt><dd>${rs(s * VAT)}</dd></div><div><dt>Total</dt><dd>${rs(s * (1 + VAT))}</dd></div></dl>
      </div>
      <footer><button class="s-btn" data-act="issue" data-focus="issue">Issue invoice</button></footer>
    </aside>`;
  }

  function render() {
    keepFocus(root, () => {
      body.innerHTML = `
        <div class="s-top">
          <div class="s-tabs" role="group" aria-label="Views">
            <button data-act="view" data-view="stock" data-focus="v-stock" aria-pressed="${view === 'stock'}">Stock</button>
            <button data-act="view" data-view="invoices" data-focus="v-inv" aria-pressed="${view === 'invoices'}">Invoices</button>
          </div>
          <button class="s-btn" data-act="new" data-focus="new">New invoice</button>
        </div>
        ${kpis()}
        <div class="s-main" data-lenis-prevent>${view === 'stock' ? table() : list()}</div>
        ${drawer ? form() : ''}`;
    });
  }

  // Selects and number fields change state without a full re-render while typing.
  body.addEventListener('change', (e) => {
    const t = e.target as HTMLInputElement | HTMLSelectElement;
    const i = Number(t.dataset.i);
    if (t.dataset.field === 'customer') customer = t.value;
    if (t.dataset.field === 'item') lines[i].id = t.value;
    if (t.dataset.field === 'qty') lines[i].qty = Math.max(1, Math.floor(Number(t.value) || 1));
    error = '';
    render();
  });

  onAct(root, (act, el) => {
    if (act === 'view') view = el.dataset.view as typeof view;
    if (act === 'new') { drawer = true; error = ''; }
    if (act === 'close') drawer = false;
    if (act === 'add') {
      const used = new Set(lines.map((l) => l.id));
      lines.push({ id: (products.find((x) => !used.has(x.id)) ?? products[0]).id, qty: 1 });
    }
    if (act === 'rm') lines.splice(Number(el.dataset.i), 1);
    if (act === 'reorder') {
      const x = p(el.dataset.id!);
      const n = x.min * 3 - x.qty;
      x.qty += n;
      toast(root.querySelector('.win')!, `Purchase order for ${n} × ${x.name} sent to the supplier and received into stock.`);
    }
    if (act === 'issue') {
      const need = new Map<string, number>();
      lines.forEach((l) => need.set(l.id, (need.get(l.id) ?? 0) + l.qty));
      const short = [...need].find(([id, q]) => q > p(id).qty);
      if (short) {
        error = `Only ${p(short[0]).qty} × ${p(short[0]).name} in stock. Lower the quantity or reorder first.`;
      } else {
        const total = sub() * (1 + VAT);
        need.forEach((q, id) => (p(id).qty -= q));
        const no = invoices[0].no + 1;
        invoices.unshift({ no, customer, total, items: lines.length, date: 'Today' });
        sales += sub();
        fresh = no;
        drawer = false;
        lines = [{ id: products[0].id, qty: 1 }];
        error = '';
        const nowLow = low();
        toast(root.querySelector('.win')!, `INV-${no} issued to ${customer} for ${rs(total)}. Stock updated${nowLow ? `, ${nowLow} item${nowLow === 1 ? '' : 's'} now need reordering` : ''}.`);
      }
    }
    render();
    if (act === 'new') focusTo(body.querySelector<HTMLElement>('[data-focus="customer"]'));
    if ((act === 'close' || act === 'issue') && !drawer) focusTo(body.querySelector<HTMLElement>('[data-focus="new"]'));
  });

  render();
}
