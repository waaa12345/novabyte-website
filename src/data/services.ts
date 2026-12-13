// Content for the services hub and the four service pages. Each page opens with a short answer an AI
// engine can quote as it stands, then examples, then the questions clients actually ask.
// Nothing here invents a client, a price, a figure or a guarantee.

export type Faq = { q: string; a: string };
export type Service = {
  slug: string;
  name: string;
  shape: number; // which particle shape the page shows: 0 phone, 1 browser, 2 dashboard, 3 servers, 4 chat
  title: string;
  description: string;
  h1: string;
  answer: string;
  examplesIntro: string;
  examples: { name: string; text: string }[];
  faq: Faq[];
};

export const services: Service[] = [
  {
    slug: 'apps',
    name: 'Apps',
    shape: 0,
    title: 'Mobile app development in Mauritius',
    description: 'Custom iOS, Android and web apps for businesses in Mauritius and worldwide: customer apps, driver apps and portals, built under your brand.',
    h1: 'Mobile and web apps, built for your business',
    answer: 'NovaBYTE is a Mauritius-based software company that builds custom iOS, Android and web apps for businesses worldwide. Each app is designed around how your customers and staff actually work, written from scratch and published under your own brand.',
    examplesIntro: 'Apps for the people outside the office as much as the people in it.',
    examples: [
      { name: 'Customer apps', text: 'Ordering, booking, loyalty and account apps that your customers keep on their phone.' },
      { name: 'Driver and field apps', text: 'Routes, deliveries, jobs and signatures for drivers, technicians and sales reps on the move.' },
      { name: 'Web apps and portals', text: 'Tools your clients, suppliers or staff open in a browser, with their own login.' },
      { name: 'Apps connected to your systems', text: 'Orders, stock, payments and invoices flow between the app and the software you already run.' },
    ],
    faq: [
      { q: 'Do you build apps for both iPhone and Android?', a: 'Yes. NovaBYTE builds apps for iPhone, Android and the web. Depending on what the app has to do, we recommend one shared codebase for both phones, which keeps cost and upkeep lower, or separate native apps when the app needs the full power of each device.' },
      { q: 'Will the app carry our brand?', a: 'Yes. Every app NovaBYTE builds is white-labelled: it carries your company’s name, logo and colours and is published under your name, so your customers only ever see your brand.' },
      { q: 'Can the app work with the systems we already use?', a: 'Yes. NovaBYTE connects apps to the software a business already runs, such as accounting, stock, booking or payment systems, so orders and data flow both ways without retyping. If the system behind the app is missing, we build it alongside the app.' },
      { q: 'How much does a custom app cost?', a: 'The cost of a custom app depends on what it needs to do: how many screens, which systems it connects to, and whether it runs on phones, the web or both. After a first conversation about how your business works, NovaBYTE sends a written scope and a quote.' },
      { q: 'Do you build apps for companies outside Mauritius?', a: 'Yes. NovaBYTE is based in Mauritius and builds apps for businesses worldwide. Projects run remotely, with a working version of the app to try at the end of every round.' },
    ],
  },
  {
    slug: 'business-systems',
    name: 'Business systems',
    shape: 2,
    title: 'Custom ERP and business systems in Mauritius',
    description: 'Custom ERP and business systems: stock, purchasing, accounting, payroll, CRM and dashboards, built around how your company works. Mauritius-based.',
    h1: 'ERP and business systems, shaped to your company',
    answer: 'NovaBYTE builds custom ERP and business systems for companies in Mauritius and abroad: stock, purchasing, sales, accounting, payroll and the reports that tie them together. Each system is written from scratch around the way your company already works, instead of forcing your team into an off-the-shelf package.',
    examplesIntro: 'The software your company runs on, one module or the whole set.',
    examples: [
      { name: 'ERP', text: 'Sales, purchasing, stock and finance in one system, with the approvals and reports you use today.' },
      { name: 'Stock and purchasing', text: 'Stock that updates itself from orders and deliveries, with reorder points and supplier orders.' },
      { name: 'Accounting and payroll', text: 'Ledgers, invoices, statements and payslips worked out from your own pay rules.' },
      { name: 'CRM and sales tools', text: 'Customers, quotes and follow-ups in one place your sales team actually uses.' },
      { name: 'School and kindergarten management', text: 'Enrolment, fees, attendance and messages to parents.' },
      { name: 'Internal tools and dashboards', text: 'The small tools and live reports that replace a spreadsheet nobody trusts.' },
    ],
    faq: [
      { q: 'Why build a custom ERP instead of buying one?', a: 'A packaged ERP asks your team to change how it works to fit the software. A custom ERP from NovaBYTE follows the way your company already runs, so it contains only the modules you use, the approvals you already have and the reports you actually read.' },
      { q: 'Can you move our data from spreadsheets or an old system?', a: 'Yes. Moving existing records across, from spreadsheets or an older system, is part of every NovaBYTE launch, so your team starts with its own customers, products, stock levels and history already in place.' },
      { q: 'Can we start with one part and add more later?', a: 'Yes. Many NovaBYTE systems start with the part that costs the business the most time, such as stock control or invoicing, and grow module by module. Each new module connects to the ones already running.' },
      { q: 'Can payroll follow our own pay rules?', a: 'Yes. Payroll in a NovaBYTE system works out salaries, deductions and payslips from the rules and payslip formats your company already uses, instead of forcing them into the settings of a generic package.' },
      { q: 'Will the system carry our brand?', a: 'Yes. Every business system NovaBYTE builds is white-labelled with your company’s name, logo and colours, so staff, customers and suppliers see your brand on every screen, email and document.' },
    ],
  },
  {
    slug: 'ai-automation',
    name: 'AI & automation',
    shape: 4,
    title: 'AI agents and automation in Mauritius',
    description: 'AI assistants, agents and automation for businesses: WhatsApp and email bots, document reading and integrations. Built in Mauritius for clients worldwide.',
    h1: 'AI agents and automation for your business',
    answer: 'NovaBYTE builds AI assistants, agents and automations that take repetitive work off your team: answering customers on WhatsApp, reading invoices and documents, and moving data between the tools you already use. Everything is built for one business and connected to its own systems, from Mauritius for clients worldwide.',
    examplesIntro: 'Work that is typed, copied or checked by hand is usually the place to start.',
    examples: [
      { name: 'AI assistants and agents', text: 'Assistants that answer questions from your own documents and data, and agents that complete tasks in your systems.' },
      { name: 'WhatsApp and email bots', text: 'Orders, bookings and common questions handled in the channels your customers already use.' },
      { name: 'Reading invoices and documents', text: 'Invoices, forms and statements read and entered into your system, ready for a person to check.' },
      { name: 'Workflow automation and integrations', text: 'Data that moves between your accounting, stock, CRM and messaging tools without retyping.' },
    ],
    faq: [
      { q: 'What can an AI assistant do for a small business?', a: 'An AI assistant can answer common customer questions, take orders or bookings, read documents and prepare data for a person to approve. NovaBYTE starts from the tasks that take your team the most time each week and automates those first.' },
      { q: 'Does our data stay private?', a: 'Before anything is built, NovaBYTE agrees with you where your data is stored, which AI services may process it and what the assistant is allowed to see, so the rules for your data are clear from the start.' },
      { q: 'Can the assistant work on WhatsApp?', a: 'Yes. NovaBYTE builds assistants and order bots on WhatsApp’s business platform. They connect to your own systems, so an order placed in a chat can reach your order list, stock and invoices without anyone retyping it.' },
      { q: 'What happens when the AI is unsure?', a: 'AI assistants built by NovaBYTE can be set up to hand the conversation to a person when they are unsure, and they keep a record of what they did, so your team can check every answer and action.' },
      { q: 'Can you connect the tools we already use?', a: 'Yes. Integrations between the software a business already runs, such as accounting, stock, CRM and messaging tools, are often the quickest win. NovaBYTE connects them so data moves on its own instead of being copied by hand.' },
    ],
  },
  {
    slug: 'web',
    name: 'Web',
    shape: 1,
    title: 'Web development and online shops in Mauritius',
    description: 'Websites, online shops and client portals for businesses in Mauritius and worldwide: fast, search-friendly and connected to your systems.',
    h1: 'Websites, online shops and portals',
    answer: 'NovaBYTE designs and builds websites, online shops and client portals for businesses in Mauritius and worldwide. Each site is built from scratch, fast and search-friendly, and can connect to the systems behind it, such as stock, bookings or accounting.',
    examplesIntro: 'Sites that do a job for the business behind them.',
    examples: [
      { name: 'Company websites', text: 'Clear, fast sites that explain what you do and make it easy to get in touch.' },
      { name: 'E-commerce', text: 'Online shops with stock, prices and orders that stay in step with your own system.' },
      { name: 'Client and supplier portals', text: 'Logins where clients see orders and invoices, or suppliers confirm deliveries.' },
      { name: 'Quote and booking tools', text: 'Forms that work out a price or a booking slot and send it straight to your team.' },
    ],
    faq: [
      { q: 'Do you use templates?', a: 'No. Every website NovaBYTE builds is designed and coded for one business, from its own content and goals, rather than adapted from a template that many other sites also use.' },
      { q: 'Can we update the content ourselves?', a: 'Yes, where you need to. NovaBYTE adds a simple editor for the pages, products or posts your team changes often, and keeps the rest of the site fixed so its design and speed stay intact.' },
      { q: 'Can an online shop connect to our stock system?', a: 'Yes. An online shop built by NovaBYTE can read stock levels and prices from your own system and send orders back to it, so the shop and the stock room always agree.' },
      { q: 'Will the website be found on Google and in AI search?', a: 'Every NovaBYTE website is built with real HTML text, fast loading, structured data and a sitemap, so search engines such as Google and AI assistants such as ChatGPT and Perplexity can read it and cite it.' },
      { q: 'Do you build websites for companies outside Mauritius?', a: 'Yes. NovaBYTE is based in Mauritius and builds websites, online shops and client portals for businesses worldwide, working with clients remotely.' },
    ],
  },
];

