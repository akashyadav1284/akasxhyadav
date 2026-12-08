/**
 * Centralized Project Data Configuration for "THE PROJECT JOURNAL — AKASH YADAV".
 * Assets folder structure under `public/assets/projects/<slug>/`:
 *   fleetcargex, sportshield, ai-anomaly, aegis, wavechat,
 *   veritas, campus-hub, crest, learnxpo
 *
 * Add actual screenshot paths (e.g. '/assets/projects/fleetcargex/main.png')
 * whenever ready; unset slots render clean archival placeholder frames.
 */

const pad2 = (n) => String(n).padStart(2, '0');

export const JOURNAL_THEME = {
  bgCream: '#F4EFE5',
  coverOrange: '#F45B28',
  paperIvory: '#FCF8ED',
  inkBlack: '#191919',
  butterYellow: '#EBD477',
  sageGreen: '#91A98A',
};

export const JOURNAL_DESK_META = {
  collectionTag: 'THE COLLECTION / 2026',
  headlineLines: ['IDEAS.', 'BUILT.', 'SHIPPED.'],
  supportingText:
    'Selected full-stack platforms, computer vision pipelines, cybersecurity consoles & embedded IoT telemetry by Akash Yadav.',
};

export const JOURNAL_INTRO = {
  eyebrow: 'PROLOGUE · THE PROJECT JOURNAL',
  title: 'SELECTED ENGINEERING & AI BUILDS',
  summary:
    'A structured magazine showcasing production web platforms, computer vision & ML pipelines, cybersecurity consoles, IoT hardware telemetry, and real-time systems.',
  hint: 'Click any entry in the Table of Contents, or turn pages sequentially via scroll, bookmarks, or arrows.',
};

