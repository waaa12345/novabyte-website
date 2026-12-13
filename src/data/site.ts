// One source for names, contacts and navigation.
export const site = {
  name: 'NovaBYTE',
  legalName: 'NovaBYTE Solutions Ltd',
  url: 'https://novabyte.mu',
  logo: '/brand/novabyte-logo.png', // the client's file, unchanged
  email: { sales: 'sales@novabyte.mu', support: 'support@novabyte.mu' },
  phone: { display: '+230 5511 2577', e164: '+23055112577' },
  whatsapp: 'https://wa.me/23055112577',
  countryCode: 'MU',
};

export const nav = [
  { label: 'What we build', href: '/services/' },
  { label: 'How we work', href: '/#process' },
  { label: 'About', href: '/about/' },
  { label: 'Contact', href: '/contact/' },
];

// Examples, grouped. Never a fixed product count: every group ends open.
export const categories = [
  {
    slug: 'apps', name: 'Apps',
    line: 'For your customers, drivers and staff, on iPhone, Android and the web.',
    items: ['iOS and Android apps', 'Web apps', 'Ordering and booking apps', 'Driver and field apps', 'Customer portals'],
  },
  {
    slug: 'business-systems', name: 'Business systems',
    line: 'The software your company runs on, shaped to the way it already works.',
    items: ['ERP', 'Stock and purchasing', 'Accounting and payroll', 'CRM and sales tools', 'Internal tools and dashboards'],
  },
  {
    slug: 'ai-automation', name: 'AI & automation',
    line: 'Assistants and agents that take repetitive work off your team.',
    items: ['AI assistants and agents', 'WhatsApp and email bots', 'Reading invoices and documents', 'Workflow automation', 'Integrations between your tools'],
  },
  {
    slug: 'web', name: 'Web',
    line: 'Sites and shops that connect to the systems behind them.',
    items: ['Company websites', 'E-commerce', 'Supplier and client portals', 'Quote and booking tools', 'Landing pages'],
  },
];

export const ticker = [
  'Ordering apps', 'Driver apps', 'ERP', 'AI assistants', 'Payroll', 'Client portals', 'Stock systems',
  'Booking apps', 'Dashboards', 'WhatsApp bots', 'Online shops', 'School apps', 'Delivery tracking',
  'Quote builders', 'Supplier portals', 'Internal tools', 'Integrations',
];

export const steps = [
  { name: 'Understand', text: 'We spend time with the people who will use the system and map how work moves today, before anything is designed.' },
  { name: 'Design', text: 'You see the screens and the flow of data first, and change what does not fit while change is still cheap.' },
  { name: 'Build', text: 'We build in short rounds. Every round ends with working software your team can try.' },
  { name: 'Launch and support', text: 'We move your records across, train your team and stay on after launch. Support reaches the people who built it.' },
];
