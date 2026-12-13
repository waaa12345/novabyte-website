// The project form: checks each field, sends through /api/contact (a Cloudflare Pages Function that
// emails sales@), and never loses a lead: if sending fails, the same message is one tap away on
// WhatsApp or in an email draft. Turnstile loads only once the visitor starts filling the form.
type S = Record<string, string> & { types: Record<string, string>; to: string; wa: string };

const form = document.getElementById('project-form') as HTMLFormElement | null;
if (form) {
  const s = JSON.parse(document.getElementById('form-strings')!.textContent!) as S;
  const status = form.querySelector<HTMLElement>('.form__status')!;
  const done = document.querySelector<HTMLElement>('[data-done]')!;
  const sendBtn = form.querySelector<HTMLButtonElement>('[data-send]')!;
  const siteKey = form.dataset.sitekey;
  const lang = form.dataset.lang ?? 'en';
  let token = '';

  // Preselect the kind of project when the visitor came from a service page.
  const pre = new URLSearchParams(location.search).get('type');
  const preInput = pre ? form.querySelector<HTMLInputElement>(`input[name="type"][value="${CSS.escape(pre)}"]`) : null;
  if (preInput) preInput.checked = true;

  const fields = [
    { el: form.elements.namedItem('name') as HTMLInputElement, ok: (v: string) => v.trim().length > 1 },
    { el: form.elements.namedItem('email') as HTMLInputElement, ok: (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) },
    { el: form.elements.namedItem('message') as HTMLTextAreaElement, ok: (v: string) => v.trim().length > 5 },
  ];
  const check = (f: (typeof fields)[number]) => {
    const good = f.ok(f.el.value);
    document.getElementById(`${f.el.id}-err`)!.hidden = good;
    f.el.setAttribute('aria-invalid', String(!good));
    return good;
  };
  fields.forEach((f) => f.el.addEventListener('blur', () => { if (f.el.value) check(f); }));

  const data = () => {
    const d = new FormData(form);
    const get = (k: string) => String(d.get(k) ?? '').trim();
    return { name: get('name'), company: get('company'), email: get('email'), phone: get('phone'), type: get('type'), message: get('message'), website: get('website'), lang };
  };
  const text = (d: ReturnType<typeof data>) => {
    const opt = (label: string, v: string) => (v ? [`${label}: ${v}`] : []);
    return [
      s.waLead, '',
      `${s.lName}: ${d.name}`, ...opt(s.lCompany, d.company), ...opt(s.lEmail, d.email), ...opt(s.lPhone, d.phone),
      `${s.lType}: ${s.types[d.type] ?? d.type}`, '',
      d.message,
    ].join('\n');
  };
  const waUrl = (d: ReturnType<typeof data>) => `${s.wa}?text=${encodeURIComponent(text(d))}`;
  const mailUrl = (d: ReturnType<typeof data>) =>
    `mailto:${s.to}?subject=${encodeURIComponent(`${s.subject}: ${s.types[d.type] ?? d.type}${d.company ? ` / ${d.company}` : ''}`)}&body=${encodeURIComponent(text(d))}`;

  // WhatsApp is always available, with whatever the visitor has typed so far.
  form.querySelector<HTMLButtonElement>('[data-wa]')!.addEventListener('click', () => window.open(waUrl(data()), '_blank', 'noopener'));

  // ---- Turnstile, loaded on first interaction so it costs nothing on page load
  let tsLoading = false;
  const loadTurnstile = () => {
    if (!siteKey || tsLoading) return;
    tsLoading = true;
    const w = window as unknown as { onTurnstile?: () => void; turnstile?: { render: (el: HTMLElement, o: object) => void } };
    w.onTurnstile = () => {
      w.turnstile!.render(form.querySelector<HTMLElement>('[data-turnstile]')!, {
        sitekey: siteKey,
        theme: document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light',
        language: lang,
        callback: (t: string) => { token = t; },
        'expired-callback': () => { token = ''; },
      });
    };
    const sc = document.createElement('script');
    sc.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=onTurnstile';
    sc.async = true;
    document.head.append(sc);
  };
  form.addEventListener('focusin', loadTurnstile, { once: true });
  form.addEventListener('pointerdown', loadTurnstile, { once: true });

  const show = (title: string, body: string, actions: string) => {
    form.hidden = true;
    done.hidden = false;
    done.querySelector('.form-done__h')!.textContent = title;
    done.querySelector('.form-done__p')!.textContent = body;
    done.querySelector('.form__actions')!.innerHTML = actions;
    done.focus();
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const bad = fields.filter((f) => !check(f));
    if (bad.length) { bad[0].el.focus(); status.textContent = s.check; return; }
    if (siteKey && !token) { loadTurnstile(); status.textContent = s.robot; return; }
    const d = data();
    status.textContent = s.sending;
    sendBtn.disabled = true;
    let ok = false;
    try {
      const r = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...d, token }),
      });
      ok = r.ok && ((await r.json().catch(() => ({}))) as { ok?: boolean }).ok === true;
    } catch {
      ok = false;
    }
    sendBtn.disabled = false;
    status.textContent = '';
    const esc = (x: string) => x.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
    if (ok) {
      show(s.okTitle, `${s.okText} ${d.email}.`, `<button class="btn btn--ghost" type="button" data-again>${esc(s.okAgain)}</button>`);
      done.querySelector('[data-again]')!.addEventListener('click', () => { form.reset(); done.hidden = true; form.hidden = false; fields[0].el.focus(); });
    } else {
      show(
        s.errTitle,
        s.errText,
        `<a class="btn btn--primary" href="${esc(waUrl(d))}" target="_blank" rel="noopener">${esc(s.errWa)}</a><a class="btn btn--ghost" href="${esc(mailUrl(d))}">${esc(s.errMail)}</a>`,
      );
    }
  });
}
