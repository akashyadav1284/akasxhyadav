/**
 * Official coloured technology SVG icons and clean editable archival image slot helper
 * (no fabricated screenshots or fake mockup dashboards).
 */

export const JOURNAL_TECH_ICONS = {
  react: {
    label: 'React',
    tint: 'rgba(0, 216, 255, 0.14)',
    svg: `<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="2.2" fill="#00D8FF"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="#087EA4" stroke-width="1.5"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)" stroke="#00D8FF" stroke-width="1.5"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(120 12 12)" stroke="#087EA4" stroke-width="1.5"/></svg>`,
  },
  nextjs: {
    label: 'Next.js',
    tint: 'rgba(22, 21, 19, 0.08)',
    svg: `<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9.5" fill="#161513"/><path d="M8.5 16.2V8.2l8.5 10.5M15.5 8.2v5" stroke="#FCF8ED" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  },
  typescript: {
    label: 'TypeScript',
    tint: 'rgba(49, 120, 198, 0.14)',
    svg: `<svg viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="18" height="18" rx="3" fill="#3178C6"/><path d="M7 11.5h5M9.5 11.5v6M17.2 12.2c-.8-.6-2.4-.5-2.6.7-.2 1.2 2.8 1.2 2.6 2.9-.2 1.1-1.9 1.3-2.9.6" stroke="#FFF" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  },
  javascript: {
    label: 'JavaScript',
    tint: 'rgba(247, 223, 30, 0.25)',
    svg: `<svg viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="18" height="18" rx="3" fill="#F7DF1E"/><path d="M10.5 11.5v4.8c0 1.4-1.5 1.8-2.5 1.1M17 12c-.7-.5-2.1-.4-2.2.6-.1 1.1 2.4 1.1 2.2 2.6-.1 1-1.6 1.2-2.5.6" stroke="#161513" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  },
  html: {
    label: 'HTML',
    tint: 'rgba(227, 79, 38, 0.14)',
    svg: `<svg viewBox="0 0 24 24" fill="none"><path d="M4 3.5l1.4 15.2L12 20.8l6.6-2.1L20 3.5H4z" fill="#E34F26"/><path d="M8.5 8.5h7l-.3 2.5H9.1l.3 2.5h5.5l-.4 3.5-2.5.7-2.5-.7-.2-1.8" stroke="#FFF" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  },
  css: {
    label: 'CSS',
    tint: 'rgba(21, 114, 182, 0.14)',
    svg: `<svg viewBox="0 0 24 24" fill="none"><path d="M4 3.5l1.4 15.2L12 20.8l6.6-2.1L20 3.5H4z" fill="#1572B6"/><path d="M8.5 8.5h7l-.5 5.2-3 .8-3-.8-.2-2" stroke="#FFF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  },
  tailwind: {
    label: 'Tailwind',
    tint: 'rgba(56, 189, 248, 0.15)',
    svg: `<svg viewBox="0 0 24 24" fill="none"><path d="M6 10.5c1-2.8 2.8-4 5.2-3.5 1.6.3 2.5 1.6 3.7 2.2 1.2.6 2.5.4 3.6-1.2-1 2.8-2.8 4-5.2 3.5-1.6-.3-2.5-1.6-3.7-2.2-1.2-.6-2.5-.4-3.6 1.2zm-2 5.5c1-2.8 2.8-4 5.2-3.5 1.6.3 2.5 1.6 3.7 2.2 1.2.6 2.5.4 3.6-1.2-1 2.8-2.8 4-5.2 3.5-1.6-.3-2.5-1.6-3.7-2.2-1.2-.6-2.5-.4-3.6 1.2z" fill="#06B6D4"/></svg>`,
  },
  framer: {
    label: 'Framer',
    tint: 'rgba(139, 92, 246, 0.14)',
    svg: `<svg viewBox="0 0 24 24" fill="none"><path d="M5 4h14v6H12L5 4zm0 6h7l7 6H5v-6zm0 6h7v5l-7-5z" fill="#8B5CF6"/></svg>`,
  },
  vite: {
    label: 'Vite',
    tint: 'rgba(189, 52, 254, 0.14)',
    svg: `<svg viewBox="0 0 24 24" fill="none"><path d="M20.5 5.2L12.6 19.6a.7.7 0 0 1-1.2 0L3.5 5.2a.7.7 0 0 1 .7-1l7.8 1.5 7.8-1.5a.7.7 0 0 1 .7 1z" fill="#646CFF"/><path d="M13.8 3.5l-4.2 1.1 1.6 5-2 .6 3.4 5.6 1-4.8 1.9-.6-1.7-6.9z" fill="#FFC83D"/></svg>`,
  },
  zustand: {
    label: 'Zustand',
    tint: 'rgba(120, 80, 50, 0.14)',
    svg: `<svg viewBox="0 0 24 24" fill="none"><circle cx="8" cy="7.5" r="2.2" fill="#785032"/><circle cx="16" cy="7.5" r="2.2" fill="#785032"/><circle cx="12" cy="13.5" r="6" fill="#9A6B46"/><circle cx="10.2" cy="12.5" r=".9" fill="#FFF"/><circle cx="13.8" cy="12.5" r=".9" fill="#FFF"/><ellipse cx="12" cy="15" rx="2.2" ry="1.4" fill="#FCF8ED"/></svg>`,
  },
  nodejs: {
    label: 'Node.js',
    tint: 'rgba(51, 153, 51, 0.14)',
    svg: `<svg viewBox="0 0 24 24" fill="none"><path d="M12 2.5l8.2 4.75v9.5L12 21.5l-8.2-4.75v-9.5L12 2.5z" fill="#5FA04E"/><path d="M9 15.5V8.7l6 6.6V8.5" stroke="#FFF" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  },
  express: {
    label: 'Express.js',
    tint: 'rgba(22, 21, 19, 0.09)',
    svg: `<svg viewBox="0 0 24 24" fill="none"><rect x="3" y="5" width="18" height="14" rx="4" fill="#1F2421"/><path d="M6.8 14.5l3-5m0 5l-3-5M12.5 9.5h4.2M12.5 12h3.4M12.5 14.5h4.2" stroke="#FCF8ED" stroke-width="1.4" stroke-linecap="round"/></svg>`,
  },
  mongodb: {
    label: 'MongoDB',
    tint: 'rgba(19, 170, 82, 0.14)',
    svg: `<svg viewBox="0 0 24 24" fill="none"><path d="M12 2.5c-2.6 3.1-4.8 6.4-4.8 10.1 0 3.4 2 6.1 4.8 7.4V2.5z" fill="#13AA52"/><path d="M12 2.5v17.5c2.8-1.3 4.8-4 4.8-7.4 0-3.7-2.2-7-4.8-10.1z" fill="#00ED64"/><path d="M12 19v3.2" stroke="#116149" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  },
  postgres: {
    label: 'PostgreSQL',
    tint: 'rgba(51, 103, 145, 0.14)',
    svg: `<svg viewBox="0 0 24 24" fill="none"><ellipse cx="12" cy="6.2" rx="7.2" ry="2.8" fill="#336791"/><path d="M4.8 6.2v5.4c0 1.6 3.2 2.8 7.2 2.8s7.2-1.2 7.2-2.8V6.2" stroke="#336791" stroke-width="1.6"/><path d="M4.8 11.6v5.6c0 1.6 3.2 2.8 7.2 2.8s7.2-1.2 7.2-2.8v-5.6" stroke="#336791" stroke-width="1.6"/></svg>`,
  },
  mysql: {
    label: 'MySQL',
    tint: 'rgba(0, 117, 143, 0.14)',
    svg: `<svg viewBox="0 0 24 24" fill="none"><path d="M4 16c2-5 6.5-8.5 11.5-8.5 2.5 0 4 1.2 4.5 2.8-2 0-3.2 1.2-4 3 1.5.5 2.5 1.8 2.5 3.2H4z" fill="#00758F"/><circle cx="14.5" cy="10.2" r="1" fill="#F29111"/></svg>`,
  },
  python: {
    label: 'Python',
    tint: 'rgba(55, 118, 171, 0.14)',
    svg: `<svg viewBox="0 0 24 24" fill="none"><path d="M11.9 3C8.5 3 8.7 4.5 8.7 4.5v2.2h3.5v.8H6.8S4 7.2 4 11.4c0 4.2 2.4 4.1 2.4 4.1H8v-2s-.1-2.4 2.4-2.4h4.1s2.3.1 2.3-2.2V5.3S17.1 3 11.9 3z" fill="#3776AB"/><path d="M12.1 21c3.4 0 3.2-1.5 3.2-1.5v-2.2h-3.5v-.8h5.4s2.8.3 2.8-3.9c0-4.2-2.4-4.1-2.4-4.1H16v2s.1 2.4-2.4 2.4H9.5S7.2 12.8 7.2 15.1v3.6S6.9 21 12.1 21z" fill="#FFD43B"/></svg>`,
  },
  fastapi: {
    label: 'FastAPI',
    tint: 'rgba(0, 150, 136, 0.14)',
    svg: `<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9.5" fill="#009688"/><path d="M13 5L7.5 13H12l-1 6 5.5-8H12l1-6z" fill="#FFF"/></svg>`,
  },
  flask: {
    label: 'Flask',
    tint: 'rgba(22, 21, 19, 0.09)',
    svg: `<svg viewBox="0 0 24 24" fill="none"><path d="M9.5 4h5v3.2l4 8.5c.6 1.2-.3 2.8-1.7 2.8H7.2c-1.4 0-2.3-1.6-1.7-2.8l4-8.5V4z" stroke="#161513" stroke-width="1.6" fill="#E2E8F0"/><path d="M7.5 14h9l1 2.2H6.5L7.5 14z" fill="#0EA5E9"/></svg>`,
  },
  vercel: {
    label: 'Vercel',
    tint: 'rgba(22, 21, 19, 0.08)',
    svg: `<svg viewBox="0 0 24 24" fill="none"><polygon points="12,4 21,19 3,19" fill="#161513"/></svg>`,
  },
  render: {
    label: 'Render',
    tint: 'rgba(70, 227, 183, 0.18)',
    svg: `<svg viewBox="0 0 24 24" fill="none"><rect x="4" y="4" width="16" height="16" rx="4" fill="#111827"/><path d="M8 16V8h5a3 3 0 0 1 0 6H8m5 0l3 2" stroke="#46E3B7" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  },
  razorpay: {
    label: 'Razorpay',
    tint: 'rgba(51, 149, 255, 0.14)',
    svg: `<svg viewBox="0 0 24 24" fill="none"><path d="M13.5 3.5L7 19.5h4.2l2.3-5.8L18 3.5h-4.5z" fill="#3395FF"/><path d="M6.5 14l-2 5.5H8l2-5.5H6.5z" fill="#072654"/></svg>`,
  },
  redis: {
    label: 'Redis',
    tint: 'rgba(220, 56, 45, 0.14)',
    svg: `<svg viewBox="0 0 24 24" fill="none"><polygon points="12,4 20,8 12,12 4,8" fill="#DC382D"/><path d="M4 12l8 4 8-4M4 16l8 4 8-4" stroke="#A41E11" stroke-width="1.7" stroke-linejoin="round"/></svg>`,
  },
  celery: {
    label: 'Celery',
    tint: 'rgba(55, 129, 74, 0.15)',
    svg: `<svg viewBox="0 0 24 24" fill="none"><rect x="4" y="4" width="16" height="16" rx="4" fill="#37814A"/><path d="M14.5 9.2A3.6 3.6 0 1 0 14.5 14.8" stroke="#D1FAE5" stroke-width="2" stroke-linecap="round"/></svg>`,
  },
  faiss: {
    label: 'FAISS',
    tint: 'rgba(6, 104, 225, 0.13)',
    svg: `<svg viewBox="0 0 24 24" fill="none"><polygon points="12,3 20,7.5 20,16.5 12,21 4,16.5 4,7.5" fill="#EDE9FE" stroke="#65A30D" stroke-width="1.6"/><polygon points="12,7 16.5,9.6 16.5,14.4 12,17 7.5,14.4 7.5,9.6" fill="#0668E1"/></svg>`,
  },
  resnet: {
    label: 'ResNet-50',
    tint: 'rgba(238, 76, 44, 0.14)',
    svg: `<svg viewBox="0 0 24 24" fill="none"><circle cx="6" cy="12" r="2.2" fill="#EE4C2C"/><circle cx="12" cy="7" r="2.2" fill="#EE4C2C"/><circle cx="12" cy="17" r="2.2" fill="#EE4C2C"/><circle cx="18" cy="12" r="2.2" fill="#65A30D"/><path d="M8 11l2.2-2.6M8 13l2.2 2.6M13.8 8.4L16.2 11M13.8 15.6L16.2 13" stroke="#1F2421" stroke-width="1.3"/></svg>`,
  },
  clip: {
    label: 'CLIP',
    tint: 'rgba(16, 163, 127, 0.15)',
    svg: `<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8.5" stroke="#10A37F" stroke-width="1.8"/><rect x="8.5" y="8.5" width="7" height="7" rx="1.5" fill="#10A37F"/></svg>`,
  },
  opencv: {
    label: 'OpenCV',
    tint: 'rgba(92, 138, 255, 0.14)',
    svg: `<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="6.5" r="3" fill="#FF2B2B"/><circle cx="7" cy="15.5" r="3" fill="#22C55E"/><circle cx="17" cy="15.5" r="3" fill="#2563EB"/></svg>`,
  },
  docker: {
    label: 'Docker',
    tint: 'rgba(36, 150, 237, 0.14)',
    svg: `<svg viewBox="0 0 24 24" fill="none"><path d="M3 13.5h15.2c1.1 0 2-.7 2.4-1.6-.6-.4-1.3-.5-2-.3-.2-.8-.8-1.5-1.6-1.8-.3.9-.2 1.8.3 2.5H3.3c-.2.4-.3.8-.3 1.2z" fill="#2496ED"/><path d="M3 13.5c0 4 3 6.8 7.5 6.8 4.4 0 7.6-2.5 8.8-6.8H3z" fill="#2496ED"/><rect x="5.5" y="9.8" width="2.4" height="2.4" fill="#1D63ED"/><rect x="8.5" y="9.8" width="2.4" height="2.4" fill="#2496ED"/><rect x="11.5" y="9.8" width="2.4" height="2.4" fill="#1D63ED"/></svg>`,
  },
  websockets: {
    label: 'WebSockets',
    tint: 'rgba(109, 40, 217, 0.14)',
    svg: `<svg viewBox="0 0 24 24" fill="none"><path d="M5 9l4-4 4 4M19 15l-4 4-4-4M9 5v10M15 9v10" stroke="#6D28D9" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  },
  socketio: {
    label: 'Socket.IO',
    tint: 'rgba(22, 21, 19, 0.08)',
    svg: `<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="#161513" stroke-width="1.8"/><path d="M12.5 6.5l-4 6h4l-1 5 4-6h-4l1-5z" fill="#161513"/></svg>`,
  },
  esp32: {
    label: 'ESP32',
    tint: 'rgba(220, 38, 38, 0.13)',
    svg: `<svg viewBox="0 0 24 24" fill="none"><rect x="6" y="6" width="12" height="12" rx="2" fill="#0EA5E9" stroke="#6D28D9" stroke-width="1.5"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3" stroke="#161513" stroke-width="1.5" stroke-linecap="round"/><rect x="9" y="9" width="6" height="6" rx="1" fill="#FCF8ED"/></svg>`,
  },
  sklearn: {
    label: 'Scikit-learn',
    tint: 'rgba(247, 147, 30, 0.16)',
    svg: `<svg viewBox="0 0 24 24" fill="none"><circle cx="9.5" cy="13" r="5" fill="#F7931E"/><circle cx="15.5" cy="10.5" r="4.2" fill="#3499CD" opacity="0.9"/></svg>`,
  },
  snort: {
    label: 'Snort IDS',
    tint: 'rgba(220, 38, 38, 0.15)',
    svg: `<svg viewBox="0 0 24 24" fill="none"><path d="M12 3L4.5 6v5.5c0 4.6 3.2 8.7 7.5 10 4.3-1.3 7.5-5.4 7.5-10V6L12 3z" fill="#DC2626"/><path d="M9 12h6M12 9v6" stroke="#FFF" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  },
  xgboost: {
    label: 'XGBoost',
    tint: 'rgba(249, 115, 22, 0.15)',
    svg: `<svg viewBox="0 0 24 24" fill="none"><path d="M5 17l4.5-6 3.5 3.5 6-8.5" stroke="#F97316" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="19" cy="6" r="2.2" fill="#1D4ED8"/></svg>`,
  },
  randomforest: {
    label: 'Random Forest',
    tint: 'rgba(22, 163, 74, 0.15)',
    svg: `<svg viewBox="0 0 24 24" fill="none"><polygon points="12,3 17,11 7,11" fill="#22C55E"/><polygon points="8,10 13,17 3,17" fill="#16A34A"/><polygon points="16,10 21,17 11,17" fill="#15803D"/><path d="M12 17v4" stroke="#78350F" stroke-width="2"/></svg>`,
  },
  logreg: {
    label: 'Logistic Reg.',
    tint: 'rgba(217, 155, 0, 0.18)',
    svg: `<svg viewBox="0 0 24 24" fill="none"><path d="M4 18c4 0 5.5-12 16-12" stroke="#D99B00" stroke-width="2.2" stroke-linecap="round"/><line x1="4" y1="12" x2="20" y2="12" stroke="#161513" stroke-dasharray="2 2" stroke-width="1.2"/></svg>`,
  },
  jwt: {
    label: 'JWT',
    tint: 'rgba(214, 58, 255, 0.14)',
    svg: `<svg viewBox="0 0 24 24" fill="none"><path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9" stroke="#D63AFF" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="12" r="2.5" fill="#00F2E6"/></svg>`,
  },
  bs4: {
    label: 'BeautifulSoup',
    tint: 'rgba(37, 99, 235, 0.14)',
    svg: `<svg viewBox="0 0 24 24" fill="none"><path d="M5 12h14c0 4.5-3 7.5-7 7.5S5 16.5 5 12z" fill="#2563EB"/><path d="M8 9c0-1.5 1-2 1-3M12 9c0-1.5 1-2 1-3M16 9c0-1.5 1-2 1-3" stroke="#2563EB" stroke-width="1.5" stroke-linecap="round"/></svg>`,
  },
  tfidf: {
    label: 'TF-IDF',
    tint: 'rgba(79, 70, 229, 0.14)',
    svg: `<svg viewBox="0 0 24 24" fill="none"><rect x="4" y="13" width="3.5" height="6" rx="1" fill="#4F46E5"/><rect x="10.2" y="8" width="3.5" height="11" rx="1" fill="#2563EB"/><rect x="16.5" y="4.5" width="3.5" height="14.5" rx="1" fill="#0EA5E9"/></svg>`,
  },
  threejs: {
    label: 'Three.js',
    tint: 'rgba(22, 21, 19, 0.08)',
    svg: `<svg viewBox="0 0 24 24" fill="none"><polygon points="5,5 19,9 9,19" stroke="#161513" stroke-width="1.7" fill="#4F46E5" fill-opacity="0.16"/><polygon points="9.5,9.5 14.5,11 11,14.5" fill="#161513"/></svg>`,
  },
};

/**
 * Renders an honest, editorial editable image slot (no fake fabricated screenshots).
 */
export function buildEditableImageSlotHTML(proj, slotKind = 'main') {
  const accent = proj.accentColor || '#FF5722';
  const secondary = proj.secondaryColor || '#161513';
  const folder = proj.assetFolder || `/assets/projects/${proj.slug}/`;
  const fileName = slotKind === 'secondary' ? 'detail.png' : 'main.png';
  const titleLabel = slotKind === 'secondary' ? 'SUPPORTING / DEVICE SLOT' : `PROJECT ${proj.number} · SCREENSHOT SLOT`;

  return `
    <div class="pj-edit-slot pj-edit-slot--${slotKind}" style="--slot-accent: ${accent}; --slot-secondary: ${secondary}">
      <div class="pj-slot-grid" aria-hidden="true"></div>
      <div class="pj-slot-swatches" aria-hidden="true">
        <span style="background: ${accent}"></span>
        <span style="background: ${secondary}"></span>
      </div>
      <div class="pj-slot-center">
        <span class="pj-slot-code">${titleLabel}</span>
        <span class="pj-slot-title">${proj.title}</span>
        <span class="pj-slot-path">${folder}${fileName}</span>
      </div>
    </div>
  `;
}
