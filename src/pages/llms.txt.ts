import type { APIRoute } from 'astro';
import { site } from '../data/site';
import { content } from '../data/content';
import { services, hub } from '../data/services';

// /llms.txt: a plain summary of who NovaBYTE is and what it builds, in English with the French pages
// listed after, generated from the same data as the pages.
export const GET: APIRoute = () => {
  const u = (p: string) => `${site.url}${p}`;
  const en = content.en, fr = content.fr;
  const body = `# ${site.name}

> ${hub('en').answer}

${site.legalName} is a custom software company based in Mauritius that works with businesses worldwide, in English and French. It builds any software a business needs, from scratch and around how that business already works, and delivers everything white-labelled under the client's own brand. It does not sell a fixed set of products.

## Contact

- New projects: ${site.email.sales}
- Support for existing clients: ${site.email.support}
- Phone and WhatsApp: ${site.phone.e164} (${site.whatsapp})
- Based in: Mauritius. Serves: worldwide. Languages: English, French.

## What NovaBYTE builds

${services('en').map((s) => `- [${s.h1}](${u(`/services/${s.slug}/`)}): ${s.answer}`).join('\n')}

## How a project runs

${en.process.steps.map((s, i) => `${i + 1}. ${s.name}: ${s.text}`).join('\n')}

## Common questions

${en.faq.map((f) => `- ${f.q} ${f.a}`).join('\n')}

## Pages

- [Home](${u('/')}): what NovaBYTE builds, live demos and how it works
- [What we build](${u('/services/')}): apps, business systems, AI and automation, web
${services('en').map((s) => `- [${s.name}](${u(`/services/${s.slug}/`)}): ${s.description}`).join('\n')}
- [About](${u('/about/')}): the company and how it works
- [Contact](${u('/contact/')}): start a project
- [Privacy](${u('/privacy/')}): how enquiry data is handled

## En français

> ${hub('fr').answer}

- [Accueil](${u('/fr/')}): ${fr.description}
- [Nos services](${u('/fr/services/')}): ${hub('fr').description}
${services('fr').map((s) => `- [${s.name}](${u(`/fr/services/${s.slug}/`)}): ${s.description}`).join('\n')}
- [À propos](${u('/fr/about/')}): la société et sa façon de travailler
- [Contact](${u('/fr/contact/')}): démarrer un projet
- [Confidentialité](${u('/fr/privacy/')}): traitement des données des demandes

### Questions fréquentes

${fr.faq.map((f) => `- ${f.q} ${f.a}`).join('\n')}
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
