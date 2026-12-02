import { siteConfig } from '@/site.config';

export const personId = `${siteConfig.url}/#person`;

const knowsAbout = [
  'x402',
  'AI agents',
  'stablecoins',
  'Flare',
  'Flare Network',
  'Solidity',
  'Web3',
  'blockchain',
  'Flare Confidential Compute',
] as const;

export function personJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': personId,
    name: siteConfig.name,
    alternateName: ['fassko'],
    url: siteConfig.url,
    mainEntityOfPage: siteConfig.url,
    email: siteConfig.email,
    jobTitle: 'Developer Relations Engineer Lead',
    description: siteConfig.description,
    image: siteConfig.photo,
    homeLocation: {
      '@type': 'Place',
      name: 'Riga, Latvia',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Riga',
        addressCountry: 'LV',
      },
    },
    worksFor: {
      '@type': 'Organization',
      name: 'Flare Network',
      url: 'https://flare.network',
    },
    // Earlier role: ties company-register results for the Qminder co-founder to this person.
    alumniOf: {
      '@type': 'Organization',
      name: 'Qminder',
      url: 'https://www.qminder.com',
    },
    hasOccupation: {
      '@type': 'Occupation',
      name: 'Developer Relations Engineer Lead',
    },
    knowsAbout: [...knowsAbout],
    sameAs: [...siteConfig.sameAs],
  };
}

export function personRef() {
  return {
    '@type': 'Person',
    '@id': personId,
    name: siteConfig.name,
    url: siteConfig.url,
    jobTitle: 'Developer Relations Engineer Lead',
  };
}

/** BreadcrumbList for nested pages. `items` are [name, path] from the top level down. */
export function breadcrumbJsonLd(items: [name: string, path: string][]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [['Home', '/'] as [string, string], ...items].map(([name, path], index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name,
      item: new URL(path, siteConfig.url).href,
    })),
  };
}

/** YouTube thumbnail for an embed or watch URL. */
function youtubeId(url: string): string | undefined {
  return url.match(/(?:embed\/|watch\?v=|youtu\.be\/)([\w-]{6,})/)?.[1];
}

export function eventJsonLd(talk: {
  date: string;
  title: string;
  event: string;
  description?: string;
  video?: string;
  location?: { name: string; city: string; country: string };
}) {
  const event: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: talk.title,
    startDate: talk.date,
    description: talk.description ?? `${talk.title} at ${talk.event}`,
    eventAttendanceMode: talk.location
      ? 'https://schema.org/OfflineEventAttendanceMode'
      : 'https://schema.org/OnlineEventAttendanceMode',
    performer: personRef(),
    organizer: {
      '@type': 'Organization',
      name: talk.event,
    },
    url: `${siteConfig.url}/talks/`,
  };

  if (talk.location) {
    event.location = {
      '@type': 'Place',
      name: talk.location.name,
      address: {
        '@type': 'PostalAddress',
        addressLocality: talk.location.city,
        addressCountry: talk.location.country,
      },
    };
  } else if (talk.video) {
    event.location = {
      '@type': 'VirtualLocation',
      url: talk.video.replace('/embed/', '/watch?v='),
    };
  }

  if (talk.video) {
    const id = youtubeId(talk.video);
    // Google requires name, thumbnailUrl, and uploadDate for a valid VideoObject.
    // Upload dates aren't tracked in talks.json, so the talk date is the closest known date.
    event.recordedIn = {
      '@type': 'VideoObject',
      name: talk.title,
      description: talk.description ?? `${talk.title} at ${talk.event}`,
      embedUrl: talk.video,
      uploadDate: talk.date,
      ...(id && {
        contentUrl: `https://www.youtube.com/watch?v=${id}`,
        thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
      }),
    };
  }

  return event;
}
