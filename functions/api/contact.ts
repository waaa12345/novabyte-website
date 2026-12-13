// Cloudflare Pages Function: POST /api/contact
// Checks the Turnstile token, validates the fields and emails the enquiry to sales@ through Resend.
// Environment variables (Cloudflare Pages > Settings > Variables and secrets):
//   RESEND_API_KEY        secret, from resend.com (the sending domain novabyte.mu must be verified there)
//   TURNSTILE_SECRET_KEY  secret, from Cloudflare Turnstile
//   CONTACT_TO            optional, defaults to sales@novabyte.mu
//   CONTACT_FROM          optional, defaults to "NovaBYTE website <website@novabyte.mu>"
// And for the build: PUBLIC_TURNSTILE_SITE_KEY (the Turnstile site key, shown in the page).

interface Env {
  RESEND_API_KEY?: string;
  TURNSTILE_SECRET_KEY?: string;
  CONTACT_TO?: string;
  CONTACT_FROM?: string;
}
interface Ctx { request: Request; env: Env }

const json = (body: object, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

const clean = (v: unknown, max: number) => String(v ?? '').replace(/\r/g, '').trim().slice(0, max);

export const onRequestPost = async ({ request, env }: Ctx): Promise<Response> => {
  let b: Record<string, unknown>;
  try {
    b = (await request.json()) as Record<string, unknown>;
  } catch {
    return json({ ok: false, error: 'bad-request' }, 400);
  }

  // A filled honeypot means a bot: answer as if it worked, send nothing.
  if (clean(b.website, 200)) return json({ ok: true });

  const d = {
    name: clean(b.name, 120),
    company: clean(b.company, 160),
    email: clean(b.email, 200),
    phone: clean(b.phone, 60),
    type: clean(b.type, 40),
    message: clean(b.message, 6000),
    lang: clean(b.lang, 5) === 'fr' ? 'fr' : 'en',
  };
  if (d.name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email) || d.message.length < 6) {
    return json({ ok: false, error: 'invalid' }, 422);
  }

  if (env.TURNSTILE_SECRET_KEY) {
    const form = new FormData();
    form.append('secret', env.TURNSTILE_SECRET_KEY);
    form.append('response', clean(b.token, 4096));
    const ip = request.headers.get('CF-Connecting-IP');
    if (ip) form.append('remoteip', ip);
    const v = (await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form })
      .then((r) => r.json())
      .catch(() => ({ success: false }))) as { success?: boolean };
    if (!v.success) return json({ ok: false, error: 'turnstile' }, 403);
  }

  if (!env.RESEND_API_KEY) return json({ ok: false, error: 'not-configured' }, 503);

  const types: Record<string, string> = { apps: 'An app', 'business-systems': 'A business system', 'ai-automation': 'AI or automation', web: 'A website or shop', 'not-sure': 'Not sure yet' };
  const text = [
    `Name: ${d.name}`,
    d.company && `Company: ${d.company}`,
    `Email: ${d.email}`,
    d.phone && `Phone: ${d.phone}`,
    `Looking for: ${types[d.type] ?? d.type}`,
    `Language: ${d.lang === 'fr' ? 'French' : 'English'}`,
    '',
    d.message,
  ].filter((l) => l !== '' && l !== undefined).join('\n').replace(/(Language: \w+)\n/, '$1\n\n');

  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.CONTACT_FROM || 'NovaBYTE website <website@novabyte.mu>',
      to: [env.CONTACT_TO || 'sales@novabyte.mu'],
      reply_to: d.email,
      subject: `New project: ${types[d.type] ?? d.type}${d.company ? ` / ${d.company}` : ''} (${d.name})`,
      text,
    }),
  }).catch(() => null);

  if (!r || !r.ok) return json({ ok: false, error: 'send-failed' }, 502);
  return json({ ok: true });
};

// Anything but POST gets a clear answer instead of a page.
export const onRequest = async (): Promise<Response> => json({ ok: false, error: 'method-not-allowed' }, 405);
