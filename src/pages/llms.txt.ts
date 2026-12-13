import type { APIRoute } from 'astro';
import { site, steps } from '../data/site';
import { services, hub } from '../data/services';

// /llms.txt: a plain summary of who NovaBYTE is and what it builds, generated from the same data as the pages.
export const GET: APIRoute = () => {
  const u = (p: string) => `${site.url}${p}`;
  const body = `# ${site.name}

> ${hub.answer}

${site.legalName} is a custom software company based in Mauritius that works with businesses worldwide. It builds any software a business needs, from scratch and around how that business already works, and delivers everything white-labelled under the client's own brand. It does not sell a fixed set of products.

## Contact

- New projects: ${site.email.sales}
- Support for existing clients: ${site.email.support}
- Phone and WhatsApp: ${site.phone.e164} (${site.whatsapp})
- Based in: Mauritius. Serves: worldwide.

## What NovaBYTE builds

${services.map((s) => `- [${s.h1}](${u(`/services/${s.slug}/`)}): ${s.answer}`).join('\n')}

## How a project runs

${steps.map((s, i) => `${i + 1}. ${s.name}: ${s.text}`).join('\n')}

## Common questions

${hub.faq.map((f) => `- ${f.q} ${f.a}`).join('\n')}

## Pages

- [Home](${u('/')}): what NovaBYTE builds and how it works
- [What we build](${u('/services/')}): apps, business systems, AI and automation, web
${services.map((s) => `- [${s.name}](${u(`/services/${s.slug}/`)}): ${s.description}`).join('\n')}
- [About](${u('/about/')}): the company and how it works
- [Contact](${u('/contact/')}): start a project
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
