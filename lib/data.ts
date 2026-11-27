/**
 * Grounded portfolio copy for Anshu Bhandari.
 * Project facts reflect verified source code and deployed builds.
 */
export const SITE = {
  name: 'Anshu Bhandari',
  mark: 'ANSHU BHANDARI',
  role: 'Computer Engineering Student · Full-Stack & Cross-Platform Developer',
  bio: 'Computer engineering student building cross-platform tools, real-time multiplayer games, and privacy-minded social software—from Rust services and native Android to interactive web spaces.',
  availability: 'Computer Engineering · Building & Open to Opportunities',
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'anshubhandari642@gmail.com',
  githubUrl: 'https://github.com/anshu-ho-la',
  githubHandle: '@anshu-ho-la',
} as const;

export interface ChapterMeta {
  index: number;
  id: string;
  code: string;
  label: string;
  sceneName: string;
}

export const CHAPTERS: ChapterMeta[] = [
  { index: 0, id: 'top', code: '00', label: 'Origin', sceneName: 'ORIGIN' },
  { index: 1, id: 'project-personal-hub', code: '01', label: 'Personal Hub', sceneName: 'PERSONAL HUB' },
  { index: 2, id: 'project-taas-card-games', code: '02', label: 'Taas', sceneName: 'TAAS CARDS' },
  { index: 3, id: 'project-lovelink', code: '03', label: 'LoveLink', sceneName: 'LOVELINK' },
  { index: 4, id: 'project-notes', code: '04', label: 'Craft & Stack', sceneName: 'CRAFT & STACK' },
  { index: 5, id: 'collaboration-terminal', code: '05', label: 'Contact', sceneName: 'SIGNAL' },
];

export interface Project {
  id: string;
  index: string;
  title: string;
  category: string;
  description: string;
  metric1: { label: string; value: string };
  metric2: { label: string; value: string };
  highlights: string[];
  architectureSpecs: string[];
  tags: string[];
  statusLabel: string;
  badge: string;
  accentHex: string;
  visual: 'personal-hub' | 'taas' | 'lovelink';
  link?: string;
}

export interface ApproachItem {
  id: string;
  index: string;
  title: string;
  description: string;
}

export interface StackGroup {
  label: string;
  items: string[];
}

