// Demo: an online booking page for a clinic, with the staff calendar beside it that fills as people book.
// The calendar shows how each slot was booked and what for, never a patient's name.
import { rs, esc, tick, back, onAct, keepFocus, focusTo, langOf } from './util';

type Service = { id: string; name: string; mins: number; price: number };
const T = {
  en: {
    loc: 'en-GB', url: 'book.yourclinic.mu', clinic: 'Your clinic', crumbs: ['Service', 'Time', 'Your details'],
    services: [
      { id: 'gp', name: 'General consultation', mins: 30, price: 1200 },
      { id: 'clean', name: 'Dental check-up and cleaning', mins: 45, price: 1800 },
      { id: 'follow', name: 'Follow-up visit', mins: 15, price: 600 },
      { id: 'vacc', name: 'Travel vaccination advice', mins: 30, price: 1500 },
    ] as Service[],
    how: ['Online booking', 'Phone booking', 'Booked at the desk'],
    need: 'What do you need?', backSvc: 'Back to services', backTime: 'Back to times',
    pick: (s: string) => `Pick a time for ${s.toLowerCase()}`, day: 'Day', timeOn: (d: string) => `Time on ${d}`, taken: 'taken',
    at: 'at', name: 'Full name', contact: 'Mobile or email, for the confirmation',
    confirm: (p: string) => `Confirm booking, pay ${p} at the clinic`,
    booked: 'You’re booked.',
    okText: (svc: string, d: string, t: string, c: string) => `${svc} on ${d} at ${t}. A confirmation is on its way to ${c}, and a reminder will follow the evening before.`,
    again: 'Book another appointment', staff: 'Staff calendar', fresh: 'New', yours: 'Online booking, just now',
    errName: 'Enter your name so the clinic knows who is coming.', errContact: 'Enter a mobile number or an email address.',
  },
  fr: {
    loc: 'fr-FR', url: 'rdv.votreclinique.mu', clinic: 'Votre clinique', crumbs: ['Prestation', 'Horaire', 'Vos coordonnées'],
    services: [
      { id: 'gp', name: 'Consultation générale', mins: 30, price: 1200 },
      { id: 'clean', name: 'Contrôle et détartrage dentaire', mins: 45, price: 1800 },
      { id: 'follow', name: 'Visite de suivi', mins: 15, price: 600 },
      { id: 'vacc', name: 'Conseils vaccins voyage', mins: 30, price: 1500 },
    ] as Service[],
    how: ['Réservé en ligne', 'Réservé par téléphone', 'Réservé à l’accueil'],
    need: 'De quoi avez-vous besoin ?', backSvc: 'Retour aux prestations', backTime: 'Retour aux horaires',
    pick: (s: string) => `Choisissez un horaire : ${s.toLowerCase()}`, day: 'Jour', timeOn: (d: string) => `Horaires du ${d}`, taken: 'pris',
    at: 'à', name: 'Nom complet', contact: 'Mobile ou e-mail, pour la confirmation',
    confirm: (p: string) => `Confirmer, ${p} à régler sur place`,
    booked: 'Rendez-vous confirmé.',
    okText: (svc: string, d: string, t: string, c: string) => `${svc}, le ${d} à ${t}. La confirmation part vers ${c}, et un rappel suivra la veille au soir.`,
    again: 'Prendre un autre rendez-vous', staff: 'Planning de l’équipe', fresh: 'Nouveau', yours: 'Réservé en ligne, à l’instant',
    errName: 'Indiquez votre nom pour que la clinique sache qui vient.', errContact: 'Indiquez un numéro de mobile ou une adresse e-mail.',
  },
};