const RAW_FEATURED_PROJECTS = [
  {
    id: 'fleetcargex',
    slug: 'fleetcargex',
    category: 'Logistics / Full-Stack Development',
    title: 'FleetCargex',
    description:
      'An on-demand cargo transportation and logistics platform connecting customers with transport providers.',
    features: [
      'Customer booking workflow',
      'Driver, truck and agency management',
      'Trip and booking management',
      'Revenue and ERP dashboard',
      'Authentication and Razorpay payments',
    ],
    techStack: ['react', 'nodejs', 'express', 'mongodb', 'vercel', 'render', 'razorpay'],
    status: 'Deployed Online',
    githubUrl: 'https://github.com/akashyadav1284/FleetCargex',
    liveUrl: 'https://www.fleetcargex.in/',
    accentColor: '#E85D04', // Industrial orange
    secondaryColor: '#14213D', // Navy blue
    bookmarkColor: '#E85D04',
    paletteSwatches: ['#E85D04', '#14213D', '#FCF8ED'],
    stageBg: '#F6EDE4',
    assetFolder: '/assets/projects/fleetcargex/',
    screenshotSrc: '/assets/projects/fleetcargex/promo-main.webp',
    secondaryScreenshotSrc: '/assets/projects/fleetcargex/promo-thumb.webp',
    visualKind: 'generated',
    secondaryVisualKind: 'generated',
    annotation: 'Multi-role logistics ERP · Booking, dispatch & Razorpay settlement',
    captionDetail: 'FleetCargex logistics & cargo corridor visual (3D promo).',
  },
  {
    id: 'sportshield',
    slug: 'sportshield',
    category: 'Artificial Intelligence / Computer Vision / IP Protection',
    title: 'SportShield AI',
    description:
      'An AI-powered sports media fingerprinting platform designed to identify potentially unauthorized copies of protected images and videos.',
    features: [
      'Image and video fingerprinting',
      'Perceptual hashing & CNN extraction',
      'CLIP embeddings & FAISS similarity search',
      'Video keyframe extraction',
      'Confidence scoring & severity tags',
      'Real-time alerts and DMCA management',
    ],
    techStack: [
      'react',
      'typescript',
      'fastapi',
      'python',
      'postgres',
      'redis',
      'celery',
      'faiss',
      'resnet',
      'clip',
      'opencv',
      'docker',
    ],
    status: '',
    githubUrl: 'https://github.com/akashyadav1284/Sportshield',
    liveUrl: '',
    accentColor: '#65A30D', // Lime green
    secondaryColor: '#1F2421', // Charcoal
    bookmarkColor: '#84CC16',
    paletteSwatches: ['#65A30D', '#1F2421', '#F8FAF5'],
    stageBg: '#EEF4E4',
    assetFolder: '/assets/projects/sportshield/',
    screenshotSrc: '/assets/projects/sportshield/promo-main.webp',
    secondaryScreenshotSrc: '/assets/projects/sportshield/promo-thumb.webp',
    visualKind: 'generated',
    secondaryVisualKind: 'generated',
    annotation: 'ResNet-50 + CLIP + FAISS vector pipeline · Async Celery workers',
    captionDetail: 'SportShield AI vision & biometric fingerprinting visual (3D promo).',
  },
  {
    id: 'ai-anomaly',
    slug: 'ai-anomaly',
    category: 'AI/ML / IoT / Research',
    title: 'AI-Based IoT Sensor Anomaly Detection',
    description:
      'A sensor anomaly detection system identifying unusual patterns in multivariate IoT telemetry, extended with physical ESP32 hardware integration.',
    features: [
      'Real-time sensor monitoring',
      'ML anomaly detection and evaluation',
      'WebSocket telemetry stream',
      'Analytical research dashboard',
      'Benchmarking and explainability',
      'Physical ESP32 hardware node',
    ],
    hardware: ['ESP32', 'DHT22', 'MPU6050', 'OLED Display'],
    techStack: ['python', 'fastapi', 'react', 'typescript', 'mongodb', 'websockets', 'docker', 'esp32'],
    status: 'Live + Hardware Node',
    githubUrl: 'https://github.com/akashyadav1284/AI-Anomaly',
    liveUrl: 'https://ai-anomaly.vercel.app/',
    accentColor: '#6D28D9', // Scientific violet
    secondaryColor: '#0EA5E9', // Sky blue
    bookmarkColor: '#7C3AED',
    paletteSwatches: ['#6D28D9', '#0EA5E9', '#EDE9FE'],
    stageBg: '#ECE9F8',
    assetFolder: '/assets/projects/ai-anomaly/',
    screenshotSrc: '/assets/projects/ai-anomaly/promo-main.webp',
    secondaryScreenshotSrc: '/assets/projects/ai-anomaly/promo-thumb.webp',
    visualKind: 'generated',
    secondaryVisualKind: 'generated',
    annotation: 'ESP32 + DHT22 + MPU6050 + OLED · Live WebSocket anomaly stream',
    captionDetail: 'ESP32 IoT sensor hardware & anomaly telemetry visual (3D promo).',
  },
  {
    id: 'aegis',
    slug: 'aegis',
    category: 'Cybersecurity / AI / Machine Learning',
    title: 'Aegis.SOC / DarkTrace',
    description:
      'An enterprise-style Security Operations Center platform for network threat detection, traffic monitoring and incident response.',
    features: [
      'Real-time network monitoring',
      'Global cyberattack visualization',
      'ML-based threat prediction',
      'IDS log monitoring & analytics',
      'Incident response workflow',
      'Firewall IP blocking & unblocking',
    ],
    techStack: [
      'nextjs',
      'react',
      'tailwind',
      'framer',
      'nodejs',
      'express',
      'socketio',
      'mongodb',
      'python',
      'flask',
      'sklearn',
      'snort',
    ],
    status: '',
    githubUrl: 'https://github.com/akashyadav1284/DarkTrace',
    liveUrl: '',
    accentColor: '#DC2626', // Signal red
    secondaryColor: '#475569', // Steel grey
    bookmarkColor: '#EF4444',
    paletteSwatches: ['#DC2626', '#475569', '#FFFFFF'],
    stageBg: '#F6EAEA',
    assetFolder: '/assets/projects/aegis/',
    screenshotSrc: '/assets/projects/aegis/promo-main.webp',
    secondaryScreenshotSrc: '/assets/projects/aegis/promo-thumb.webp',
    visualKind: 'generated',
    secondaryVisualKind: 'generated',
    annotation: 'Snort IDS + Scikit-learn threat scoring · Firewall response engine',
    captionDetail: 'Aegis.SOC cyber defense & network threat topology visual (3D promo).',
  },
  {
    id: 'wavechat',
    slug: 'wavechat',
    category: 'Full-Stack / Real-Time Communication',
    title: 'WaveChat',
    description:
      'A modern real-time messaging application featuring a responsive liquid-glass interface and unique ID discovery.',
    features: [
      'JWT authentication & WaveChat ID search',
      'Real-time messaging via Socket.IO',
      'Online/offline presence status',
      'Live typing indicators',
      'Delivery and seen receipts',
      'Image sharing & responsive UI',
    ],
    techStack: [
      'react',
      'vite',
      'tailwind',
      'framer',
      'nodejs',
      'express',
      'mongodb',
      'socketio',
      'jwt',
      'zustand',
    ],
    status: '',
    githubUrl: 'https://github.com/akashyadav1284/Wavechat',
    liveUrl: '',
    accentColor: '#0891B2', // Aqua cyan
    secondaryColor: '#1D4ED8', // Ocean blue
    bookmarkColor: '#06B6D4',
    paletteSwatches: ['#0891B2', '#1D4ED8', '#F8FAFC'],
    stageBg: '#E7F2F6',
    assetFolder: '/assets/projects/wavechat/',
    screenshotSrc: '/assets/projects/wavechat/promo-main.webp',
    secondaryScreenshotSrc: '/assets/projects/wavechat/promo-thumb.webp',
    visualKind: 'generated',
    secondaryVisualKind: 'generated',
    annotation: 'Socket.IO duplex events · Zustand state & liquid-glass UI',
    captionDetail: 'WaveChat liquid-glass real-time messaging concept (3D promo).',
  },
];

