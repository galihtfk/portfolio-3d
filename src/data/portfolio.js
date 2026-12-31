/**
 * Central Portfolio Data — Galih Taufik Akbar
 * Edit any bio copy, project links, news platforms, skills, or images here.
 */

export const PROFILE = {
  name: 'Galih Taufik Akbar',
  shortRole: 'International Relations & AI.',
  tagline: '(INTERNATIONAL RELATIONS × AI)',
  university: 'Universitas Muhammadiyah Yogyakarta',
  degree: 'International Relations',
  location: 'ID',
  timezone: 'Asia/Jakarta',
  timezoneLabel: 'UTC+7',
  year: '2027',
  portrait: '/images/galih-portrait.png',
  footerImage: '/images/jakarta-footer.jpg',
  email: 'galihtfkakbr22@gmail.com',
  github: 'https://github.com/galihtfk',
  linkedin: 'https://www.linkedin.com/in/galih-taufik-akbar-393863430/',
  bioLead:
    'International Relations graduate from Universitas Muhammadiyah Yogyakarta exploring how agentic AI systems reshape diplomacy, geopolitical analysis, and global markets.',
  bioBody:
    'I bridge foreign policy thinking with practical AI implementation—running autonomous daily intelligence agents on VPS infrastructure, integrating LLM workflows, and building interactive simulations that translate complex global affairs into structured, actionable insight.',
  dailyStackNote:
    'Daily autonomous workflow powered by Hermes Agent on VPS, Muse, and Antigravity—continuously tracking International Relations developments, global equity markets, and crypto macro shifts.',
};

/**
 * The 3 curved 3D crystal panels on the Home Arc / Horizontal Showcase.
 */
export const HOME_SECTIONS = [
  {
    id: 'about',
    indexLabel: '01 / 03',
    title: 'ABOUT',
    displayTitle: 'About',
    subtitle: 'International Relations × AI Perspective',
    image: '/images/home-projects.jpg',
    colors: ['#E2E5E8', '#8F969E', '#353A40', '#14171A'],
    watermark: 'PROFILE',
  },
  {
    id: 'projects',
    indexLabel: '02 / 03',
    title: 'PROJECTS',
    displayTitle: 'Projects',
    subtitle: 'Agentic AI & Diplomatic Intelligence',
    image: '/images/home-about.jpg',
    colors: ['#DCEBFA', '#7BA8D9', '#3E6FA8', '#1F4473'],
    watermark: 'PORTFOLIO',
  },
  {
    id: 'skills',
    indexLabel: '03 / 03',
    title: 'SKILLS',
    displayTitle: 'Skills',
    subtitle: 'Policy, AI Agents & Web Engineering',
    image: '/images/home-skills.jpg',
    fit: 'contain',
    colors: ['#D8D8D8', '#787878', '#262626', '#0A0A0A'],
    watermark: 'CAPABILITIES',
  },
];

/**
 * Featured Projects (edit repo URLs or news platforms anytime).
 */
export const PROJECTS = [
  {
    id: 'geopolitical-news-ai',
    number: '01',
    title: 'Geopulse — Geopolitic Situation Deck',
    category: 'AI Agent · News Intelligence',
    year: '2026',
    image: '/images/project-geopolitics.jpg',
    video: '/videos/geopulse-demo.mp4',
    colors: ['#EFF5F9', '#C8D8E6', '#8DA7BF', '#526C82'],
    summary:
      'An autonomous geopolitical news screening and synthesis agent connected via LLM API integration. It filters high-signal global affairs and macro headlines across four major news outlets—CNBC, CNN, BBC News, and Yahoo Finance—distilling noise into concise, structured executive briefings.',
    highlights: [
      'Multi-source ingestion across CNBC, CNN, BBC News, and Yahoo Finance',
      'LLM API integration for automated filtering and editorial summarization',
      'Structured signal extraction tailored for geopolitical & macro-market monitoring',
    ],
    tags: ['AI Agent', 'LLM API Integration', 'Geopolitics', 'Python'],
    link: 'https://github.com/galihtfk/geoplitical_agentnews',
    linkLabel: 'View Geopulse on GitHub',
  },
  {
    id: 'multi-agent-diplomatic-simulator',
    number: '02',
    title: 'Multi-Agent Diplomatic Simulator',
    category: 'Multi-Agent System · Diplomacy',
    year: '2026',
    image: '/images/project-diplomacy.jpg',
    video: '/videos/diplomatic-demo.mp4',
    colors: ['#F4F1EA', '#DBD4C7', '#A9A295', '#68635A'],
    summary:
      'An interactive diplomatic negotiation environment driven by a multi-agent workflow and LLM API integrations. Users can step directly into a crisis or treaty scenario either as a lead Diplomat negotiating state interests or as an impartial Judge evaluating arguments and resolutions.',
    highlights: [
      'Dual playable perspectives: Negotiating Diplomat or Presiding Judge / Arbitrator',
      'Multi-agent state actors with distinct strategic mandates and memory',
      'Powered by custom LLM API integrations for controllable reasoning behavior',
    ],
    tags: ['Multi-Agent', 'LLM Workflows', 'Diplomacy', 'Simulation'],
    link: 'https://github.com/galihtfk/multiagent-diplomatic-simulator',
    linkLabel: 'View Multi-Agent Diplomatic Simulator on GitHub',
  },
  {
    id: 'personal-intelligence-ecosystem',
    number: '03',
    title: 'Personal Intelligence Agent (Hermes × VPS)',
    category: 'Autonomous Infrastructure · Daily Ops',
    year: '2026',
    image: '/images/project-hermes.jpg',
    video: '/videos/hermes-demo.mp4',
    colors: ['#F0F3F6', '#D1D9E0', '#9AA7B5', '#5C6976'],
    summary:
      'A personal always-on agentic stack orchestrated via Hermes Agent running on a dedicated VPS alongside Muse and Antigravity—delivering continuous daily intelligence across International Relations, global equity markets, and digital assets.',
    highlights: [
      '24/7 VPS-hosted Hermes Agent workflow integrated with Muse and Antigravity',
      'Cross-domain briefings linking geopolitics, equity markets, and crypto liquidity',
    ],
    tags: ['Hermes Agent', 'VPS', 'Muse', 'Antigravity', 'Markets & IR'],
    link: null,
    linkLabel: '',
  },
];

