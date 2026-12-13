// Home-page copy in English and French. The French is written for Mauritian and francophone
// businesses, not translated line by line. Nothing here names a person, a client or a figure.
import type { Lang } from '../i18n';

export type Category = { slug: string; name: string; line: string; examples: string; more: string };
export type Step = { name: string; text: string };
export type Faq = { q: string; a: string };
export type Demo = { id: string; kind: string; name: string; slug: string; more: string; title: string; text: string; try: string[]; real: string };

const en = {
  title: 'NovaBYTE: custom software development in Mauritius',
  description: 'NovaBYTE builds custom software from scratch: web and mobile apps, ERP, dashboards, AI agents and integrations. Mauritius-based, serving clients worldwide.',
  hero: {
    h1: 'Whatever your business needs, we build it.',
    your: 'Your',
    // one open list per shape (phone, browser, dashboard, chat): each lap of the loop shows the next word
    groups: [
      ['ordering app', 'driver app', 'booking app', 'iOS app', 'Android app', 'loyalty app'],
      ['website', 'online shop', 'client portal', 'supplier portal', 'quote builder'],
      ['sales dashboard', 'ERP', 'stock system', 'payroll', 'internal tool', 'delivery tracker'],
      ['AI assistant', 'WhatsApp bot', 'support agent', 'invoice reader'],
    ],
    srList: 'Web apps, iOS and Android apps, ERP, dashboards, AI agents, integrations and websites, each built to order.',
    lead: 'Custom software, written from scratch around how your company works and delivered under your own brand.',
    meta: 'Based in Mauritius. Building for clients worldwide.',
  },
  build: {
    h2: 'What we build',
    lead: 'Four starting points. Most projects touch two or three, and none of these lists is complete.',
  },
  categories: [
    { slug: 'apps', name: 'Apps', line: 'For your customers, drivers and staff, on iPhone, Android and the web.', examples: 'Ordering, booking and driver apps, customer portals', more: 'More on apps' },
    { slug: 'business-systems', name: 'Business systems', line: 'The software your company runs on, shaped to the way it already works.', examples: 'ERP, stock and purchasing, accounting and payroll, CRM', more: 'More on business systems' },
    { slug: 'ai-automation', name: 'AI & automation', line: 'Assistants and agents that take repetitive work off your team.', examples: 'AI agents, WhatsApp bots, reading invoices, integrations', more: 'More on AI and automation' },
    { slug: 'web', name: 'Web', line: 'Sites and shops that connect to the systems behind them.', examples: 'Company sites, online shops, portals, quote tools', more: 'More on websites' },
  ] as Category[],
  demos: {
    h2: 'Try what we build',
    lead: 'Four working demos, built the way we build for clients and running on sample data.',
    label: 'Demos',
    noscript: 'This demo runs in the browser. Turn on JavaScript to try it.',
    items: [
      { id: 'order', kind: 'Apps', name: 'Ordering app', slug: 'apps', more: 'More on apps', title: 'An ordering app for a café', text: 'Customers choose from the menu, pick a pickup time and follow their order until it is ready.', try: ['Add a few items and open the order', 'Change the pickup time', 'Place it and watch the status change'], real: 'A real build adds online payment, loyalty points, a kitchen screen and your brand in the App Store and Google Play.' },
      { id: 'stock', kind: 'Business systems', name: 'Stock and invoicing', slug: 'business-systems', more: 'More on business systems', title: 'Stock and invoicing for a distributor', text: 'Issuing an invoice takes the goods out of stock, adds 15% VAT and updates the month’s sales.', try: ['Create an invoice and issue it', 'Order more than is in stock', 'Reorder an item that runs low'], real: 'A real build adds purchasing, payments, customer accounts, reports for your accountant and permissions for each person.' },
      { id: 'inbox', kind: 'AI & automation', name: 'AI inbox agent', slug: 'ai-automation', more: 'More on AI and automation', title: 'An AI agent that answers your inbox', text: 'It reads messages in English or French, works out what each sender wants and drafts the reply and the action. A person approves before anything is sent.', try: ['Open each message', 'Edit a draft, then approve it', 'Write your own message'], real: 'This demo follows a script so it runs offline. A real agent runs on a language model connected to your own systems.' },
      { id: 'booking', kind: 'Web', name: 'Booking website', slug: 'web', more: 'More on websites', title: 'Online booking for a clinic', text: 'Patients choose a service, a day and a free time. The booking lands in the staff calendar the moment it is confirmed.', try: ['Book an appointment', 'Leave a field empty to see the checks', 'Find the booking in the staff calendar'], real: 'A real build adds text and email reminders, deposits, several practitioners and a link to patient records.' },
    ] as Demo[],
  },
  process: {
    h2: 'How we work',
    lead: 'The same four steps, whatever we build.',
    steps: [
      { name: 'Understand', text: 'We map how work moves today with the people who will use the system.' },
      { name: 'Design', text: 'You see the screens and the flow first, while change is still cheap.' },
      { name: 'Build', text: 'Short rounds, each ending with working software your team can try.' },
      { name: 'Launch and support', text: 'We move your data across, train your team and stay on after launch.' },
    ] as Step[],
  },
  faq: [
    { q: 'What kind of software does NovaBYTE build?', a: 'NovaBYTE builds any software a business needs: mobile and web apps, ERP and internal business systems, dashboards, AI agents and automation, integrations between existing tools, online shops and websites. Each project is written from scratch around how that business works.' },
    { q: 'How much does custom software cost?', a: 'The cost depends on what the software has to do and how many systems it connects to. After a first conversation about how your business works, NovaBYTE sends a written scope and a quote, so the price is clear before work starts.' },
    { q: 'How long does a project take?', a: 'It depends on the size of the system. Smaller tools can be ready soon after the scope is agreed, while larger systems are delivered in stages, so your team uses the first parts while NovaBYTE builds the rest.' },
    { q: 'Do you work with companies outside Mauritius?', a: 'Yes. NovaBYTE is based in Mauritius and works with businesses worldwide. Projects run remotely, with working software to try at the end of every round.' },
    { q: 'Will the software carry our brand?', a: 'Yes. Everything NovaBYTE builds is white-labelled: it carries your company’s name, logo and colours, so your customers and staff only ever see your brand.' },
    { q: 'What happens after launch?', a: 'NovaBYTE stays on after launch. Questions and change requests go to support@novabyte.mu and reach the team that built your system, so nothing has to be explained twice.' },
  ] as Faq[],
};

