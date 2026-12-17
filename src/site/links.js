// One definition of the site footer, used by the Vue app (App.vue) and by the static pages that
// vite.config.js builds (about, guides, privacy…). Plain JS, so Node can import it at build time.

export const MAKER = { name: 'Divax Shah', site: 'https://divaxshah.com', x: 'divax_shah_', email: 'divax12345@gmail.com' };
export const COFFEE_URL = 'https://buymeacoffee.com/divax12345m';

// `tool` marks links the app can switch to without a page load.
export const FOOTER_COLUMNS = [
  {
    title: 'Tools',
    links: [
      { href: '/', label: 'Sticker maker', tool: 'maker' },
      { href: '/x-video-downloader', label: 'X video downloader', tool: 'x' },
    ],
  },
  {
    title: 'Guides',
    links: [
      { href: '/guides/whatsapp-sticker-from-video', label: 'Sticker from a video' },
      { href: '/guides/gif-to-whatsapp-sticker', label: 'GIF to sticker' },
      { href: '/guides/save-stickers-in-whatsapp', label: 'Save stickers in WhatsApp' },
      { href: '/guides', label: 'All guides' },
    ],
  },
  {
    title: 'peel.',
    links: [
      { href: '/about', label: 'About' },
      { href: '/contact', label: 'Contact' },
      { href: '/privacy', label: 'Privacy policy' },
      { href: '/terms', label: 'Terms of use' },
      { href: COFFEE_URL, label: 'Buy me a coffee', external: true },
    ],
  },
];

export const FOOTER_TAGLINE = 'Free animated WhatsApp stickers and X video downloads, made in your browser.';
export const FOOTER_NOTE = 'Not affiliated with WhatsApp, Meta or X.';
