// Two languages share one design. English lives at /, French at /fr/, with the same slugs underneath,
// so switching language keeps the visitor on the same page.
export type Lang = 'en' | 'fr';
export const LANGS: Lang[] = ['en', 'fr'];

/** A site path ("/services/apps/") in the given language ("/fr/services/apps/"). */
export const href = (lang: Lang, path: string) => (lang === 'fr' ? `/fr${path}` : path);

/** The language-neutral path of a URL pathname ("/fr/about/" -> "/about/"). */
export const basePath = (pathname: string) => (pathname.startsWith('/fr/') || pathname === '/fr' ? pathname.slice(3) || '/' : pathname);

export const en = {
    htmlLang: 'en',
    ogLocale: 'en_MU',
    skip: 'Skip to content',
    nav: [
      { label: 'What we build', path: '/services/' },
      { label: 'Demos', path: '/#demos' },
      { label: 'How we work', path: '/#process' },
      { label: 'About', path: '/about/' },
    ],
    start: 'Start a project',
    menu: 'Menu',
    closeMenu: 'Close menu',
    themeToDark: 'Switch to dark theme',
    themeToLight: 'Switch to light theme',
    other: { code: 'FR', label: 'Version française', lang: 'fr' },
    whatsapp: 'WhatsApp us',
    call: 'Call',
    home: 'Home',
    tagline: 'Custom software, built in Mauritius for businesses anywhere.',
    privacy: 'Privacy',
    footerNav: 'Footer',
    rights: 'Mauritius.',
    logoAlt: 'NovaBYTE home',
    ogAlt: 'NovaBYTE: whatever your business needs, we build it.',
    cta: {
      title: 'Tell us what your business needs.',
      text: 'A few lines on how your business works today is enough to start. We reply with questions, then a written scope and a quote.',
      email: 'Email',
      phone: 'Phone',
    },
    more: 'Also from NovaBYTE',
    faq: 'Questions',
};

const fr: typeof en = {
    htmlLang: 'fr',
    ogLocale: 'fr_MU',
    skip: 'Aller au contenu',
    nav: [
      { label: 'Nos services', path: '/services/' },
      { label: 'Démos', path: '/#demos' },
      { label: 'Méthode', path: '/#process' },
      { label: 'À propos', path: '/about/' },
    ],
    start: 'Démarrer un projet',
    menu: 'Menu',
    closeMenu: 'Fermer le menu',
    themeToDark: 'Passer au thème sombre',
    themeToLight: 'Passer au thème clair',
    other: { code: 'EN', label: 'English version', lang: 'en' },
    whatsapp: 'WhatsApp',
    call: 'Appeler',
    home: 'Accueil',
    tagline: 'Des logiciels sur mesure, développés à Maurice pour les entreprises du monde entier.',
    privacy: 'Confidentialité',
    footerNav: 'Pied de page',
    rights: 'Maurice.',
    logoAlt: 'Accueil NovaBYTE',
    ogAlt: 'NovaBYTE : tout ce dont votre entreprise a besoin, nous le développons.',
    cta: {
      title: 'Dites-nous ce dont votre entreprise a besoin.',
      text: 'Quelques lignes sur votre fonctionnement actuel suffisent pour commencer. Nous revenons vers vous avec des questions, puis un cahier des charges et un devis.',
      email: 'E-mail',
      phone: 'Téléphone',
    },
    more: 'Aussi chez NovaBYTE',
    faq: 'Questions fréquentes',
};

export const ui = { en, fr };
export type UI = typeof en;
