export type ProjectCategory = 'web3' | 'ai' | 'web' | 'ios' | 'tvos' | 'android';

/**
 * case-study: has its own page at /projects/<slug>/; the card always opens it.
 * archive: shown in the compact "Earlier work" list; links out only if `link` is set.
 */
export type ProjectKind = 'case-study' | 'archive';

export interface ProjectLink {
  label: string;
  href: string;
}

export interface ProjectStore {
  platform: 'ios' | 'android';
  href: string;
}

interface ProjectBase {
  title: string;
  /** Plain text. Shown on cards and in the archive list. */
  description: string;
  /** 'retired' projects are kept in data but not rendered anywhere. */
  status?: 'live' | 'retired';
  role?: string;
  year?: string;
  image?: string;
  link?: string;
  tags?: string[];
  categories?: ProjectCategory[];
}

export interface CaseStudyProject extends ProjectBase {
  kind: 'case-study';
  slug: string;
  /** Shorter or more specific <title>; the H1 still uses `title`. */
  seoTitle?: string;
  /** `device: 'phone'` items render as a swipeable strip of tall screenshots. */
  gallery?: { src: string; alt: string; device?: 'phone' }[];
  stack?: string[];
  overview?: string[];
  architecture?: { title: string; copy: string }[];
  links?: ProjectLink[];
  stores?: ProjectStore[];
}

export interface ArchiveProject extends ProjectBase {
  kind: 'archive';
}

export type Project = CaseStudyProject | ArchiveProject;

export const projectFilters: { id: 'all' | ProjectCategory; label: string }[] = [
  { id: 'all', label: 'all' },
  { id: 'web3', label: 'web3' },
  { id: 'ai', label: 'ai' },
  { id: 'web', label: 'web' },
  { id: 'ios', label: 'ios' },
  { id: 'tvos', label: 'apple tv' },
  { id: 'android', label: 'android' },
];

export function projectPath(project: CaseStudyProject): string {
  return `/projects/${project.slug}/`;
}

export function visibleProjects(): Project[] {
  return projects.filter((project) => project.status !== 'retired');
}

export function caseStudies(): CaseStudyProject[] {
  return visibleProjects().filter(
    (project): project is CaseStudyProject => project.kind === 'case-study',
  );
}

export function archiveProjects(): ArchiveProject[] {
  return visibleProjects().filter(
    (project): project is ArchiveProject => project.kind === 'archive',
  );
}

/** Pages generated under /projects/<slug>/. */
export function projectPages(): CaseStudyProject[] {
  return caseStudies();
}