/**
 * Structured Skills & Credentials Matrix.
 */
export const SKILL_PILLARS = [
  {
    number: '01',
    title: 'International Relations & Policy',
    lead: 'Analytical grounding in diplomacy, global governance, and geopolitical risk.',
    items: [
      'Geopolitical & Strategic Risk Analysis',
      'Diplomacy, Negotiation & Foreign Policy',
      'International Political Economy (IPE)',
      'Global Macro, Equity & Crypto Context',
      'Policy Research & Executive Briefing',
    ],
  },
  {
    number: '02',
    title: 'AI Agents & LLM Systems',
    lead: 'Designing autonomous workflows that turn fragmented global data into clarity.',
    items: [
      'Agentic AI Architecture & Prompt Engineering',
      'Multi-Agent Simulation & Orchestration',
      'Custom LLM Endpoint Integration',
      'Hermes Agent (VPS Deployment & Ops)',
      'Muse & Antigravity Daily AI Workflows',
    ],
  },
  {
    number: '03',
    title: 'Applied AI & Web Tooling',
    lead: 'Practical tooling, scripting fundamentals, and web deployment to turn ideas into working prototypes.',
    items: [
      'Python (Agentic & Scripting Fundamentals)',
      'JavaScript (ES6+) & React Library',
      'Data Analysis & Structured Synthesis',
      'Cloudflare Deployment & Custom Nameserver DNS',
      'Git & GitHub Version Control',
    ],
  },
];

export const CREDENTIALS = [
  {
    year: 'Degree',
    title: 'International Relations',
    issuer: 'Universitas Muhammadiyah Yogyakarta (UMY)',
    detail: 'Focus on international diplomacy, geopolitical dynamics, and global political economy.',
  },
  {
    year: 'Certificate',
    title: 'Python Agentic',
    issuer: 'Certification',
    detail: 'Building tool-using AI agents, structured reasoning pipelines, and automated Python workflows.',
  },
  {
    year: 'Certificate',
    title: 'Intro to Data Analyst',
    issuer: 'Certification',
    detail: 'Foundational data exploration, quantitative reasoning, and insight presentation.',
  },
];

export const STACK_LOGOS = [
  { name: 'Hermes Agent', src: '/images/logos/hermes-agent.png' },
  { name: 'Muse', src: '/images/logos/muse.jpg' },
  { name: 'Antigravity', src: '/images/logos/antigravity.png' },
  { name: 'OpenClaw', src: '/images/logos/openclaw.png' },
  { name: 'Codex', src: '/images/logos/codex.png' },
  { name: 'Python', src: '/images/logos/python.png' },
  { name: 'JavaScript', src: '/images/logos/JavaScript.png' },
  { name: 'VS Code', src: '/images/logos/vs-code.png' },
];

export const CONTACT_LINKS = [
  {
    id: 'email',
    label: 'Email',
    value: PROFILE.email,
    action: 'copy',
    hint: 'Copy to clipboard',
    copiedHint: 'Email copied',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    value: 'galih-taufik-akbar',
    href: PROFILE.linkedin,
    action: 'external',
  },
  {
    id: 'github',
    label: 'GitHub',
    value: 'github.com/galihtfk',
    href: PROFILE.github,
    action: 'external',
  },
];
