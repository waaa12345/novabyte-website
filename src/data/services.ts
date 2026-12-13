// Content for the services hub and the four service pages, in English and French. Each page opens with
// a short answer an AI engine can quote as it stands, then examples, then the questions clients ask.
// Nothing here invents a client, a price, a figure or a guarantee.
import type { Lang } from '../i18n';

export type Faq = { q: string; a: string };
export type Service = {
  slug: string;
  name: string;
  shape: number; // which particle shape the page shows: 0 phone, 1 browser, 2 dashboard, 3 chat
  more: string;
  examplesTitle: string;
  faqTitle: string;
  title: string;
  description: string;
  h1: string;
  answer: string;
  examplesIntro: string;
  examples: { name: string; text: string }[];
  faq: Faq[];
};

const servicesEn: Service[] = [
  {
    slug: 'apps',
    name: 'Apps',
    shape: 0,
    more: 'More on apps',
    examplesTitle: 'Apps we build',
    faqTitle: 'Questions about apps',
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
    more: 'More on business systems',
    examplesTitle: 'Systems we build',
    faqTitle: 'Questions about business systems',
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
    shape: 3,
    more: 'More on AI and automation',
    examplesTitle: 'Work AI can take off your team',
    faqTitle: 'Questions about AI and automation',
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
    more: 'More on websites',
    examplesTitle: 'Sites we build',
    faqTitle: 'Questions about websites',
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

const hubEn = {
  title: 'Custom software development company in Mauritius',
  description: 'NovaBYTE builds custom software for businesses worldwide: web and mobile apps, ERP, AI agents and automation, integrations, online shops and websites.',
  h1: 'Custom software development',
  answer: 'NovaBYTE is a Mauritius-based software company that builds custom software for businesses worldwide: web and mobile apps, ERP and business systems, AI agents and automation, integrations, online shops and websites. Everything is written from scratch around how your business works and delivered under your own brand.',
  faq: [
    { q: 'What kind of software does NovaBYTE build?', a: 'NovaBYTE builds any software a business needs: mobile and web apps, ERP and internal business systems, dashboards, AI agents and automation, integrations between existing tools, online shops and websites. Each project is written from scratch around how that business works.' },
    { q: 'How much does custom software cost?', a: 'The cost of custom software depends on what it has to do and how many systems it connects to. After a first conversation about how your business works, NovaBYTE sends a written scope and a quote, so the price is clear before work starts.' },
    { q: 'How long does a project take?', a: 'Project length depends on the size of the system. Smaller tools can be ready soon after the scope is agreed, while larger systems are delivered in stages, so your team uses the first parts while NovaBYTE builds the rest.' },
    { q: 'Do you work with companies outside Mauritius?', a: 'Yes. NovaBYTE is based in Mauritius and works with businesses worldwide. Projects run remotely, with working software to try at the end of every round.' },
    { q: 'What happens after launch?', a: 'NovaBYTE stays on after launch. Questions and change requests go to support@novabyte.mu and reach the team that built your system, so nothing has to be explained twice.' },
  ] as Faq[],
};

const servicesFr: Service[] = [
  {
    slug: 'apps',
    name: 'Applications',
    shape: 0,
    more: 'Découvrir les applications',
    examplesTitle: 'Les applications que nous développons',
    faqTitle: 'Questions sur les applications',
    title: 'Développement d’applications mobiles à Maurice',
    description: 'Applications iOS, Android et web sur mesure pour les entreprises à Maurice et à l’international : clients, livreurs, portails, sous votre marque.',
    h1: 'Applications mobiles et web, pensées pour votre entreprise',
    answer: 'NovaBYTE est une société mauricienne qui développe des applications iOS, Android et web sur mesure pour les entreprises du monde entier. Chaque application est conçue autour de la façon dont vos clients et vos équipes travaillent réellement, écrite de zéro et publiée sous votre propre marque.',
    examplesIntro: 'Des applications pour ceux qui sont sur le terrain autant que pour ceux qui sont au bureau.',
    examples: [
      { name: 'Applications clients', text: 'Commande, réservation, fidélité et compte client : l’application que vos clients gardent sur leur téléphone.' },
      { name: 'Applications livreurs et terrain', text: 'Tournées, livraisons, interventions et signatures pour les livreurs, techniciens et commerciaux en déplacement.' },
      { name: 'Applications web et portails', text: 'Des outils que vos clients, fournisseurs ou équipes ouvrent dans un navigateur, avec leur propre accès.' },
      { name: 'Applications reliées à vos systèmes', text: 'Commandes, stock, paiements et factures circulent entre l’application et les logiciels que vous utilisez déjà.' },
    ],
    faq: [
      { q: 'Développez-vous pour iPhone et pour Android ?', a: 'Oui. NovaBYTE développe des applications pour iPhone, Android et le web. Selon ce que l’application doit faire, nous recommandons une base de code commune aux deux téléphones, plus économique à maintenir, ou des applications natives distinctes quand il faut exploiter toute la puissance de chaque appareil.' },
      { q: 'L’application portera-t-elle notre marque ?', a: 'Oui. Toutes les applications NovaBYTE sont en marque blanche : elles portent le nom, le logo et les couleurs de votre entreprise et sont publiées à votre nom. Vos clients ne voient que votre marque.' },
      { q: 'L’application peut-elle fonctionner avec nos systèmes actuels ?', a: 'Oui. NovaBYTE relie ses applications aux logiciels déjà en place, comme la comptabilité, le stock, les réservations ou les paiements, pour que les commandes et les données circulent dans les deux sens sans ressaisie. Si le système derrière l’application n’existe pas, nous le développons en même temps.' },
      { q: 'Combien coûte une application sur mesure ?', a: 'Le prix dépend de ce que l’application doit faire : le nombre d’écrans, les systèmes à relier et les supports visés, téléphones, web ou les deux. Après un premier échange sur votre activité, NovaBYTE vous envoie un cahier des charges et un devis écrits.' },
      { q: 'Travaillez-vous pour des entreprises hors de Maurice ?', a: 'Oui. NovaBYTE est basée à Maurice et développe des applications pour des entreprises du monde entier. Les projets se déroulent à distance, avec une version de l’application à tester à la fin de chaque cycle.' },
    ],
  },
  {
    slug: 'business-systems',
    name: 'Logiciels de gestion',
    shape: 2,
    more: 'Découvrir les logiciels de gestion',
    examplesTitle: 'Les systèmes que nous développons',
    faqTitle: 'Questions sur les logiciels de gestion',
    title: 'ERP et logiciels de gestion sur mesure à Maurice',
    description: 'ERP et logiciels de gestion sur mesure : stock, achats, comptabilité, paie, CRM et tableaux de bord, adaptés à votre fonctionnement. Basés à Maurice.',
    h1: 'ERP et logiciels de gestion, à la mesure de votre entreprise',
    answer: 'NovaBYTE développe des ERP et des logiciels de gestion sur mesure pour les entreprises à Maurice et à l’étranger : stock, achats, ventes, comptabilité, paie et les rapports qui relient le tout. Chaque système est écrit de zéro autour de la façon dont votre entreprise fonctionne déjà, au lieu d’imposer un progiciel à votre équipe.',
    examplesIntro: 'Le logiciel sur lequel tourne votre entreprise, un module à la fois ou l’ensemble.',
    examples: [
      { name: 'ERP', text: 'Ventes, achats, stock et finances dans un même système, avec vos circuits de validation et vos rapports habituels.' },
      { name: 'Stock et achats', text: 'Un stock qui se met à jour avec les commandes et les livraisons, avec seuils de réapprovisionnement et bons de commande.' },
      { name: 'Comptabilité et paie', text: 'Grands livres, factures, relevés et bulletins de paie calculés selon vos propres règles.' },
      { name: 'CRM et outils commerciaux', text: 'Clients, devis et relances au même endroit, dans un outil que votre équipe commerciale utilise vraiment.' },
      { name: 'Gestion d’écoles et de crèches', text: 'Inscriptions, frais de scolarité, présences et messages aux parents.' },
      { name: 'Outils internes et tableaux de bord', text: 'Les petits outils et les rapports en direct qui remplacent le tableur auquel plus personne ne fait confiance.' },
    ],
    faq: [
      { q: 'Pourquoi un ERP sur mesure plutôt qu’un progiciel ?', a: 'Un ERP du marché demande à votre équipe de changer sa façon de travailler pour s’adapter au logiciel. Un ERP sur mesure de NovaBYTE suit le fonctionnement réel de votre entreprise : il ne contient que les modules utiles, vos circuits de validation et les rapports que vous lisez vraiment.' },
      { q: 'Pouvez-vous reprendre nos données depuis Excel ou un ancien système ?', a: 'Oui. La reprise des données existantes, depuis des tableurs ou un ancien logiciel, fait partie de chaque lancement NovaBYTE : votre équipe démarre avec ses clients, ses produits, ses niveaux de stock et son historique déjà en place.' },
      { q: 'Peut-on commencer par un module et en ajouter ensuite ?', a: 'Oui. Beaucoup de systèmes NovaBYTE commencent par la partie qui fait perdre le plus de temps, comme le stock ou la facturation, puis s’étendent module par module. Chaque nouveau module se connecte à ceux déjà en service.' },
      { q: 'La paie peut-elle suivre nos propres règles ?', a: 'Oui. La paie d’un système NovaBYTE calcule salaires, retenues et bulletins à partir des règles et des modèles de bulletin que votre entreprise utilise déjà, au lieu de les plier aux réglages d’un logiciel générique.' },
      { q: 'Le système portera-t-il notre marque ?', a: 'Oui. Chaque logiciel de gestion développé par NovaBYTE est en marque blanche, avec le nom, le logo et les couleurs de votre entreprise : vos équipes, clients et fournisseurs voient votre marque sur chaque écran, e-mail et document.' },
    ],
  },
  {
    slug: 'ai-automation',
    name: 'IA et automatisation',
    shape: 3,
    more: 'Découvrir l’IA et l’automatisation',
    examplesTitle: 'Ce que l’IA peut prendre en charge',
    faqTitle: 'Questions sur l’IA et l’automatisation',
    title: 'Agents IA et automatisation à Maurice',
    description: 'Assistants IA, agents et automatisations pour les entreprises : bots WhatsApp et e-mail, lecture de documents, intégrations. Développés à Maurice.',
    h1: 'Agents IA et automatisation pour votre entreprise',
    answer: 'NovaBYTE développe des assistants IA, des agents et des automatisations qui déchargent vos équipes des tâches répétitives : répondre aux clients sur WhatsApp, lire les factures et les documents, faire circuler les données entre vos outils. Chaque solution est conçue pour une entreprise et reliée à ses propres systèmes, depuis Maurice pour des clients du monde entier.',
    examplesIntro: 'Tout ce qui est saisi, copié ou vérifié à la main est en général le bon point de départ.',
    examples: [
      { name: 'Assistants et agents IA', text: 'Des assistants qui répondent à partir de vos propres documents et données, et des agents qui accomplissent des tâches dans vos systèmes.' },
      { name: 'Bots WhatsApp et e-mail', text: 'Commandes, réservations et questions courantes traitées sur les canaux que vos clients utilisent déjà.' },
      { name: 'Lecture de factures et de documents', text: 'Factures, formulaires et relevés lus et saisis dans votre système, prêts à être vérifiés par une personne.' },
      { name: 'Automatisation et intégrations', text: 'Des données qui circulent entre votre comptabilité, votre stock, votre CRM et votre messagerie sans ressaisie.' },
    ],
    faq: [
      { q: 'Que peut faire un assistant IA pour une petite entreprise ?', a: 'Un assistant IA peut répondre aux questions fréquentes des clients, prendre des commandes ou des rendez-vous, lire des documents et préparer des données pour validation. NovaBYTE commence par les tâches qui prennent le plus de temps à votre équipe chaque semaine et les automatise en premier.' },
      { q: 'Nos données restent-elles confidentielles ?', a: 'Avant tout développement, NovaBYTE convient avec vous de l’endroit où vos données sont stockées, des services d’IA autorisés à les traiter et de ce que l’assistant a le droit de voir. Les règles sont claires dès le départ.' },
      { q: 'L’assistant peut-il fonctionner sur WhatsApp ?', a: 'Oui. NovaBYTE développe des assistants et des bots de commande sur la plateforme professionnelle de WhatsApp. Ils sont reliés à vos systèmes : une commande passée dans une conversation arrive dans votre liste de commandes, votre stock et vos factures sans ressaisie.' },
      { q: 'Que se passe-t-il quand l’IA n’est pas sûre ?', a: 'Les assistants IA de NovaBYTE peuvent passer la main à une personne lorsqu’ils ont un doute, et ils gardent une trace de ce qu’ils ont fait : votre équipe peut vérifier chaque réponse et chaque action.' },
      { q: 'Pouvez-vous relier les outils que nous utilisons déjà ?', a: 'Oui. Relier les logiciels déjà en place, comme la comptabilité, le stock, le CRM et la messagerie, est souvent le gain le plus rapide. NovaBYTE les connecte pour que les données circulent seules au lieu d’être recopiées à la main.' },
    ],
  },
  {
    slug: 'web',
    name: 'Web',
    shape: 1,
    more: 'Découvrir nos sites web',
    examplesTitle: 'Les sites que nous développons',
    faqTitle: 'Questions sur les sites web',
    title: 'Création de sites web et boutiques en ligne à Maurice',
    description: 'Sites web, boutiques en ligne et portails clients pour les entreprises à Maurice et à l’international : rapides, bien référencés, reliés à vos systèmes.',
    h1: 'Sites web, boutiques en ligne et portails',
    answer: 'NovaBYTE conçoit et développe des sites web, des boutiques en ligne et des portails clients pour les entreprises à Maurice et dans le monde. Chaque site est construit de zéro, rapide et bien référencé, et peut se relier aux systèmes qui le font tourner : stock, réservations ou comptabilité.',
    examplesIntro: 'Des sites qui travaillent pour l’entreprise qui les porte.',
    examples: [
      { name: 'Sites d’entreprise', text: 'Des sites clairs et rapides qui expliquent ce que vous faites et qui facilitent la prise de contact.' },
      { name: 'E-commerce', text: 'Des boutiques en ligne dont le stock, les prix et les commandes restent synchronisés avec votre système.' },
      { name: 'Portails clients et fournisseurs', text: 'Des accès où vos clients consultent commandes et factures, ou vos fournisseurs confirment leurs livraisons.' },
      { name: 'Outils de devis et de réservation', text: 'Des formulaires qui calculent un prix ou un créneau et l’envoient directement à votre équipe.' },
    ],
    faq: [
      { q: 'Utilisez-vous des modèles ?', a: 'Non. Chaque site NovaBYTE est conçu et codé pour une entreprise, à partir de son contenu et de ses objectifs, et non adapté d’un modèle utilisé par beaucoup d’autres sites.' },
      { q: 'Pourrons-nous modifier le contenu nous-mêmes ?', a: 'Oui, là où vous en avez besoin. NovaBYTE ajoute un éditeur simple pour les pages, produits ou articles que votre équipe modifie souvent, et garde le reste du site figé pour préserver son design et sa vitesse.' },
      { q: 'Une boutique en ligne peut-elle se relier à notre stock ?', a: 'Oui. Une boutique développée par NovaBYTE peut lire les niveaux de stock et les prix dans votre propre système et y renvoyer les commandes : la boutique et l’entrepôt sont toujours d’accord.' },
      { q: 'Le site sera-t-il trouvé sur Google et par les IA ?', a: 'Chaque site NovaBYTE est construit avec du vrai texte HTML, un chargement rapide, des données structurées et un plan du site, pour que les moteurs comme Google et les assistants IA comme ChatGPT ou Perplexity puissent le lire et le citer.' },
      { q: 'Créez-vous des sites pour des entreprises hors de Maurice ?', a: 'Oui. NovaBYTE est basée à Maurice et crée des sites, des boutiques en ligne et des portails pour des entreprises du monde entier, en travaillant à distance.' },
    ],
  },
];

const hubFr: typeof hubEn = {
  title: 'Société de développement de logiciels sur mesure à Maurice',
  description: 'NovaBYTE développe des logiciels sur mesure pour les entreprises : applications web et mobiles, ERP, agents IA, intégrations, boutiques en ligne et sites.',
  h1: 'Développement de logiciels sur mesure',
  answer: 'NovaBYTE est une société mauricienne qui développe des logiciels sur mesure pour les entreprises du monde entier : applications web et mobiles, ERP et logiciels de gestion, agents IA et automatisation, intégrations, boutiques en ligne et sites web. Tout est écrit de zéro autour de votre fonctionnement et livré sous votre propre marque.',
  faq: [
    { q: 'Quels types de logiciels NovaBYTE développe-t-elle ?', a: 'NovaBYTE développe tous les logiciels dont une entreprise a besoin : applications mobiles et web, ERP et logiciels de gestion internes, tableaux de bord, agents IA et automatisation, intégrations entre outils existants, boutiques en ligne et sites web. Chaque projet est écrit de zéro autour du fonctionnement de l’entreprise.' },
    { q: 'Combien coûte un logiciel sur mesure ?', a: 'Le prix dépend de ce que le logiciel doit faire et du nombre de systèmes à relier. Après un premier échange sur votre fonctionnement, NovaBYTE vous envoie un cahier des charges et un devis écrits : le prix est clair avant le début des travaux.' },
    { q: 'Combien de temps dure un projet ?', a: 'Cela dépend de la taille du système. Un petit outil peut être prêt peu après la validation du cahier des charges ; un système plus important est livré par étapes, et votre équipe utilise les premiers modules pendant que NovaBYTE développe la suite.' },
    { q: 'Travaillez-vous avec des entreprises hors de Maurice ?', a: 'Oui. NovaBYTE est basée à Maurice et travaille avec des entreprises du monde entier. Les projets se déroulent à distance, avec un logiciel à tester à la fin de chaque cycle.' },
    { q: 'Que se passe-t-il après la mise en ligne ?', a: 'NovaBYTE reste à vos côtés après le lancement. Questions et demandes d’évolution s’adressent à support@novabyte.mu et arrivent à l’équipe qui a développé votre système : rien n’est à réexpliquer.' },
  ],
};

export const services = (lang: Lang) => (lang === 'fr' ? servicesFr : servicesEn);
export const hub = (lang: Lang) => (lang === 'fr' ? hubFr : hubEn);
