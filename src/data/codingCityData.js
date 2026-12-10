/**
 * Profile configuration and zero-fabrication baseline state for 05 / CODING CITY.
 * Dynamic values start as null until hydrated from real public API responses
 * via LiveStatsService.js — no synthetic or invented numbers are stored here.
 */

export const CODING_CITY_PROFILE = {
  name: 'Akash Yadav',
  username: 'akashyadav1284',
  tagline: 'Live coding ecosystem',
  githubUrl: 'https://github.com/akashyadav1284',
  leetcodeUrl: 'https://leetcode.com/u/akashyadav1284/',
  ghChartSvgUrl: 'https://ghchart.rshah.org/10b981/akashyadav1284',
};

export const LANGUAGE_COLORS = {
  JavaScript: '#F7DF1E',
  Python: '#38BDF8',
  TypeScript: '#60A5FA',
  'C++': '#A855F7',
  C: '#94A3B8',
  HTML: '#FB7185',
  CSS: '#38BDF8',
  Java: '#F59E0B',
  Shell: '#10B981',
  Jupyter: '#FB923C',
};

export function createEmptyCodingCityState() {
  return {
    loading: true,
    github: {
      profileName: CODING_CITY_PROFILE.name,
      username: CODING_CITY_PROFILE.username,
      repositories: null,
      followers: null,
      following: null,
      starsEarned: null,
      totalContributions: null,
      currentStreak: null,
      bestStreak: null,
      recentCommits30d: null,
      languages: null,
      recentCommits: null,
      heatmapsByYear: null,
      rateLimited: false,
      sources: {
        contributions: 'loading',
        restProfile: 'loading',
      },
    },
    leetcode: {
      username: CODING_CITY_PROFILE.username,
      totalSolved: null,
      totalAvailable: null,
      globalRanking: null,
      submissions: null,
      activeDays: null,
      bestStreak: null,
      mainLanguage: null,
      easy: { solved: null, total: null, color: '#22C55E' },
      medium: { solved: null, total: null, color: '#F59E0B' },
      hard: { solved: null, total: null, color: '#FF5033' },
      languages: null,
      heatmap: null,
      source: 'loading',
    },
  };
}

export const CITY_DISTRICTS_META = {
  overview: {
    id: 'overview',
    label: 'FULL METROPOLIS',
    badge: 'DUAL-DISTRICT TELEMETRY',
  },
  github: {
    id: 'github',
    label: 'GITHUB DISTRICT',
    badge: 'COMMIT FOUNDRY & REPO TOWERS',
    accent: '#10B981',
  },
  leetcode: {
    id: 'leetcode',
    label: 'LEETCODE DISTRICT',
    badge: 'ALGORITHMIC ARENA & SOLVER SPIRE',
    accent: '#FF5033',
  },
};
