// Demo: an AI inbox agent for a catering company. It reads each message, works out what the sender wants,
// pulls out the details, drafts the reply and the action in the business system, and waits for a person to approve.
// Scripted rules stand in for the language model so the demo runs offline.
import { esc, tick, onAct, still, keepFocus } from './util';

type Intent = 'order' | 'billing' | 'quote' | 'general';
type Msg = { id: string; from: string; channel: string; text: string; done?: string };
type Read = { intent: Intent; lang: 'English' | 'French'; facts: [string, string][]; reply: string; action: string; result: string };

const LABEL: Record<Intent, string> = { order: 'New order', billing: 'Billing problem', quote: 'Quote request', general: 'General question' };
const DAYS = 'monday|tuesday|wednesday|thursday|friday|saturday|sunday|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|tomorrow|today|demain|aujourd\'hui';

function understand(m: Msg): Read {
  const t = m.text;
  const s = t.toLowerCase();
  const lang = /\b(bonjour|merci|je|vous|pouvez|nous|facture|commande|svp|est-ce)\b/.test(s) ? 'French' : 'English';
  const fr = lang === 'French';
  const intent: Intent = /(invoice|facture|refund|rembours|wrong|overcharged|charged twice|erreur|incorrect)/.test(s)
    ? 'billing'
    : /(price|cost|quote|devis|how much|combien|budget|tarif)/.test(s)
      ? 'quote'
      : /(order|commande|deliver|livr|need|want|voudrais|would like|\d+\s*(lunch|boxes|meals|portions|repas|plateaux))/.test(s)
        ? 'order'
        : 'general';
  const qty = s.match(/\b(\d{1,4})\b(?!\s*[:h]\d)/)?.[1];
  const day = s.match(new RegExp(`\\b(${DAYS})\\b`))?.[1];
  const time = t.match(/\b(\d{1,2})[:h](\d{2})\b/);
  const inv = t.match(/\bINV-?\s?(\d{3,6})\b/i)?.[1];
  const place = t.match(/\b(?:in|at|to|à)\s+([A-Z][\wéè'-]+(?:\s[A-Z][\wéè'-]+)?)/)?.[1];
  const name = m.from.startsWith('You') ? '' : m.from.split(' ')[0];
  const when = [day && day[0].toUpperCase() + day.slice(1), time && `${time[1]}:${time[2]}`].filter(Boolean).join(' ');
  const facts: [string, string][] = [];
  let reply = '';
  let action = '';
  let result = '';

  if (intent === 'order') {
    if (qty) facts.push([fr ? 'Quantité' : 'Quantity', qty]);
    if (/vegetarian|végétarien|veggie/.test(s)) facts.push(['Diet', 'Vegetarian']);
    if (place) facts.push(['Deliver to', place]);
    if (when) facts.push(['When', when]);
    reply = fr
      ? `Bonjour${name ? ` ${name}` : ''}, merci pour votre commande${qty ? ` de ${qty} repas` : ''}${when ? ` pour ${when}` : ''}. C'est noté, nous vous envoyons la confirmation et la facture dans l'heure.`
      : `Hi${name ? ` ${name}` : ''}, thanks for the order${qty ? ` of ${qty} lunch boxes` : ''}${when ? ` for ${when}` : ''}${place ? `, delivered to ${place}` : ''}. It's booked in, and you'll have the confirmation and invoice within the hour.`;
    action = 'Create the order and send the reply';
    result = `Order ORD-2291 created${when ? ` for ${when}` : ''}${qty ? `, ${qty} portions` : ''}. Kitchen schedule updated.`;
  } else if (intent === 'billing') {
    if (inv) facts.push(['Invoice', `INV-${inv}`]);
    const nums = [...s.matchAll(/\b(\d{1,3})\s*(cartons?|boxes|items|plateaux)/g)].map((x) => x[1]);
    if (nums.length >= 2) facts.push([fr ? 'Problème' : 'Issue', fr ? `${nums[0]} facturés, ${nums[1]} reçus` : `${nums[0]} billed, ${nums[1]} received`]);
    facts.push(['Checked', fr ? 'Bon de livraison : 2 cartons livrés' : 'Delivery note shows 2 cartons']);
    reply = fr
      ? `Bonjour${name ? ` ${name}` : ''}, vous avez raison : le bon de livraison indique 2 cartons. Nous avons émis un avoir et vous envoyons la facture corrigée${inv ? ` INV-${inv}` : ''} aujourd'hui. Toutes nos excuses.`
      : `Hi${name ? ` ${name}` : ''}, you're right: the delivery note shows 2 cartons. We've issued a credit note and will send the corrected invoice${inv ? ` INV-${inv}` : ''} today. Sorry for the trouble.`;
    action = fr ? 'Émettre l’avoir et répondre' : 'Issue the credit note and send the reply';
    result = `Credit note CN-0088 issued against ${inv ? `INV-${inv}` : 'the invoice'}. Accounts updated.`;
  } else if (intent === 'quote') {
    if (qty) facts.push(['Guests', qty]);
    if (when) facts.push(['When', when]);
    facts.push(['Sent to', 'Sales, with 3 free call slots']);
    reply = fr
      ? `Bonjour${name ? ` ${name}` : ''}, merci de votre demande. Pour un devis précis, un appel de 15 minutes suffit. Je peux vous proposer mardi 10:00, mardi 15:30 ou mercredi 11:00.`
      : `Hi${name ? ` ${name}` : ''}, thanks for asking. A 15-minute call is the quickest way to an exact quote. I can offer Tuesday 10:00, Tuesday 15:30 or Wednesday 11:00.`;
    action = 'Send the reply with call times';
    result = 'Lead added for the sales team. Call times held for 24 hours.';
  } else {
    facts.push(['Handled by', 'A person on your team']);
    reply = fr
      ? `Bonjour${name ? ` ${name}` : ''}, merci pour votre message. Un membre de l'équipe vous répond aujourd'hui.`
      : `Hi${name ? ` ${name}` : ''}, thanks for your message. Someone from the team will reply today.`;
    action = 'Send the holding reply and assign it';
    result = 'Assigned to the front desk, due today.';
  }
  return { intent, lang, facts, reply, action, result };
}