/**
 * Automatically numbers featured spreads and double-page folio pairs starting at P. 03–04.
 */
export const JOURNAL_PROJECTS = RAW_FEATURED_PROJECTS.map((proj, idx) => {
  const num = pad2(idx + 1);
  const leftPage = idx * 2 + 3;
  return {
    ...proj,
    number: num,
    leftPageNum: pad2(leftPage),
    rightPageNum: pad2(leftPage + 1),
    caption: `Fig. ${num} — ${proj.captionDetail}`,
  };
});

const ARCHIVE_ITEMS = [
  {
    id: 'veritas',
    slug: 'veritas',
    number: 'A1',
    title: 'Veritas Misinformation Detector',
    description:
      'ML-powered news analysis application with article text and URL analysis, content extraction, TF-IDF, PassiveAggressiveClassifier and confidence scoring.',
    techStack: ['python', 'flask', 'sklearn', 'bs4', 'tfidf', 'tailwind', 'html', 'javascript'],
    githubUrl: 'https://github.com/akashyadav1284/Veritas-Fact-Checker',
    liveUrl: '',
    accentColor: '#2563EB',
    assetFolder: '/assets/projects/veritas/',
    thumbnailSrc: '/assets/projects/veritas/promo-thumb.webp',
    visualKind: 'generated',
  },
  {
    id: 'campus-hub',
    slug: 'campus-hub',
    number: 'A2',
    title: 'Campus Super Hub / AI Fusion',
    description:
      'University dashboard integrating academic email summarization, actionable email information, mess menus, student exchange modules and database-backed campus services.',
    techStack: ['python', 'fastapi', 'mysql', 'html', 'css', 'javascript'],
    githubUrl: 'https://github.com/akashyadav1284/campus-Super-Hub',
    liveUrl: '',
    accentColor: '#D97706',
    assetFolder: '/assets/projects/campus-hub/',
    thumbnailSrc: '/assets/projects/campus-hub/promo-thumb.webp',
    visualKind: 'generated',
  },
  {
    id: 'crest',
    slug: 'crest',
    number: 'A3',
    title: 'CREST',
    description:
      'Interactive 3D website and dashboard for the CREST Club, inspired by futuristic AI mission-control interfaces.',
    techStack: ['react', 'nextjs', 'threejs'],
    githubUrl: 'https://github.com/akashyadav1284/Crest',
    liveUrl: '',
    accentColor: '#4F46E5',
    assetFolder: '/assets/projects/crest/',
    thumbnailSrc: '/assets/projects/crest/promo-thumb.webp',
    visualKind: 'generated',
  },
  {
    id: 'learnxpo',
    slug: 'learnxpo',
    number: 'A4',
    title: 'LearnXpo',
    description:
      'Student learning platform prototype featuring login, student dashboard, quizzes and an AI-assistant-style chat interface.',
    techStack: ['html', 'css', 'javascript'],
    githubUrl: 'https://github.com/akashyadav1284/LearnXpo--a-learing-platform',
    liveUrl: '',
    accentColor: '#059669',
    assetFolder: '/assets/projects/learnxpo/',
    thumbnailSrc: '/assets/projects/learnxpo/promo-thumb.webp',
    visualKind: 'generated',
  },
];

