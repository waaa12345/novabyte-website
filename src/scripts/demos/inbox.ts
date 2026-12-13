// Demo: an AI inbox agent for a catering company. It reads each message, works out what the sender
// wants, pulls out the details, drafts the reply and the action in the business system, and waits for
// a person to approve. Scripted rules stand in for the language model so the demo runs offline.
// Senders are described by role only: no names.
import { esc, tick, onAct, still, keepFocus, langOf, type Lang } from './util';

type Intent = 'order' | 'billing' | 'quote' | 'general';
type Msg = { id: string; from: string; channel: string; text: string; done?: string };
type Read = { intent: Intent; lang: Lang; facts: [string, string][]; reply: string; action: string; result: string };

const T = {
  en: {
    url: 'inbox.yourcompany.mu', inbox: 'Inbox', done: 'Done', write: 'Write your own message',
    writeHelp: 'Write a message as a customer would, in English or French. Try an order, a problem with an invoice or a price question.',
    yourMsg: 'Your message', placeholder: 'Hello, could you deliver 25 lunch boxes to Port Louis on Monday at 12:00?',
    run: 'Run the agent', cancel: 'Cancel', did: 'What the agent did', working: 'Working on it…',
    steps: ['Read the message', 'Worked out the request', 'Checked your records', 'Drafted a reply'],
    label: { order: 'New order', billing: 'Billing problem', quote: 'Quote request', general: 'General question' } as Record<Intent, string>,
    langName: { en: 'English', fr: 'French' } as Record<Lang, string>,
    draft: 'Draft reply, edit before sending', human: 'Hand to a person',
    sent: (ch: string, r: string) => `Reply sent on ${ch}. ${r}`,
    handed: 'Passed to a person on your team, with the draft attached. Nothing was sent.',
    you: 'You (demo)', form: 'Website form',
    f: {
      qty: 'Quantity', diet: 'Diet', veg: 'Vegetarian', to: 'Deliver to', when: 'When', inv: 'Invoice', issue: 'Issue',
      checked: 'Checked', note: 'Delivery note shows 2 cartons', billed: (a: string, b: string) => `${a} billed, ${b} received`,
      guests: 'Guests', sentTo: 'Sent to', sales: 'Sales, with 3 free call slots', by: 'Handled by', person: 'A person on your team',
    },
    act: { order: 'Create the order and send the reply', billing: 'Issue the credit note and send the reply', quote: 'Send the reply with call times', general: 'Send the holding reply and assign it' } as Record<Intent, string>,
    res: {
      order: (when: string, qty: string) => `Order ORD-2291 created${when ? ` for ${when}` : ''}${qty ? `, ${qty} portions` : ''}. Kitchen schedule updated.`,
      billing: (inv: string) => `Credit note CN-0088 issued against ${inv || 'the invoice'}. Accounts updated.`,
      quote: 'Lead added for the sales team. Call times held for 24 hours.',
      general: 'Assigned to the front desk, due today.',
    },
    msgs: [
      { from: 'Office manager, Ebène', channel: 'WhatsApp', text: 'Hi! Can we get 40 lunch boxes delivered to our office in Ebène on Friday at 12:30? Vegetarian if possible.' },
      { from: 'Accounts, hotel group', channel: 'Email', text: 'Bonjour, la facture INV-0412 indique 3 cartons mais nous avons reçu 2 cartons. Pouvez-vous corriger svp ?' },
      { from: 'Event planner', channel: 'Website form', text: 'How much would you charge to cater a dinner for 120 guests on Saturday at 19:00?' },
    ],
  },
  fr: {
    url: 'messages.votreentreprise.mu', inbox: 'Boîte de réception', done: 'Traité', write: 'Écrire votre propre message',
    writeHelp: 'Écrivez comme le ferait un client, en français ou en anglais. Essayez une commande, un problème de facture ou une demande de prix.',
    yourMsg: 'Votre message', placeholder: 'Bonjour, pourriez-vous livrer 25 repas à Port-Louis lundi à 12h00 ?',
    run: 'Lancer l’agent', cancel: 'Annuler', did: 'Ce qu’a fait l’agent', working: 'Traitement en cours…',
    steps: ['Message lu', 'Demande comprise', 'Dossiers vérifiés', 'Réponse préparée'],
    label: { order: 'Nouvelle commande', billing: 'Problème de facture', quote: 'Demande de devis', general: 'Question générale' } as Record<Intent, string>,
    langName: { en: 'Anglais', fr: 'Français' } as Record<Lang, string>,
    draft: 'Projet de réponse, modifiable avant envoi', human: 'Confier à une personne',
    sent: (ch: string, r: string) => `Réponse envoyée par ${ch}. ${r}`,
    handed: 'Confié à une personne de l’équipe, avec le projet de réponse. Rien n’a été envoyé.',
    you: 'Vous (démo)', form: 'Formulaire du site',
    f: {
      qty: 'Quantité', diet: 'Régime', veg: 'Végétarien', to: 'Livraison', when: 'Quand', inv: 'Facture', issue: 'Problème',
      checked: 'Vérifié', note: 'Le bon de livraison indique 2 cartons', billed: (a: string, b: string) => `${a} facturés, ${b} reçus`,
      guests: 'Invités', sentTo: 'Transmis à', sales: 'Équipe commerciale, 3 créneaux d’appel', by: 'Pris en charge par', person: 'Une personne de l’équipe',
    },
    act: { order: 'Créer la commande et répondre', billing: 'Émettre l’avoir et répondre', quote: 'Répondre avec des créneaux d’appel', general: 'Envoyer un accusé et attribuer' } as Record<Intent, string>,
    res: {
      order: (when: string, qty: string) => `Commande ORD-2291 créée${when ? ` pour ${when}` : ''}${qty ? `, ${qty} portions` : ''}. Planning cuisine mis à jour.`,
      billing: (inv: string) => `Avoir CN-0088 émis sur ${inv || 'la facture'}. Comptabilité mise à jour.`,
      quote: 'Contact ajouté pour l’équipe commerciale. Créneaux réservés 24 heures.',
      general: 'Attribué à l’accueil, à traiter aujourd’hui.',
    },
    msgs: [
      { from: 'Office manager, Ebène', channel: 'WhatsApp', text: 'Bonjour, pourriez-vous livrer 40 plateaux-repas à notre bureau à Ebène vendredi à 12h30 ? Végétariens si possible.' },
      { from: 'Comptabilité, groupe hôtelier', channel: 'E-mail', text: 'Hello, invoice INV-0412 shows 3 cartons but we only received 2 cartons. Could you correct it please?' },
      { from: 'Organisatrice d’événements', channel: 'Formulaire du site', text: 'Combien coûterait un dîner pour 120 invités samedi à 19h00 ? Merci de nous faire un devis.' },
    ],
  },
};