export function inbox(root: HTMLElement) {
  const msgs: Msg[] = [
    { id: 'm1', from: 'Priya Ramsamy', channel: 'WhatsApp', text: 'Hi! Can we get 40 lunch boxes delivered to our office in Ebène on Friday at 12:30? Vegetarian if possible.' },
    { id: 'm2', from: 'Jean-Marc Lebon', channel: 'Email', text: 'Bonjour, la facture INV-0412 indique 3 cartons mais nous avons reçu 2 cartons. Pouvez-vous corriger svp ?' },
    { id: 'm3', from: 'Sarah Chen', channel: 'Website form', text: 'How much would you charge to cater a dinner for 120 guests on Saturday at 19:00?' },
  ];
  let sel = 'm1';
  let phase = 0; // 0..4 steps of the pipeline shown
  let draft = '';
  let timer = 0;
  let writing = false;
  let mine = '';
  const STEPS = ['Read the message', 'Worked out the request', 'Checked your records', 'Drafted a reply'];

  root.innerHTML = '<div class="win"><div class="win__bar"><span class="win__dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="win__url">inbox.yourcompany.mu</span></div><div class="win__body a-app" data-body></div></div>';
  const body = root.querySelector<HTMLElement>('[data-body]')!;
  const cur = () => msgs.find((m) => m.id === sel)!;

  function run() {
    clearInterval(timer);
    draft = understand(cur()).reply;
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
        <p class="a-label">Write a message as a customer would, in English or French. Try an order, a complaint about an invoice or a price question.</p>
        <label class="a-field"><span class="sr-only">Your message</span><textarea rows="5" data-field="mine" data-focus="mine" placeholder="Hello, could you deliver 25 lunch boxes to Port Louis on Monday at 12:00?">${esc(mine)}</textarea></label>
        <div class="a-acts"><button class="s-btn" data-act="send-mine" data-focus="send-mine">Run the agent</button><button class="s-link" data-act="cancel" data-focus="cancel">Cancel</button></div>
      </div>`;
    }
    const m = cur();
    const r = understand(m);
    const ready = phase >= 4;
    return `<div class="a-pane" data-lenis-prevent>
      <div class="a-msg"><p class="a-from"><b>${esc(m.from)}</b><span>${esc(m.channel)}</span></p><p>${esc(m.text)}</p></div>
      <ol class="a-steps" aria-label="What the agent did">${STEPS.map((s, i) => `<li class="${i < phase ? 'is-done' : i === phase ? 'is-on' : ''}"><i>${i < phase ? tick : ''}</i>${s}</li>`).join('')}</ol>
      ${
        ready
          ? `<div class="a-read">
              <p class="a-tags"><span class="a-tag a-tag--${r.intent}">${LABEL[r.intent]}</span><span class="a-tag">${r.lang}</span></p>
              ${r.facts.length ? `<dl class="a-facts">${r.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
              ${
                m.done
                  ? `<p class="a-done">${tick}<span>${esc(m.done)}</span></p>`
                  : `<label class="a-field"><span>Draft reply, edit before sending</span><textarea rows="3" data-field="draft" data-focus="draft">${esc(draft)}</textarea></label>
                     <div class="a-acts"><button class="s-btn" data-act="approve" data-focus="approve">${esc(r.action)}</button><button class="s-link" data-act="human" data-focus="human">Hand to a person</button></div>`
              }
            </div>`
          : '<p class="a-wait" aria-live="polite">Working on it…</p>'
      }
    </div>`;
  }

  function render() {
    keepFocus(root, () => {
      body.innerHTML = `
        <div class="a-list">
          <p class="a-label">Inbox</p>
          <ul>${msgs
            .map(
              (m) => `<li><button data-act="pick" data-id="${m.id}" data-focus="pick-${m.id}" aria-pressed="${!writing && m.id === sel}">
                <b>${esc(m.from)}</b><span>${m.done ? `${tick}Done` : esc(m.channel)}</span><small>${esc(m.text)}</small></button></li>`,
            )
            .join('')}</ul>
          <button class="a-write" data-act="write" data-focus="write" aria-pressed="${writing}">Write your own message</button>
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
      msgs.unshift({ id, from: 'You (demo)', channel: 'Website form', text: mine.trim().slice(0, 400) });
      mine = '';
      writing = false;
      sel = id;
      run();
    }
    if (act === 'approve') cur().done = `Reply sent on ${cur().channel}. ${understand(cur()).result}`;
    if (act === 'human') cur().done = 'Passed to a person on your team, with the draft attached. Nothing was sent.';
    render();
    if (act === 'write') body.querySelector<HTMLElement>('textarea')?.focus();
  });

  run();
  render();
}
