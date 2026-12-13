import { site, categories } from './site';

const id = (frag: string) => `${site.url}/#${frag}`;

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
  contactPoint: [
    { '@type': 'ContactPoint', contactType: 'sales', email: site.email.sales, telephone: site.phone.e164, areaServed: 'Worldwide' },
    { '@type': 'ContactPoint', contactType: 'technical support', email: site.email.support, areaServed: 'Worldwide' },
  ],
};

export const website = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': id('website'),
  url: site.url,
  name: site.name,
  inLanguage: 'en',
  publisher: { '@id': id('organization') },
};

export const professionalService = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  '@id': id('service'),
  name: site.legalName,
  url: site.url,
  logo: `${site.url}${site.logo}`,
  description: 'Custom software development: web and mobile apps, ERP and business systems, AI agents and automation, integrations, e-commerce and websites, built from scratch and white-labelled. Based in Mauritius, serving businesses worldwide.',
  email: site.email.sales,
  telephone: site.phone.e164,
  address: { '@type': 'PostalAddress', addressCountry: site.countryCode },
  areaServed: [{ '@type': 'Country', name: 'Mauritius' }, 'Worldwide'],
  parentOrganization: { '@id': id('organization') },
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'What we build',
    itemListElement: categories.map((c) => ({
      '@type': 'Offer',
      itemOffered: {
        '@type': 'Service',
        '@id': `${site.url}/services/${c.slug}/#service`,
        name: c.name,
        description: c.line,
        provider: { '@id': id('organization') },
        areaServed: 'Worldwide',
      },
    })),
  },
};

export const serviceLd = (s: { slug: string; name: string; h1: string; answer: string }) => ({
  '@context': 'https://schema.org',
  '@type': 'Service',
  '@id': `${site.url}/services/${s.slug}/#service`,
  name: s.h1,
  serviceType: s.name,
  description: s.answer,
  url: `${site.url}/services/${s.slug}/`,
  provider: { '@id': id('organization') },
  areaServed: [{ '@type': 'Country', name: 'Mauritius' }, 'Worldwide'],
});

export const faqPage = (items: { q: string; a: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});

export const breadcrumbs = (trail: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: trail.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, item: new URL(t.path, site.url).href })),
});

export const webPage = (p: { path: string; name: string; description: string; type?: string }) => ({
  '@context': 'https://schema.org',
  '@type': p.type ?? 'WebPage',
  '@id': `${site.url}${p.path}#webpage`,
  url: `${site.url}${p.path}`,
  name: p.name,
  description: p.description,
  inLanguage: 'en',
  isPartOf: { '@id': id('website') },
  about: { '@id': id('organization') },
});