const fr: typeof en = {
  title: 'NovaBYTE : développement de logiciels sur mesure à Maurice',
  description: 'NovaBYTE développe vos logiciels sur mesure : applications web et mobiles, ERP, tableaux de bord, agents IA et intégrations. Basée à Maurice, pour le monde entier.',
  hero: {
    h1: 'Tout ce dont votre entreprise a besoin, nous le développons.',
    your: 'Votre',
    groups: [
      ['application de commande', 'application de livraison', 'application de réservation', 'application iOS', 'application Android'],
      ['site web', 'boutique en ligne', 'portail client', 'portail fournisseur', 'outil de devis'],
      ['tableau de bord', 'ERP', 'gestion de stock', 'logiciel de paie', 'outil interne', 'suivi de livraison'],
      ['assistant IA', 'bot WhatsApp', 'agent de support', 'lecteur de factures'],
    ],
    srList: 'Applications web, iOS et Android, ERP, tableaux de bord, agents IA, intégrations et sites web, chacun développé sur mesure.',
    lead: 'Des logiciels sur mesure, développés de zéro autour de votre façon de travailler et livrés sous votre propre marque.',
    meta: 'Basés à Maurice. Au service d’entreprises du monde entier.',
  },
  build: {
    h2: 'Ce que nous développons',
    lead: 'Quatre points de départ. La plupart des projets en combinent deux ou trois, et aucune de ces listes n’est exhaustive.',
  },
  categories: [
    { slug: 'apps', name: 'Applications', line: 'Pour vos clients, vos livreurs et vos équipes, sur iPhone, Android et le web.', examples: 'Commande, réservation, livraison, portails clients', more: 'Découvrir les applications' },
    { slug: 'business-systems', name: 'Logiciels de gestion', line: 'Le logiciel sur lequel tourne votre entreprise, adapté à votre façon de travailler.', examples: 'ERP, stock et achats, comptabilité et paie, CRM', more: 'Découvrir les logiciels de gestion' },
    { slug: 'ai-automation', name: 'IA et automatisation', line: 'Des assistants et des agents qui libèrent votre équipe des tâches répétitives.', examples: 'Agents IA, bots WhatsApp, lecture de factures, intégrations', more: 'Découvrir l’IA et l’automatisation' },
    { slug: 'web', name: 'Web', line: 'Des sites et des boutiques reliés aux systèmes qui les font tourner.', examples: 'Sites d’entreprise, e-commerce, portails, outils de devis', more: 'Découvrir nos sites web' },
  ],
  demos: {
    h2: 'Essayez ce que nous développons',
    lead: 'Quatre démos qui fonctionnent vraiment, construites comme pour nos clients, avec des données d’exemple.',
    label: 'Démos',
    noscript: 'Cette démo fonctionne dans le navigateur. Activez JavaScript pour l’essayer.',
    items: [
      { id: 'order', kind: 'Applications', name: 'Application de commande', slug: 'apps', more: 'Découvrir les applications', title: 'Une application de commande pour un café', text: 'Le client choisit sur la carte, indique son heure de retrait et suit sa commande jusqu’à ce qu’elle soit prête.', try: ['Ajoutez quelques articles et ouvrez la commande', 'Changez l’heure de retrait', 'Validez et suivez l’avancement'], real: 'Un vrai projet ajoute le paiement en ligne, la fidélité, un écran pour la cuisine et votre marque sur l’App Store et Google Play.' },
      { id: 'stock', kind: 'Logiciels de gestion', name: 'Stock et facturation', slug: 'business-systems', more: 'Découvrir les logiciels de gestion', title: 'Stock et facturation pour un distributeur', text: 'Chaque facture émise sort la marchandise du stock, ajoute la TVA à 15 % et met à jour les ventes du mois.', try: ['Créez une facture et émettez-la', 'Commandez plus que le stock disponible', 'Réapprovisionnez un article en rupture'], real: 'Un vrai projet ajoute les achats, les encaissements, les comptes clients, les rapports pour votre comptable et les droits de chacun.' },
      { id: 'inbox', kind: 'IA et automatisation', name: 'Agent IA de messagerie', slug: 'ai-automation', more: 'Découvrir l’IA et l’automatisation', title: 'Un agent IA qui traite vos messages', text: 'Il lit les messages en français ou en anglais, comprend ce que veut chaque expéditeur et prépare la réponse et l’action. Une personne valide avant tout envoi.', try: ['Ouvrez chaque message', 'Modifiez une réponse, puis validez-la', 'Écrivez votre propre message'], real: 'Cette démo suit un scénario pour fonctionner hors ligne. Un vrai agent s’appuie sur un modèle de langage relié à vos propres systèmes.' },
      { id: 'booking', kind: 'Web', name: 'Site de réservation', slug: 'web', more: 'Découvrir nos sites web', title: 'La prise de rendez-vous en ligne pour une clinique', text: 'Le patient choisit une prestation, un jour et un créneau libre. Le rendez-vous apparaît dans l’agenda de l’équipe dès sa confirmation.', try: ['Prenez un rendez-vous', 'Laissez un champ vide pour voir les contrôles', 'Retrouvez le rendez-vous dans l’agenda'], real: 'Un vrai projet ajoute les rappels par SMS et e-mail, les acomptes, plusieurs praticiens et le lien avec le dossier patient.' },
    ],
  },
  process: {
    h2: 'Notre méthode',
    lead: 'Les quatre mêmes étapes, quel que soit le projet.',
    steps: [
      { name: 'Comprendre', text: 'Nous observons votre façon de travailler avec ceux qui utiliseront le système.' },
      { name: 'Concevoir', text: 'Vous voyez d’abord les écrans et le parcours, quand changer coûte encore peu.' },
      { name: 'Développer', text: 'Des cycles courts, chacun livrant un logiciel que votre équipe peut tester.' },
      { name: 'Lancer et accompagner', text: 'Nous reprenons vos données, formons votre équipe et restons après la mise en ligne.' },
    ],
  },
  faq: [
    { q: 'Quels types de logiciels NovaBYTE développe-t-elle ?', a: 'NovaBYTE développe tous les logiciels dont une entreprise a besoin : applications mobiles et web, ERP et logiciels de gestion, tableaux de bord, agents IA et automatisation, intégrations entre outils existants, boutiques en ligne et sites web. Chaque projet est écrit de zéro autour du fonctionnement de l’entreprise.' },
    { q: 'Combien coûte un logiciel sur mesure ?', a: 'Le prix dépend de ce que le logiciel doit faire et du nombre de systèmes à relier. Après un premier échange sur votre fonctionnement, NovaBYTE vous envoie un cahier des charges et un devis écrits : le prix est clair avant le début des travaux.' },
    { q: 'Combien de temps dure un projet ?', a: 'Cela dépend de la taille du système. Un petit outil peut être prêt peu après la validation du cahier des charges ; un système plus important est livré par étapes, et votre équipe utilise les premiers modules pendant que NovaBYTE développe la suite.' },
    { q: 'Travaillez-vous avec des entreprises hors de Maurice ?', a: 'Oui. NovaBYTE est basée à Maurice et travaille avec des entreprises du monde entier. Les projets se déroulent à distance, avec un logiciel à tester à la fin de chaque cycle.' },
    { q: 'Le logiciel portera-t-il notre marque ?', a: 'Oui. Tout ce que NovaBYTE développe est en marque blanche : le logiciel porte le nom, le logo et les couleurs de votre entreprise, et vos clients comme vos équipes ne voient que votre marque.' },
    { q: 'Que se passe-t-il après la mise en ligne ?', a: 'NovaBYTE reste à vos côtés après le lancement. Questions et demandes d’évolution s’adressent à support@novabyte.mu et arrivent à l’équipe qui a développé votre système : rien n’est à réexpliquer.' },
  ],
};

export const content = { en, fr } satisfies Record<Lang, typeof en>;