const SLOTS = Array.from({ length: 15 }, (_, i) => {
  const m = 9 * 60 + i * 30;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${m % 60 ? '30' : '00'}`;
}).filter((t) => t !== '12:30' && t !== '13:00'); // lunch

// Next six opening days from tomorrow, Sundays closed.
function days() {
  const out: Date[] = [];
  const d = new Date();
  while (out.length < 6) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0) out.push(new Date(d));
  }
  return out;
}
const key = (d: Date) => d.toISOString().slice(0, 10);

export function booking(root: HTMLElement) {
  const L = T[langOf(root)];
  const SERVICES = L.services;
  const dayLabel = (d: Date) => d.toLocaleDateString(L.loc, { weekday: 'short' });
  const longLabel = (d: Date) => d.toLocaleDateString(L.loc, { weekday: 'long', day: 'numeric', month: 'long' });
  const ds = days();
  const taken = new Map<string, Map<string, { who: string; what: string; fresh?: boolean }>>();
  ds.forEach((d, di) => {
    const m = new Map<string, { who: string; what: string }>();
    SLOTS.forEach((t, ti) => {
      if ((ti * 7 + di * 5 + d.getDate()) % 4 === 0) m.set(t, { who: L.how[(ti + di) % 3 === 2 ? 2 : (ti + di) % 2], what: SERVICES[(Math.floor(ti / 2) + di + d.getDate()) % SERVICES.length].name });
    });
    taken.set(key(d), m);
  });

  let step = 1;
  let svc = '';
  let day = key(ds[0]);
  let time = '';
  let name = '';
  let contact = '';
  let errs: Record<string, string> = {};

  root.innerHTML = `<div class="win"><div class="win__bar"><span class="win__dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="win__url">${L.url}</span></div><div class="win__body b-app" data-body></div></div>`;
  const body = root.querySelector<HTMLElement>('[data-body]')!;
  const service = () => SERVICES.find((s) => s.id === svc)!;
  const dateOf = (k: string) => ds.find((d) => key(d) === k)!;

  function site() {
    const crumbs = L.crumbs;
    const top = `<header class="b-head"><span class="b-logo" aria-hidden="true">+</span><b>${L.clinic}</b></header>
      <ol class="b-crumbs">${crumbs.map((c, i) => `<li class="${i + 1 < step ? 'is-done' : i + 1 === step ? 'is-on' : ''}" ${i + 1 === step ? 'aria-current="step"' : ''}>${c}</li>`).join('')}</ol>`;
    if (step === 1) {
      return `${top}<h4 class="b-h">${L.need}</h4>
        <ul class="b-svcs">${SERVICES.map((s) => `<li><button data-act="svc" data-id="${s.id}" data-focus="svc-${s.id}"><b>${s.name}</b><span>${s.mins} min, ${rs(s.price)}</span></button></li>`).join('')}</ul>`;
    }
    if (step === 2) {
      const t = taken.get(day)!;
      return `${top}<h4 class="b-h"><button class="o-back" data-act="to1" data-focus="to1" aria-label="${L.backSvc}">${back}</button>${esc(L.pick(service().name))}</h4>
        <div class="b-days" role="group" aria-label="${L.day}">${ds.map((d) => `<button data-act="day" data-day="${key(d)}" data-focus="day-${key(d)}" aria-pressed="${key(d) === day}"><small>${dayLabel(d)}</small><b>${d.getDate()}</b></button>`).join('')}</div>
        <div class="b-slots" role="group" aria-label="${L.timeOn(longLabel(dateOf(day)))}">${SLOTS.map((s) => (t.has(s) ? `<button disabled aria-label="${s}, ${L.taken}">${s}</button>` : `<button data-act="time" data-time="${s}" data-focus="t-${s}">${s}</button>`)).join('')}</div>`;
    }
    if (step === 3) {
      return `${top}<h4 class="b-h"><button class="o-back" data-act="to2" data-focus="to2" aria-label="${L.backTime}">${back}</button>${esc(service().name)}, ${longLabel(dateOf(day))} ${L.at} ${time}</h4>
        <form class="b-form" data-form novalidate>
          <label class="s-field"><span>${L.name}</span><input autocomplete="off" data-field="name" data-focus="name" value="${esc(name)}" aria-invalid="${!!errs.name}" aria-describedby="e-name"><em id="e-name">${esc(errs.name ?? '')}</em></label>
          <label class="s-field"><span>${L.contact}</span><input autocomplete="off" data-field="contact" data-focus="contact" value="${esc(contact)}" aria-invalid="${!!errs.contact}" aria-describedby="e-contact"><em id="e-contact">${esc(errs.contact ?? '')}</em></label>
          <button class="s-btn b-confirm" data-focus="confirm">${L.confirm(rs(service().price))}</button>
        </form>`;
    }
    return `${top.replace('class="b-crumbs"', 'class="b-crumbs is-all"')}
      <div class="b-ok">
        <p class="b-big">${tick}<span>${L.booked}</span></p>
        <p>${esc(L.okText(service().name, longLabel(dateOf(day)), time, contact))}</p>
        <button class="s-link" data-act="again" data-focus="again">${L.again}</button>
      </div>`;
  }

  function staff() {
    const t = taken.get(day)!;
    const rows = SLOTS.filter((s) => t.has(s))
      .map((s) => {
        const a = t.get(s)!;
        return `<li class="${a.fresh ? 'is-new' : ''}"><b>${s}</b><span>${esc(a.who)}<small>${esc(a.what)}</small></span>${a.fresh ? `<em>${L.fresh}</em>` : ''}</li>`;
      })
      .join('');
    return `<aside class="b-staff" aria-label="${L.staff}"><p class="a-label">${L.staff}, ${dateOf(day).toLocaleDateString(L.loc, { weekday: 'short', day: 'numeric', month: 'short' })}</p><ul data-lenis-prevent>${rows}</ul></aside>`;
  }

  function render() {
    keepFocus(root, () => {
      body.innerHTML = `<div class="b-site" data-lenis-prevent>${site()}</div>${staff()}`;
    });
  }

  body.addEventListener('input', (e) => {
    const t = e.target as HTMLInputElement;
    if (t.dataset.field === 'name') name = t.value;
    if (t.dataset.field === 'contact') contact = t.value;
  });

  body.addEventListener('submit', (e) => {
    e.preventDefault();
    errs = {};
    if (name.trim().length < 2) errs.name = L.errName;
    const c = contact.trim();
    if (!/^\S+@\S+\.\S+$/.test(c) && !/^\+?[\d\s]{7,}$/.test(c)) errs.contact = L.errContact;
    if (Object.keys(errs).length) {
      render();
      body.querySelector<HTMLElement>(`[data-focus="${errs.name ? 'name' : 'contact'}"]`)?.focus();
      return;
    }
    taken.get(day)!.set(time, { who: L.yours, what: service().name, fresh: true });
    step = 4;
    render();
    focusTo(body.querySelector<HTMLElement>('[data-focus="again"]'));
  });

  onAct(root, (act, el) => {
    if (act === 'svc') { svc = el.dataset.id!; step = 2; }
    if (act === 'to1') step = 1;
    if (act === 'to2') step = 2;
    if (act === 'day') day = el.dataset.day!;
    if (act === 'time') { time = el.dataset.time!; step = 3; errs = {}; }
    if (act === 'again') { step = 1; time = ''; }
    render();
    if (act !== 'day') focusTo(body.querySelector<HTMLElement>('.b-site button:not([disabled]), .b-site input'));
  });

  render();
}