const archiveLeftPage = JOURNAL_PROJECTS.length * 2 + 3;

/**
 * Additional Projects Archive Chapter (recalculated dynamically after featured spreads)
 */
export const JOURNAL_ARCHIVE_CHAPTER = {
  id: 'additional-archive',
  number: pad2(JOURNAL_PROJECTS.length + 1),
  title: 'ADDITIONAL PROJECTS ARCHIVE',
  eyebrow: `ARCHIVE CHAPTER · ${pad2(ARCHIVE_ITEMS.length)} BUILDS`,
  accentColor: '#2028F5',
  stageBg: '#EFEBE2',
  leftPageNum: pad2(archiveLeftPage),
  rightPageNum: pad2(archiveLeftPage + 1),
  items: ARCHIVE_ITEMS,
};

const closingLeftPage = archiveLeftPage + 2;

export const JOURNAL_META = {
  title: 'THE PROJECT JOURNAL',
  author: 'AKASH YADAV',
  issue: 'VOL. 01 · PORTFOLIO',
  closingStatement: 'MORE TO COME.',
  closingLeftPageNum: pad2(closingLeftPage),
  closingRightPageNum: pad2(closingLeftPage + 1),
  closingNote:
    'Selected systems, applied AI tools & engineering experiments by Akash Yadav. Upcoming builds and case studies will extend this volume.',
};

/**
 * Computes live published build totals directly from published featured & archive entries.
 */
export function getPublishedProjectCounts() {
  const featuredPublished = JOURNAL_PROJECTS.length;
  const archivePublished = JOURNAL_ARCHIVE_CHAPTER.items.length;
  const totalPublished = featuredPublished + archivePublished;
  return {
    featuredPublished,
    archivePublished,
    totalPublished,
    buildsLabel: `${pad2(totalPublished)} BUILDS`,
    selectedBuildsLabel: `${pad2(totalPublished)} SELECTED BUILDS`,
    breakdownLabel: `${pad2(featuredPublished)} + ${pad2(archivePublished)} ARCHIVE`,
  };
}

/**
 * Selects three curated featured projects for the Right Desk Polaroid scatter.
 * Prioritizes projects that already have real screenshots, without ever generating fake UI plates.
 */
export function getDeskPolaroids() {
  const withShots = JOURNAL_PROJECTS.filter((p) => Boolean(p.screenshotSrc));
  const withoutShots = JOURNAL_PROJECTS.filter((p) => !p.screenshotSrc);
  const picked = [...withShots, ...withoutShots].slice(0, 3);
  const notes = {
    fleetcargex: 'live logistics ERP & Razorpay flow',
    sportshield: 'ResNet + CLIP vector detection',
    'ai-anomaly': 'ESP32 node + live WebSocket feed',
    aegis: 'Snort IDS + SOC threat scoring',
    wavechat: 'Socket.IO real-time liquid UI',
  };
  const tilts = [-5.5, 4.4, -3.6];
  return picked.map((proj, idx) => ({
    stepIndex: JOURNAL_PROJECTS.findIndex((p) => p.id === proj.id) + 2,
    id: proj.id,
    slug: proj.slug,
    number: proj.number,
    title: proj.title,
    note: notes[proj.id] || proj.annotation || proj.category,
    accentColor: proj.accentColor,
    assetFolder: proj.assetFolder,
    screenshotSrc: proj.screenshotSrc || '',
    visualKind: proj.visualKind || 'generated',
    tiltDeg: tilts[idx % tilts.length],
  }));
}
