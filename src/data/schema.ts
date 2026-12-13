import { site } from './site';
import { content } from './content';
import { href, type Lang } from '../i18n';

const id = (frag: string) => `${site.url}/#${frag}`;
const abs = (lang: Lang, path: string) => `${site.url}${href(lang, path)}`;

export const organization = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': id('organization'),
  name: site.legalName,
  alternateName: site.name,
  url: site.url,
  logo: `${site.url}${site.logo}`,
  email: site.email.sales,
  telephone: site.phone.e164,
  address: { '@type': 'PostalAddress', addressCountry: site.countryCode },
  areaServed: 'Worldwide',
  knowsLanguage: ['en', 'fr'],
  contactPoint: [
    { '@type': 'ContactPoint', contactType: 'sales', email: site.email.sales, telephone: site.phone.e164, areaServed: 'Worldwide', availableLanguage: ['English', 'French'] },
    { '@type': 'ContactPoint', contactType: 'technical support', email: site.email.support, areaServed: 'Worldwide', availableLanguage: ['English', 'French'] },
  ],
};

export const website = (lang: Lang) => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': id(lang === 'fr' ? 'website-fr' : 'website'),
  url: abs(lang, '/'),
  name: site.name,
  inLanguage: lang,
  publisher: { '@id': id('organization') },
});

export const professionalService = (lang: Lang) => ({
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  '@id': id('service'),
  name: site.legalName,
  url: site.url,
  logo: `${site.url}${site.logo}`,
  description: lang === 'fr'
    ? 'Développement de logiciels sur mesure : applications web et mobiles, ERP et logiciels de gestion, agents IA et automatisation, intégrations, e-commerce et sites web, développés de zéro et en marque blanche. Basée à Maurice, pour des entreprises du monde entier.'
    : 'Custom software development: web and mobile apps, ERP and business systems, AI agents and automation, integrations, e-commerce and websites, built from scratch and white-labelled. Based in Mauritius, serving businesses worldwide.',
  email: site.email.sales,
  telephone: site.phone.e164,
  address: { '@type': 'PostalAddress', addressCountry: site.countryCode },
  areaServed: [{ '@type': 'Country', name: 'Mauritius' }, 'Worldwide'],
  parentOrganization: { '@id': id('organization') },
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: lang === 'fr' ? 'Ce que nous développons' : 'What we build',
    itemListElement: content[lang].categories.map((c) => ({
      '@type': 'Offer',
      itemOffered: {
        '@type': 'Service',
        '@id': `${abs(lang, `/services/${c.slug}/`)}#service`,
        name: c.name,
        description: c.line,
        provider: { '@id': id('organization') },
        areaServed: 'Worldwide',
      },
    })),
  },
});

export const serviceLd = (lang: Lang, s: { slug: string; name: string; h1: string; answer: string }) => ({
  '@context': 'https://schema.org',
  '@type': 'Service',
  '@id': `${abs(lang, `/services/${s.slug}/`)}#service`,
  name: s.h1,
  serviceType: s.name,
  description: s.answer,
  url: abs(lang, `/services/${s.slug}/`),
  inLanguage: lang,
  provider: { '@id': id('organization') },
  areaServed: [{ '@type': 'Country', name: 'Mauritius' }, 'Worldwide'],
});

export const faqPage = (lang: Lang, items: { q: string; a: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  inLanguage: lang,
  mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});

export const breadcrumbs = (lang: Lang, trail: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: trail.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, item: abs(lang, t.path) })),
});

export const webPage = (lang: Lang, p: { path: string; name: string; description: string; type?: string }) => ({
  '@context': 'https://schema.org',
  '@type': p.type ?? 'WebPage',
  '@id': `${abs(lang, p.path)}#webpage`,
  url: abs(lang, p.path),
  name: p.name,
  description: p.description,
  inLanguage: lang,
  isPartOf: { '@id': id(lang === 'fr' ? 'website-fr' : 'website') },
  about: { '@id': id('organization') },
});
