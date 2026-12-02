export const siteConfig = {
  name: 'Kristaps Grinbergs',
  url: 'https://kristaps.me',
  /** One role line, used for the H1 kicker, home <title>, and image alt text. */
  role: 'Developer Relations Engineer Lead at Flare Network',
  /** Home page <title>; kept under ~60 characters for search results. */
  homeTitle: 'Kristaps Grinbergs — DevRel Engineer Lead, Flare Network',
  description:
    'Developer Relations Engineer Lead at Flare Network. Writing on x402 payments, AI agents, stablecoins, and Web3.',
  twitter: '@fassko',
  email: 'fassko@gmail.com',
  ogImage: 'https://kristaps.me/og/default.jpg',
  /** Headshot used as the Person image in structured data. */
  photo: 'https://kristaps.me/images/kristaps.jpg',
  /** GA4 Measurement ID (same property as the old Publish site, Aug 2023). Override with PUBLIC_GA_MEASUREMENT_ID. */
  gaMeasurementId: 'G-HBCE3H3QVL',
  /** Profiles that identify this Kristaps Grinbergs (schema.org `sameAs`). */
  sameAs: [
    'https://x.com/fassko',
    'https://twitter.com/fassko',
    'https://github.com/fassko',
    'https://www.linkedin.com/in/kristapsgrinbergs/',
    'https://www.youtube.com/@fassko',
    'https://speakerdeck.com/fassko',
    'https://www.slideshare.net/kgrin',
    'https://dev.to/fassko',
    'https://t.me/kristapsgrinbergs',
  ],
} as const;