type Strings = (typeof T)['en'];

const DAYS = 'monday|tuesday|wednesday|thursday|friday|saturday|sunday|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|tomorrow|today|demain|aujourd\'hui';

function understand(m: Msg, L: Strings): Read {
  const t = m.text;
  const s = t.toLowerCase();
  const lang: Lang = /\b(bonjour|merci|je|vous|pouvez|pourriez|nous|facture|commande|svp|combien)\b/.test(s) ? 'fr' : 'en';
  const fr = lang === 'fr';
  const intent: Intent = /(invoice|facture|refund|rembours|wrong|overcharged|charged twice|erreur|incorrect)/.test(s)
    ? 'billing'
    : /(price|cost|quote|devis|how much|combien|budget|tarif)/.test(s)
      ? 'quote'
      : /(order|commande|deliver|livr|need|want|voudrais|would like|\d+\s*(lunch|boxes|meals|portions|repas|plateaux))/.test(s)
        ? 'order'
        : 'general';
  const qty = s.match(/\b(\d{1,4})\b(?!\s*[:h]\d)/)?.[1] ?? '';
  const day = s.match(new RegExp(`\\b(${DAYS})\\b`))?.[1];
  const time = t.match(/\b(\d{1,2})[:h](\d{2})\b/);
  const inv = t.match(/\bINV-?\s?(\d{3,6})\b/i)?.[1];
  const place = t.match(/\b(?:in|at|to|à)\s+([A-ZÀ-Ý][\wÀ-ÿ'-]+(?:[\s-][A-Z][\wÀ-ÿ'-]+)?)/)?.[1];
  const when = [day && day[0].toUpperCase() + day.slice(1), time && `${time[1]}:${time[2]}`].filter(Boolean).join(' ');
  const facts: [string, string][] = [];
  let reply = '';
  let result = '';

  if (intent === 'order') {
    if (qty) facts.push([L.f.qty, qty]);
    if (/vegetarian|végétarien|veggie/.test(s)) facts.push([L.f.diet, L.f.veg]);
    if (place) facts.push([L.f.to, place]);
    if (when) facts.push([L.f.when, when]);
    reply = fr
      ? `Bonjour, merci pour votre commande${qty ? ` de ${qty} repas` : ''}${when ? ` pour ${when}` : ''}${place ? `, livrée à ${place}` : ''}. C’est noté : vous recevrez la confirmation et la facture dans l’heure.`
      : `Hello, thanks for the order${qty ? ` of ${qty} lunch boxes` : ''}${when ? ` for ${when}` : ''}${place ? `, delivered to ${place}` : ''}. It’s booked in, and you’ll have the confirmation and invoice within the hour.`;
    result = L.res.order(when, qty);
  } else if (intent === 'billing') {
    if (inv) facts.push([L.f.inv, `INV-${inv}`]);
    const nums = [...s.matchAll(/\b(\d{1,3})\s*(cartons?|boxes|items|plateaux)/g)].map((x) => x[1]);
    if (nums.length >= 2) facts.push([L.f.issue, L.f.billed(nums[0], nums[1])]);
    facts.push([L.f.checked, L.f.note]);
    reply = fr
      ? `Bonjour, vous avez raison : le bon de livraison indique 2 cartons. Nous avons émis un avoir et vous envoyons la facture corrigée${inv ? ` INV-${inv}` : ''} aujourd’hui. Toutes nos excuses.`
      : `Hello, you’re right: the delivery note shows 2 cartons. We’ve issued a credit note and will send the corrected invoice${inv ? ` INV-${inv}` : ''} today. Sorry for the trouble.`;
    result = L.res.billing(inv ? `INV-${inv}` : '');
  } else if (intent === 'quote') {
    if (qty) facts.push([L.f.guests, qty]);
    if (when) facts.push([L.f.when, when]);
    facts.push([L.f.sentTo, L.f.sales]);
    reply = fr
      ? 'Bonjour, merci pour votre demande. Pour un devis précis, un appel de 15 minutes suffit. Je vous propose mardi 10:00, mardi 15:30 ou mercredi 11:00.'
      : 'Hello, thanks for asking. A 15-minute call is the quickest way to an exact quote. I can offer Tuesday 10:00, Tuesday 15:30 or Wednesday 11:00.';
    result = L.res.quote;
  } else {
    facts.push([L.f.by, L.f.person]);
    reply = fr ? 'Bonjour, merci pour votre message. Un membre de l’équipe vous répond aujourd’hui.' : 'Hello, thanks for your message. Someone from the team will reply today.';
    result = L.res.general;
  }
  return { intent, lang, facts, reply, action: L.act[intent], result };
}