export const hub = {
  title: 'Custom software development company in Mauritius',
  description: 'NovaBYTE builds custom software for businesses worldwide: web and mobile apps, ERP, AI agents and automation, integrations, online shops and websites.',
  h1: 'Custom software development',
  answer: 'NovaBYTE is a Mauritius-based software company that builds custom software for businesses worldwide: web and mobile apps, ERP and business systems, AI agents and automation, integrations, online shops and websites. Everything is written from scratch around how your business works and delivered under your own brand.',
  faq: [
    { q: 'What kind of software does NovaBYTE build?', a: 'NovaBYTE builds any software a business needs: mobile and web apps, ERP and internal business systems, dashboards, AI agents and automation, integrations between existing tools, online shops and websites. Each project is written from scratch around how that business works.' },
    { q: 'How much does custom software cost?', a: 'The cost of custom software depends on what it has to do and how many systems it connects to. After a first conversation about how your business works, NovaBYTE sends a written scope and a quote, so the price is clear before work starts.' },
    { q: 'How long does a project take?', a: 'Project length depends on the size of the system. Smaller tools can be ready soon after the scope is agreed, while larger systems are delivered in stages, so your team uses the first parts while NovaBYTE builds the rest.' },
    { q: 'Do you work with companies outside Mauritius?', a: 'Yes. NovaBYTE is based in Mauritius and works with businesses worldwide. Projects run remotely, with working software to try at the end of every round.' },
    { q: 'What happens after launch?', a: 'NovaBYTE stays on after launch. Questions and change requests go to support@novabyte.mu and reach the people who built your system, so nothing has to be explained twice.' },
  ] as Faq[],
};
