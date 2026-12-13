// Demo: a stock and invoicing system for an office-supplies distributor.
// Issuing an invoice takes the goods out of stock; low stock can be reordered from the same screen.
import { rs, esc, onAct, toast, keepFocus, focusTo, langOf } from './util';

type Product = { id: string; qty: number; min: number; price: number };
type Line = { id: string; qty: number };
type Invoice = { no: number; customer: number; total: number; items: number; date: string };

const VAT = 0.15; // Mauritius standard VAT rate
const T = {
  en: {
    url: 'admin.yourcompany.mu',
    products: { p1: 'A4 printer paper, box of 5', p2: 'Black toner cartridge', p3: 'Ballpoint pens, pack of 50', p4: 'Ergonomic office chair', p5: 'LED desk lamp', p6: 'Heavy-duty stapler' } as Record<string, string>,
    customers: ['Retail shop, Curepipe', 'Clinic, Rose-Hill', 'Hotel, Grand Baie', 'School, Quatre Bornes'],
    dates: ['11 Dec', '9 Dec', '6 Dec'], today: 'Today',
    views: 'Views', stock: 'Stock', invoices: 'Invoices', newInv: 'New invoice',
    sales: 'Sales this month', issued: 'Invoices issued', below: 'Below reorder level', items: (n: number) => `${n} item${n === 1 ? '' : 's'}`,
    item: 'Item', inStock: 'In stock', reorderAt: 'Reorder at', price: 'Price', status: 'Status', reorder: 'Reorder', ok: 'In stock',
    lines: (n: number) => `${n} line${n === 1 ? '' : 's'}`, left: 'left',
    close: 'Close the new invoice', customer: 'Customer', itemN: (n: number) => `Item ${n}`, qty: 'Qty', removeItem: (n: number) => `Remove item ${n}`,
    addItem: 'Add another item', subtotal: 'Subtotal', vat: 'VAT 15%', total: 'Total', issue: 'Issue invoice',
    short: (q: number, n: string) => `Only ${q} × ${n} in stock. Lower the quantity or reorder first.`,
    po: (q: number, n: string) => `Purchase order for ${q} × ${n} sent to the supplier and received into stock.`,
    done: (no: number, c: string, t: string, low: number) => `INV-${no} issued to ${c} for ${t}. Stock updated${low ? `, ${low} item${low === 1 ? '' : 's'} now need reordering` : ''}.`,
  },
  fr: {
    url: 'gestion.votreentreprise.mu',
    products: { p1: 'Papier A4, carton de 5 ramettes', p2: 'Cartouche de toner noir', p3: 'Stylos à bille, lot de 50', p4: 'Fauteuil de bureau ergonomique', p5: 'Lampe de bureau LED', p6: 'Agrafeuse grande capacité' } as Record<string, string>,
    customers: ['Commerce, Curepipe', 'Clinique, Rose-Hill', 'Hôtel, Grand-Baie', 'École, Quatre-Bornes'],
    dates: ['11 déc.', '9 déc.', '6 déc.'], today: 'Aujourd’hui',
    views: 'Vues', stock: 'Stock', invoices: 'Factures', newInv: 'Nouvelle facture',
    sales: 'Ventes du mois', issued: 'Factures émises', below: 'Sous le seuil', items: (n: number) => `${n} article${n > 1 ? 's' : ''}`,
    item: 'Article', inStock: 'En stock', reorderAt: 'Seuil', price: 'Prix', status: 'État', reorder: 'Commander', ok: 'Disponible',
    lines: (n: number) => `${n} ligne${n > 1 ? 's' : ''}`, left: 'restants',
    close: 'Fermer la nouvelle facture', customer: 'Client', itemN: (n: number) => `Article ${n}`, qty: 'Qté', removeItem: (n: number) => `Retirer l’article ${n}`,
    addItem: 'Ajouter un article', subtotal: 'Sous-total', vat: 'TVA 15 %', total: 'Total', issue: 'Émettre la facture',
    short: (q: number, n: string) => `Seulement ${q} × ${n} en stock. Réduisez la quantité ou réapprovisionnez d’abord.`,
    po: (q: number, n: string) => `Bon de commande de ${q} × ${n} envoyé au fournisseur et réceptionné en stock.`,
    done: (no: number, c: string, t: string, low: number) => `Facture INV-${no} émise pour ${c}, ${t}. Stock mis à jour${low ? ` : ${low} article${low > 1 ? 's' : ''} à réapprovisionner` : ''}.`,
  },
};