export const PROJECTS: Project[] = [
  {
    id: 'personal-hub',
    index: '01',
    title: 'Personal Hub',
    category: 'Cross-platform personal workspace',
    description:
      'A personal digital operating layer for devices, files, notifications, documents, and physical possessions—unifying Web, Tauri desktop, and native Android under one cloud-backed account with offline replicas.',
    metric1: { label: 'PLATFORMS', value: 'Web · Desktop · Android' },
    metric2: { label: 'CORE SCOPE', value: 'Files · Devices · Objects' },
    highlights: [
      'Unified product experience across a React web client, Tauri desktop app, and Kotlin/Compose Android app.',
      'Manages account files, offline folder replicas, device pairing, notifications, and physical object records.',
      'Built on a Rust/Axum and PostgreSQL backend designed for direct sync across a person’s own devices.',
    ],
    architectureSpecs: [
      'Clients: React + TypeScript (web), Tauri desktop shell, and native Kotlin / Jetpack Compose on Android.',
      'Backend: Rust (Axum) API paired with PostgreSQL for unified account identity, files, and device records.',
      'Sync model: Cloud-backed state with local offline folder replicas and ongoing PC-to-Android direct peer transfer work.',
    ],
    tags: ['React / TypeScript', 'Rust / Axum', 'Tauri', 'Kotlin / Compose', 'PostgreSQL'],
    statusLabel: 'DEPLOYED · AZURE LIVE',
    badge: 'WEB / DESKTOP / ANDROID',
    accentHex: '#73baff',
    visual: 'personal-hub',
    link: 'https://personalhub.centralindia.cloudapp.azure.com/',
  },
  {
    id: 'taas-card-games',
    index: '02',
    title: 'Taas: Nepali Card Games',
    category: 'Browser multiplayer card arena',
    description:
      'A mobile-first browser arena for three classic Nepali card games—Marriage, Callbreak, and Kitti—combining private multiplayer rooms, bot practice, bilingual English/Nepali UI, and server-authoritative rules.',
    metric1: { label: 'GAMES', value: 'Marriage · Callbreak · Kitti' },
    metric2: { label: 'LANGUAGES', value: 'English · Nepali' },
    highlights: [
      'Distinct rule engines and round flows for Marriage, four-player Callbreak, and 2-to-5-player Kitti.',
      'Private online rooms backed by server-side state validation alongside solo bot practice for Callbreak & Kitti.',
      'Bilingual English and Nepali interface engineered specifically for responsive touch play in the browser.',
    ],
    architectureSpecs: [
      'Frontend: React 18 + TypeScript + Vite crafted for responsive portrait and desktop card-table ergonomics.',
      'Multiplayer: Supabase + PostgreSQL Realtime channels with server-side validation for authoritative card state.',
      'Status: Deployed on Vercel with Callbreak/Kitti multiplayer migrations and edge functions implemented.',
    ],
    tags: ['React 18', 'TypeScript', 'Vite', 'Supabase', 'Postgres Realtime'],
    statusLabel: 'DEPLOYED · VERCEL LIVE',
    badge: 'ONLINE ROOMS / BOT PRACTICE',
    accentHex: '#7dc99e',
    visual: 'taas',
    link: 'https://cards-ten-indol.vercel.app/',
  },
  {
    id: 'lovelink',
    index: '03',
    title: 'LoveLink',
    category: 'Social discovery & encrypted messaging',
    description:
      'A full-featured social platform for profile discovery, friendships, community posts, and private conversations—featuring a Nearby Radar map, browser-side encrypted chat, audio/video calls, diary, and time capsules.',
    metric1: { label: 'ARCHITECTURE', value: 'PHP 8.2 · PostgreSQL' },
    metric2: { label: 'CORE FLOWS', value: 'Radar · Chat · Calls' },
    highlights: [
      'Discover profiles via search or the interactive Nearby Radar map, build friend connections, and share community posts.',
      'Client-side browser encryption when both users hold keys, with an explicit prompt before any unencrypted fallback.',
      'Supports WebRTC audio/video calling, personal diaries, secret notes, time capsules, and safety reporting.',
    ],
    architectureSpecs: [
      'Core Stack: PHP 8.2 + PostgreSQL server paired with a Vite-bundled JavaScript frontend, MapLibre, and Three.js.',
      'Privacy & Crypto: Browser-managed key exchange encrypts messages and media client-side before transmission.',
      'Realtime Media: Peer-to-peer WebRTC audio and video call signaling configured over STUN.',
    ],
    tags: ['PHP 8.2', 'PostgreSQL', 'JavaScript', 'Vite', 'MapLibre', 'Three.js'],
    statusLabel: 'DEPLOYED · RENDER LIVE',
    badge: 'RADAR / E2EE CHAT / CALLS',
    accentHex: '#ef8ea2',
    visual: 'lovelink',
    link: 'https://lovelink-5ymi.onrender.com/',
  },
];

export const PROJECT_NOTES: ApproachItem[] = [
  {
    id: 'connected-products',
    index: '01',
    title: 'Cross-platform systems',
    description:
      'From Personal Hub’s Rust/Axum backend to React web, Tauri desktop, and Kotlin Android clients, I design software that keeps devices, files, and state cohesive.',
  },
  {
    id: 'play-modes',
    index: '02',
    title: 'Real-time rules & craft',
    description:
      'Taas pairs server-authoritative card validation with responsive bilingual UI and solo bot practice so multiplayer feels fair and immediate.',
  },
  {
    id: 'privacy-consent',
    index: '03',
    title: 'Privacy by consent',
    description:
      'LoveLink performs message encryption in the browser when keys are present and explicitly asks before falling back to plaintext.',
  },
];

export const STACK_GROUPS: StackGroup[] = [
  {
    label: 'LANGUAGES',
    items: ['TypeScript', 'JavaScript', 'Rust', 'Kotlin', 'PHP', 'SQL'],
  },
  {
    label: 'CLIENTS & 3D',
    items: ['React / Next.js', 'Three.js', 'Tauri', 'Jetpack Compose', 'Tailwind CSS'],
  },
  {
    label: 'BACKEND & REALTIME',
    items: ['Axum', 'PostgreSQL', 'Supabase Realtime', 'WebRTC', 'MapLibre'],
  },
];