export const projects: Project[] = [
  {
    kind: 'case-study',
    title: 'Flare Network',
    slug: 'flare-network',
    role: 'DevRel Engineer Lead',
    description:
      "Developer Relations across Flare's product suite: developer tools, documentation, hackathons, and onboarding for builders and AI agents.",
    image: 'flare-devhub.jpg',
    link: 'https://flare.network',
    tags: ['solidity', 'typescript', 'x402', 'ai'],
    categories: ['web3', 'ai'],
    overview: [
      "I lead Developer Relations across Flare's product suite: [FAssets](https://flare.network/products/fassets) (trustless bridging for Bitcoin and XRP), the [Data Connector](https://flare.network/products/flare-data-connector) (verified external data on-chain), [Smart Accounts](https://flare.network/products/flare-smart-accounts) (DeFi from an XRPL wallet), and [Confidential Compute](https://dev.flare.network/fcc/overview) (TEE-based off-chain computation).",
      'The work is building developer tools, writing documentation, running hackathons, and technical onboarding for the agent and builder ecosystem, including [x402](https://dev.flare.network/fxrp/token-interactions/x402-payments) payment integrations, the [Flare MCP server](/projects/flare-mcp/), and [Flare AI Skills](/projects/flare-ai-skills/).',
    ],
    links: [
      { label: 'flare.network', href: 'https://flare.network' },
      { label: 'Developer Hub', href: 'https://dev.flare.network' },
      { label: 'Flare MCP server', href: '/projects/flare-mcp/' },
      { label: 'Flare AI Skills', href: '/projects/flare-ai-skills/' },
      { label: 'x402 weather agent', href: '/projects/x402-agent/' },
    ],
  },
  {
    kind: 'case-study',
    title: 'Flare MCP Server',
    slug: 'flare-mcp',
    seoTitle: 'Flare MCP Server: Flare Network data for coding agents',
    description:
      'A hosted MCP server at mcp.flare.network that gives coding agents live Flare Network data: Developer Hub search, chain state, and unsigned transactions for FTSO, FDC, FAssets, Smart Accounts, and Confidential Compute.',
    image: 'flare-mcp.jpg',
    link: 'https://mcp.flare.network/',
    tags: ['mcp', 'ai', 'agents'],
    categories: ['ai', 'web3'],
    stack: ['MCP', 'Streamable HTTP', 'Flare RPC', 'Developer Hub'],
    overview: [
      'The Flare MCP server connects Cursor, Claude Code, Claude Desktop, and other MCP clients to live Flare Network data. No API key. Responses are JSON over streamable HTTP at [mcp.flare.network](https://mcp.flare.network/).',
      'It searches the Developer Hub, reads chain and protocol state, and builds unsigned transactions for FTSO, FDC, FAssets, Smart Accounts, and Confidential Compute. The client signs and sends those transactions. The server does not.',
    ],
    architecture: [
      {
        title: 'What the agent can do',
        copy: 'Ask in plain language. flare is Flare Mainnet and coston2 is the testnet. Typical asks: the current FLR/USD price, FXRP agents with free collateral, what an XRPPayment attestation proves, or whether mainnet is synced and which FSP voting round is open.',
      },
      {
        title: 'Reads and unsigned transactions',
        copy: 'Tools that read state return chain and protocol data. Tools named *_build_* return an unsigned transaction and a simulation. Sign and send that transaction in your own wallet.',
      },
      {
        title: 'How clients connect',
        copy: 'Claude Code adds it with claude mcp add --transport http. Cursor points ~/.cursor/mcp.json at the same URL. Claude Desktop connects through mcp-remote because it starts a local command.',
      },
    ],
    links: [
      { label: 'mcp.flare.network', href: 'https://mcp.flare.network/' },
      { label: 'Developer Hub guide', href: 'https://dev.flare.network/network/guides/flare-mcp-server' },
      { label: 'Flare AI Skills', href: '/projects/flare-ai-skills/' },
    ],
  },
  {
    kind: 'case-study',
    title: 'Flare AI Skills',
    slug: 'flare-ai-skills',
    seoTitle: 'Flare AI Skills: Flare Network agent skills for coding agents',
    description:
      'Agent skills that give AI coding assistants like Cursor, Claude Code, Codex and other coding agents structured domain knowledge of Flare Network.',
    image: 'flare-ai-skills.jpg',
    link: 'https://dev.flare.network/network/guides/flare-ai-skills',
    tags: ['ai', 'agents', 'devrel'],
    categories: ['ai', 'web3'],
    stack: ['Markdown skills', 'MCP', 'llms.txt', 'Cursor / Claude Code / Codex'],
    overview: [
      'Flare AI Skills package Flare Network domain knowledge so coding agents stop guessing about FAssets, the Data Connector, Smart Accounts, Confidential Compute, and x402.',
      'The files come from the developer hub: markdown skills, an MCP server, and llms.txt. You drop them into Cursor, Claude Code, Codex, or any agent that reads skill files.',
    ],
    architecture: [
      {
        title: 'What the agent gets',
        copy: 'Structured docs instead of a scraped homepage. Skills describe flows, contract addresses, and gotchas so the model can write against Flare APIs without mixing up Coston and Coston2.',
      },
      {
        title: 'How it is served',
        copy: 'Markdown on the Developer Hub, plus MCP and llms.txt so agents can pull context without a browser. Same source as the human docs.',
      },
    ],
    links: [
      { label: 'Developer Hub guide', href: 'https://dev.flare.network/network/guides/flare-ai-skills' },
      { label: 'Flare MCP server', href: '/projects/flare-mcp/' },
      { label: 'x402 weather agent', href: '/projects/x402-agent/' },
      { label: 'Write-up: x402 + AI agents', href: '/blog/x402-ai-agent-stablecoin-payments/' },
    ],
  },
  {
    kind: 'case-study',
    title: 'x402 Weather Insurance Agent',
    slug: 'x402-agent',
    seoTitle: 'x402 Weather Insurance Agent on Flare Network',
    description:
      'Parametric rainfall insurance on Flare Network. An AI agent pays per weather API call with x402. The TEE verifies on-chain FeeCollected before calling OpenWeatherMap.',
    link: 'https://github.com/flare-foundation/fce-weather-insurance-x402-agent',
    tags: ['x402', 'ai-agents', 'stablecoins'],
    categories: ['web3', 'ai'],
    stack: ['Solidity', 'Next.js', 'x402 / HTTP 402', 'Flare Confidential Compute', 'OpenAI tools', 'MCP'],
    overview: [
      'A Flare Confidential Compute extension that settles parametric rainfall insurance with OpenWeatherMap data fetched inside a TEE.',
      'The HTTP layer speaks 402. Tokens move on Coston2 with feeToken.transferFrom in the same transaction as getWeather. The enclave will not call OpenWeatherMap until it sees FeeCollected, so the API key never sits in the Next.js process.',
    ],
    architecture: [
      {
        title: 'x402 gateway',
        copy: 'Next.js routes at /x402/weather/fetch and /x402/weather/settle. If allowance is short they return HTTP 402. The client approves, retries, and the gateway calls onlyGateway contract functions.',
      },
      {
        title: 'On-chain fee',
        copy: 'approve sets allowance. _collectFee pulls an ERC-20 (test USDT0 or FXRP) via transferFrom. That is the payment. HTTP 402 is only the invoice.',
      },
      {
        title: 'TEE',
        copy: 'Flare Confidential Compute holds the OpenWeatherMap key, verifies FeeCollected, fetches weather over HTTPS, and returns a signed report. Settlement uses the same loop.',
      },
      {
        title: 'Agent and MCP',
        copy: 'An in-app OpenAI assistant and an MCP server at /api/mcp expose the same paid tools: pool stats, weather fetch, buy policy, settle.',
      },
    ],
    links: [
      { label: 'Source on GitHub', href: 'https://github.com/flare-foundation/fce-weather-insurance-x402-agent' },
      { label: 'Workshop video', href: 'https://www.youtube.com/watch?v=Kk5vuiGZGto' },
      { label: 'Write-up', href: '/blog/x402-ai-agent-stablecoin-payments/' },
      { label: 'x402 on Flare (EIP-3009)', href: 'https://dev.flare.network/fxrp/token-interactions/x402-payments' },
      { label: 'Flare Confidential Compute', href: 'https://dev.flare.network/fcc/overview' },
    ],
  },
  {
    kind: 'case-study',
    title: 'Latvia Weather',
    slug: 'latvia-weather',
    description:
      'LVĢMC forecasts, warnings, and a 72-hour map for places across Latvia — on the web, iPhone, Apple TV, and Android.',
    image: 'weather-latvia-com.jpg',
    gallery: [
      { src: 'latvia-weather-iphone-1.jpg', alt: 'Latvia Weather on iPhone: Hourly forecast and 10-day outlook', device: 'phone' },
      { src: 'latvia-weather-iphone-2.jpg', alt: 'Latvia Weather on iPhone: Weather map with temperatures across Latvia', device: 'phone' },
      { src: 'latvia-weather-iphone-3.jpg', alt: 'Latvia Weather on iPhone: Wind forecast', device: 'phone' },
      { src: 'latvia-weather-iphone-4.jpg', alt: 'Latvia Weather on iPhone: Weather warning notifications', device: 'phone' },
      { src: 'latvia-weather-iphone-5.jpg', alt: 'Latvia Weather on iPhone: Home Screen and Lock Screen widgets', device: 'phone' },
    ],
    link: 'https://latvia-weather.com/en',
    tags: ['web', 'ios', 'apple tv', 'android'],
    categories: ['web', 'ios', 'tvos', 'android'],
    stack: ['Next.js', 'Leaflet', 'LVĢMC open data', 'MCP', 'iOS', 'Apple TV', 'Android'],
    stores: [
      {
        platform: 'ios',
        href: 'https://apps.apple.com/us/app/latvia-weather/id6820900202',
      },
      {
        platform: 'android',
        href: 'https://play.google.com/store/apps/details?id=com.fassko.latviaweather.lv',
      },
    ],
    overview: [
      'Latvia Weather publishes official forecasts from the Latvian Environment, Geology and Meteorology Centre (LVĢMC) for more than 600 places. The same forecast is on [latvia-weather.com](https://latvia-weather.com/en), on [iPhone, iPad, Apple TV, and Apple Watch](https://apps.apple.com/us/app/latvia-weather/id6820900202?platform=appleTV), and on [Android](https://play.google.com/store/apps/details?id=com.fassko.latviaweather.lv).',
      'Hourly conditions, a 10-day outlook, yellow, orange, and red warnings, and a map you can scrub 72 hours ahead. The site also serves a public HTTP API and an MCP server, so an agent can read the same data.',
    ],
    architecture: [
      {
        title: 'Forecasts and warnings',
        copy: 'Forecasts and map temperatures come from videscentrs.lvgmc.lv. If that feed is down, the site falls back to the LVĢMC city forecast dataset on data.gov.lv, which covers about 24 hours and leaves out rain probability, snow amount, and cloud cover. Warnings come from the data.gov.lv hydrometeorological warnings dataset. The feed refreshes about every 15 minutes when LVĢMC publishes a new one.',
      },
      {
        title: 'Map, climate, and roads',
        copy: 'The map shows temperatures across Latvia and active warning polygons. Day and hour controls scrub the next 72 hours. A climate block compares the last complete month with 1991–2020 normals at the nearest station. Road weather stations and traffic cameras come from Latvijas Valsts ceļi through the National Access Point.',
      },
      {
        title: 'iOS, Apple TV, and Android',
        copy: 'The App Store app runs on iPhone, iPad, Apple TV, and Apple Watch. iPhone and iPad have Home Screen and Lock Screen widgets, and the Watch has complications. The Android app adds home screen widgets, a Quick Settings tile, the current temperature in the status bar, and Material You colours. The apps save favourite places, notify on warnings, and include an assistant for questions about the forecast. English, Latvian, and Russian. Forecasts come from LVĢMC through latvia-weather.com. The apps are independent of LVĢMC.',
      },
      {
        title: 'API and MCP',
        copy: 'Public routes return the hourly forecast, every location, historical climate, active alarms, and road weather. The MCP server at latvia-weather.com/api/mcp exposes list_locations, search_location, get_forecast, get_historical_climate, and get_weather_alarms.',
      },
    ],
    links: [
      { label: 'latvia-weather.com', href: 'https://latvia-weather.com/en' },
      {
        label: 'iOS and Apple TV on the App Store',
        href: 'https://apps.apple.com/us/app/latvia-weather/id6820900202?platform=appleTV',
      },
      {
        label: 'Android on Google Play',
        href: 'https://play.google.com/store/apps/details?id=com.fassko.latviaweather.lv',
      },
      { label: 'Source on GitHub', href: 'https://github.com/fassko/latvia-weather' },
      { label: 'About the weather data', href: 'https://latvia-weather.com/en/about' },
    ],
  },
  {
    kind: 'case-study',
    title: 'Salto X',
    slug: 'salto-x',
    role: 'Full-stack and Solidity developer',
    year: '2022–2023',
    description:
      'Equity distribution for European companies — Solidity smart contracts and a full-stack Next.js app.',
    image: 'salto-x-dashboard.jpg',
    gallery: [
      { src: 'salto-x-dashboard.jpg', alt: 'Salto X dashboard with equity split, option pools, and ownership table' },
      { src: 'salto-x-grant.jpg', alt: 'Salto X grant page with a vesting schedule chart' },
    ],
    link: 'https://www.saltox.co/',
    tags: ['solidity', 'nextjs', 'web3'],
    categories: ['web3', 'web'],
    stack: ['Solidity', 'Polygon', 'Next.js', 'React', 'TypeScript'],
    overview: [
      'Salto X helps European companies share their success with contributors, wherever they work: stock options, phantom shares, and cap tables in one place, with employee accounts so people can see what they hold.',
      'I built Solidity smart contracts for a blockchain token solution and the full-stack Next.js web application around them.',
    ],
    links: [{ label: 'saltox.co', href: 'https://www.saltox.co/' }],
  },
  {
    kind: 'case-study',
    title: 'Qminder',
    slug: 'qminder',
    role: 'Technical co-founder',
    year: '2011–2020',
    description:
      'Queue management for touchless customer service. Led mobile: the iOS dashboard, iPad self sign-in, and Apple TV queue displays.',
    image: 'qminder-sign-in.png',
    gallery: [
      { src: 'qminder-sign-in.png', alt: 'Qminder self-service sign-in on iPad' },
      { src: 'qminder-apple-tv.png', alt: 'Qminder queue display on Apple TV' },
    ],
    link: 'https://www.qminder.com',
    tags: ['ios', 'ipad', 'tvos', 'websockets'],
    categories: ['ios', 'tvos'],
    stack: ['Swift', 'iOS', 'iPadOS', 'tvOS', 'WebSockets', 'Qminder Swift API'],
    overview: [
      'Qminder is a queue management system for touchless customer experience. I co-founded it and led mobile development for almost nine years: the iOS dashboard app, the iPad self sign-in app, and the Apple TV queue display.',
    ],
    architecture: [
      {
        title: 'iPad self sign-in',
        copy: 'Customers sign themselves in on an iPad at the entrance and join the queue without waiting at a desk.',
      },
      {
        title: 'Apple TV queue display',
        copy: 'A waiting-room screen that shows who is being called. It stays live over websockets through the Qminder Swift API.',
      },
    ],
    links: [{ label: 'qminder.com', href: 'https://www.qminder.com' }],
  },
  {
    kind: 'archive',
    title: 'Sharentic',
    description:
      'On-demand rental platform built with SwiftUI and Firebase, with Stripe payments and an internal ops dashboard.',
    image: 'sharentic.png',
    tags: ['ios', 'swiftui'],
    categories: ['ios'],
  },
  {
    kind: 'archive',
    title: 'Vaal Dashboard',
    role: 'CTO',
    year: '2021',
    description:
      'Securitization tooling for capital markets — attract financing based on asset quality.',
    image: 'vaal-dashboard.png',
    tags: ['react', 'fintech'],
    categories: ['web'],
  },
  {
    kind: 'archive',
    status: 'retired',
    title: 'Vibur',
    description:
      'Awareness calendar for pleasant and unpleasant events — short in-the-moment prompts.',
    image: 'vibur.png',
    tags: ['ios', 'swiftui'],
    categories: ['ios'],
  },
  {
    kind: 'archive',
    title: 'Dodies.lv',
    description: 'Outdoor trails map for Latvia — offline-friendly SwiftUI hiking guide.',
    image: 'dodies.png',
    tags: ['ios', 'swiftui', 'maps'],
    categories: ['ios'],
  },
  {
    kind: 'archive',
    title: 'Augi & Draugi',
    description: 'Map guide to plant-based dining across Latvia.',
    image: 'augidraugi.png',
    tags: ['ios'],
    categories: ['ios'],
  },
  {
    kind: 'archive',
    title: 'Hashberg',
    description: 'Organize hashtags by topic, copy them anywhere, and sync with iCloud.',
    image: 'hashberg.png',
    link: 'https://apps.apple.com/us/app/hashberg-easy-hashtag-manager/id1549468659',
    tags: ['ios'],
    categories: ['ios'],
  },
];