export function stock(root: HTMLElement) {
  const L = T[langOf(root)];
  const products: Product[] = [
    { id: 'p1', qty: 42, min: 20, price: 950 },
    { id: 'p2', qty: 9, min: 10, price: 2400 },
    { id: 'p3', qty: 64, min: 25, price: 450 },
    { id: 'p4', qty: 6, min: 4, price: 6900 },
    { id: 'p5', qty: 14, min: 8, price: 1250 },
    { id: 'p6', qty: 3, min: 5, price: 780 },
  ];
  const invoices: Invoice[] = [
    { no: 1027, customer: 3, total: 33925, items: 3, date: L.dates[0] },
    { no: 1026, customer: 2, total: 79350, items: 2, date: L.dates[1] },
    { no: 1025, customer: 0, total: 12305, items: 4, date: L.dates[2] },
  ];
  let sales = 184350;
  let view: 'stock' | 'invoices' = 'stock';
  let drawer = false;
  let customer = 2;
  let lines: Line[] = [{ id: 'p1', qty: 2 }];
  let error = '';
  let fresh = 0;

  const p = (id: string) => products.find((x) => x.id === id)!;
  const nm = (id: string) => L.products[id];
  const low = () => products.filter((x) => x.qty < x.min).length;
  const sub = () => lines.reduce((a, l) => a + p(l.id).price * l.qty, 0);

  root.innerHTML = `<div class="win"><div class="win__bar"><span class="win__dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="win__url">${L.url}</span></div><div class="win__body s-app" data-body></div></div>`;
  const body = root.querySelector<HTMLElement>('[data-body]')!;

  const kpis = () => {
    const l = low();
    return `<div class="s-kpis">
      <p><small>${L.sales}</small><b>${rs(sales)}</b></p>
      <p><small>${L.issued}</small><b>${invoices.length + 24}</b></p>
      <p class="${l ? 'is-warn' : ''}"><small>${L.below}</small><b>${L.items(l)}</b></p>
    </div>`;
  };

  const table = () => `<table class="s-table"><thead><tr><th scope="col">${L.item}</th><th scope="col" class="s-num">${L.inStock}</th><th scope="col" class="s-num s-hide">${L.reorderAt}</th><th scope="col" class="s-num s-hide">${L.price}</th><th scope="col">${L.status}</th></tr></thead><tbody>${products
    .map((x) => {
      const isLow = x.qty < x.min;
      return `<tr class="${isLow ? 'is-low' : ''}">
        <th scope="row">${esc(nm(x.id))}</th>
        <td class="s-num">${x.qty}</td>
        <td class="s-num s-hide">${x.min}</td>
        <td class="s-num s-hide">${rs(x.price)}</td>
        <td>${isLow ? `<button class="s-reorder" data-act="reorder" data-id="${x.id}" data-focus="re-${x.id}">${L.reorder}</button>` : `<span class="s-ok">${L.ok}</span>`}</td>
      </tr>`;
    })
    .join('')}</tbody></table>`;

  const list = () => `<ul class="s-invs">${invoices
    .map((i) => `<li class="${i.no === fresh ? 'is-new' : ''}"><b>INV-${i.no}</b><span>${esc(L.customers[i.customer])}</span><span class="s-hide">${L.lines(i.items)}, ${i.date}</span><em>${rs(i.total)}</em></li>`)
    .join('')}</ul>`;

  function form() {
    const s = sub();
    const opts = (sel: string) => products.map((x) => `<option value="${x.id}" ${x.id === sel ? 'selected' : ''}>${esc(nm(x.id))} (${x.qty} ${L.left})</option>`).join('');
    return `<aside class="s-drawer" aria-label="${L.newInv}">
      <header><b>${L.newInv}</b><button class="s-x" data-act="close" data-focus="close" aria-label="${L.close}">×</button></header>
      <div class="s-form" data-lenis-prevent>
        <label class="s-field"><span>${L.customer}</span><select data-field="customer" data-focus="customer">${L.customers.map((c, k) => `<option value="${k}" ${k === customer ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
        ${lines
          .map(
            (l, i) => `<div class="s-line">
              <label class="s-field"><span>${L.itemN(i + 1)}</span><select data-field="item" data-i="${i}" data-focus="item-${i}">${opts(l.id)}</select></label>
              <label class="s-field s-qty"><span>${L.qty}</span><input type="number" inputmode="numeric" min="1" value="${l.qty}" data-field="qty" data-i="${i}" data-focus="qty-${i}"></label>
              ${lines.length > 1 ? `<button class="s-x" data-act="rm" data-i="${i}" data-focus="rm-${i}" aria-label="${L.removeItem(i + 1)}">×</button>` : ''}
            </div>`,
          )
          .join('')}
        ${lines.length < 4 ? `<button class="s-link" data-act="add" data-focus="add">${L.addItem}</button>` : ''}
        <p class="s-err" role="alert">${esc(error)}</p>
        <dl class="s-totals"><div><dt>${L.subtotal}</dt><dd>${rs(s)}</dd></div><div><dt>${L.vat}</dt><dd>${rs(s * VAT)}</dd></div><div><dt>${L.total}</dt><dd>${rs(s * (1 + VAT))}</dd></div></dl>
      </div>
      <footer><button class="s-btn" data-act="issue" data-focus="issue">${L.issue}</button></footer>
    </aside>`;
  }

  function render() {
    keepFocus(root, () => {
      body.innerHTML = `
        <div class="s-top">
          <div class="s-tabs" role="group" aria-label="${L.views}">
            <button data-act="view" data-view="stock" data-focus="v-stock" aria-pressed="${view === 'stock'}">${L.stock}</button>
            <button data-act="view" data-view="invoices" data-focus="v-inv" aria-pressed="${view === 'invoices'}">${L.invoices}</button>
          </div>
          <button class="s-btn" data-act="new" data-focus="new">${L.newInv}</button>
        </div>
        ${kpis()}
        <div class="s-main" data-lenis-prevent>${view === 'stock' ? table() : list()}</div>
        ${drawer ? form() : ''}`;
    });
  }

  body.addEventListener('change', (e) => {
    const t = e.target as HTMLInputElement | HTMLSelectElement;
    const i = Number(t.dataset.i);
    if (t.dataset.field === 'customer') customer = Number(t.value);
    if (t.dataset.field === 'item') lines[i].id = t.value;
    if (t.dataset.field === 'qty') lines[i].qty = Math.max(1, Math.floor(Number(t.value) || 1));
    error = '';
    render();
  });

  onAct(root, (act, el) => {
    const win = root.querySelector<HTMLElement>('.win')!;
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
      toast(win, L.po(n, nm(x.id)));
    }
    if (act === 'issue') {
      const need = new Map<string, number>();
      lines.forEach((l) => need.set(l.id, (need.get(l.id) ?? 0) + l.qty));
      const short = [...need].find(([id, q]) => q > p(id).qty);
      if (short) {
        error = L.short(p(short[0]).qty, nm(short[0]));
      } else {
        const total = sub() * (1 + VAT);
        need.forEach((q, id) => (p(id).qty -= q));
        const no = invoices[0].no + 1;
        invoices.unshift({ no, customer, total, items: lines.length, date: L.today });
        sales += sub();
        fresh = no;
        drawer = false;
        lines = [{ id: products[0].id, qty: 1 }];
        error = '';
        toast(win, L.done(no, L.customers[customer], rs(total), low()));
      }
    }
    render();
    if (act === 'new') focusTo(body.querySelector<HTMLElement>('[data-focus="customer"]'));
    if ((act === 'close' || act === 'issue') && !drawer) focusTo(body.querySelector<HTMLElement>('[data-focus="new"]'));
  });

  render();
}