export function inbox(root: HTMLElement) {
  const L = T[langOf(root)];
  const msgs: Msg[] = L.msgs.map((m, i) => ({ id: `m${i + 1}`, ...m }));
  let sel = 'm1';
  let phase = 0;
  let draft = '';
  let timer = 0;
  let writing = false;
  let mine = '';

  root.innerHTML = `<div class="win"><div class="win__bar"><span class="win__dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="win__url">${L.url}</span></div><div class="win__body a-app" data-body></div></div>`;
  const body = root.querySelector<HTMLElement>('[data-body]')!;
  const cur = () => msgs.find((m) => m.id === sel)!;

  function run() {
    clearInterval(timer);
    draft = understand(cur(), L).reply;
    if (cur().done || still()) { phase = 4; return; }
    phase = 0;
    timer = window.setInterval(() => {
      phase += 1;
      render();
      if (phase >= 4) clearInterval(timer);
    }, 520);
  }

  function pane() {
    if (writing) {
      return `<div class="a-pane">
        <p class="a-label">${L.writeHelp}</p>
        <label class="a-field"><span class="sr-only">${L.yourMsg}</span><textarea rows="5" data-field="mine" data-focus="mine" placeholder="${esc(L.placeholder)}">${esc(mine)}</textarea></label>
        <div class="a-acts"><button class="s-btn" data-act="send-mine" data-focus="send-mine">${L.run}</button><button class="s-link" data-act="cancel" data-focus="cancel">${L.cancel}</button></div>
      </div>`;
    }
    const m = cur();
    const r = understand(m, L);
    return `<div class="a-pane" data-lenis-prevent>
      <div class="a-msg"><p class="a-from"><b>${esc(m.from)}</b><span>${esc(m.channel)}</span></p><p>${esc(m.text)}</p></div>
      <ol class="a-steps" aria-label="${L.did}">${L.steps.map((s, i) => `<li class="${i < phase ? 'is-done' : i === phase ? 'is-on' : ''}"><i>${i < phase ? tick : ''}</i>${s}</li>`).join('')}</ol>
      ${
        phase >= 4
          ? `<div class="a-read">
              <p class="a-tags"><span class="a-tag a-tag--${r.intent}">${L.label[r.intent]}</span><span class="a-tag">${L.langName[r.lang]}</span></p>
              ${r.facts.length ? `<dl class="a-facts">${r.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
              ${
                m.done
                  ? `<p class="a-done">${tick}<span>${esc(m.done)}</span></p>`
                  : `<label class="a-field"><span>${L.draft}</span><textarea rows="3" data-field="draft" data-focus="draft">${esc(draft)}</textarea></label>
                     <div class="a-acts"><button class="s-btn" data-act="approve" data-focus="approve">${esc(r.action)}</button><button class="s-link" data-act="human" data-focus="human">${L.human}</button></div>`
              }
            </div>`
          : `<p class="a-wait" aria-live="polite">${L.working}</p>`
      }
    </div>`;
  }

  function render() {
    keepFocus(root, () => {
      body.innerHTML = `
        <div class="a-list">
          <p class="a-label">${L.inbox}</p>
          <ul>${msgs
            .map(
              (m) => `<li><button data-act="pick" data-id="${m.id}" data-focus="pick-${m.id}" aria-pressed="${!writing && m.id === sel}">
                <b>${esc(m.from)}</b><span>${m.done ? `${tick}${L.done}` : esc(m.channel)}</span><small>${esc(m.text)}</small></button></li>`,
            )
            .join('')}</ul>
          <button class="a-write" data-act="write" data-focus="write" aria-pressed="${writing}">${L.write}</button>
        </div>
        ${pane()}`;
    });
  }

  body.addEventListener('input', (e) => {
    const t = e.target as HTMLTextAreaElement;
    if (t.dataset.field === 'draft') draft = t.value;
    if (t.dataset.field === 'mine') mine = t.value;
  });

  onAct(root, (act, el) => {
    if (act === 'pick') { writing = false; sel = el.dataset.id!; run(); }
    if (act === 'write') { writing = true; clearInterval(timer); }
    if (act === 'cancel') writing = false;
    if (act === 'send-mine') {
      if (!mine.trim()) { body.querySelector<HTMLElement>('textarea')?.focus(); return; }
      const id = `m${msgs.length + 1}`;
      msgs.unshift({ id, from: L.you, channel: L.form, text: mine.trim().slice(0, 400) });
      mine = '';
      writing = false;
      sel = id;
      run();
    }
    if (act === 'approve') cur().done = L.sent(cur().channel, understand(cur(), L).result);
    if (act === 'human') cur().done = L.handed;
    render();
    if (act === 'write') body.querySelector<HTMLElement>('textarea')?.focus();
  });

  run();
  render();
}
