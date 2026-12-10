import { createEmptyCodingCityState } from '../data/codingCityData.js';

const GITHUB_USERNAME = 'akashyadav1284';
const LEETCODE_USERNAME = 'akashyadav1284';
const CACHE_KEY = 'akash_aquarium_live_stats_v1';
const CITY_CACHE_KEY = 'akash_coding_city_real_v5';
const LEGACY_CACHE_KEYS = ['akash_coding_city_real_v4', 'akash_coding_city_real_v3', 'akash_coding_city_real_v2'];
const CLIENT_TTL_MS = 30 * 60 * 1000;
let inFlightCityStats = null;

function clearStaleCaches() {
  try {
    for (const k of LEGACY_CACHE_KEYS) {
      localStorage.removeItem(k);
    }
  } catch {
    // Ignore storage errors
  }
}

function isCitySnapshotComplete(cached) {
  const gh = cached?.github;
  const lc = cached?.leetcode;
  if (!gh || !lc) return false;
  return (
    typeof gh.repositories === 'number' &&
    typeof gh.followers === 'number' &&
    typeof gh.totalContributions === 'number' &&
    Array.isArray(gh.languages) &&
    gh.languages.length > 0 &&
    Array.isArray(gh.recentCommits) &&
    gh.recentCommits.length > 0 &&
    typeof lc.totalSolved === 'number' &&
    typeof lc.globalRanking === 'number' &&
    typeof lc.submissions === 'number' &&
    typeof lc.activeDays === 'number' &&
    Array.isArray(lc.languages) &&
    lc.languages.length > 0 &&
    Array.isArray(lc.heatmap) &&
    lc.heatmap.length > 0
  );
}

function readJsonCache(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeJsonCache(key, payload) {
  try {
    localStorage.setItem(key, JSON.stringify({ ...payload, updatedAt: Date.now() }));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Loads summary developer counts for 02 / About Me Aquarium cards.
 */
export async function loadLiveDeveloperStats({ onGitHub, onLeetCode }) {
  const cached = readJsonCache(CACHE_KEY) || {};
  if (typeof cached.githubCommits === 'number') onGitHub?.(cached.githubCommits);
  if (typeof cached.leetcodeSolved === 'number') onLeetCode?.(cached.leetcodeSolved);

  const nextCache = { ...cached };

  await Promise.all([
    fetch('/api/github', { signal: AbortSignal.timeout(7000) })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (typeof d?.totalContributions === 'number') {
          nextCache.githubCommits = d.totalContributions;
          onGitHub?.(d.totalContributions);
          return;
        }
        throw new Error('fallback');
      })
      .catch(async () => {
        try {
          const r = await fetch(`https://github-contributions-api.jogruber.de/v4/${GITHUB_USERNAME}`, {
            signal: AbortSignal.timeout(6000),
          });
          if (r.ok) {
            const j = await r.json();
            const sum = Object.values(j?.total || {}).reduce((a, b) => a + (Number(b) || 0), 0);
            if (sum > 0) {
              nextCache.githubCommits = sum;
              onGitHub?.(sum);
              return;
            }
          }
        } catch {
          // Ignore
        }
        if (typeof nextCache.githubCommits !== 'number') onGitHub?.(null);
      }),

    fetch('/api/leetcode', { signal: AbortSignal.timeout(7000) })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (typeof d?.totalSolved === 'number') {
          nextCache.leetcodeSolved = d.totalSolved;
          onLeetCode?.(d.totalSolved);
          return;
        }
        throw new Error('fallback');
      })
      .catch(async () => {
        try {
          const r = await fetch(`https://leetcode-api-faisalshohag.vercel.app/${LEETCODE_USERNAME}`, {
            signal: AbortSignal.timeout(6000),
          });
          if (r.ok) {
            const j = await r.json();
            if (typeof j.totalSolved === 'number') {
              nextCache.leetcodeSolved = j.totalSolved;
              onLeetCode?.(j.totalSolved);
              return;
            }
          }
        } catch {
          // Ignore
        }
        if (typeof nextCache.leetcodeSolved !== 'number') onLeetCode?.(null);
      }),
  ]);

  writeJsonCache(CACHE_KEY, nextCache);
}

/**
 * Fetches server-backed live GitHub & LeetCode telemetry for Coding City,
 * with clean localStorage caching and zero invented or error-broken states.
 */
export async function loadCodingCityStats() {
  clearStaleCaches();
  const cached = readJsonCache(CITY_CACHE_KEY);
  const cacheFresh =
    cached &&
    cached.updatedAt &&
    Date.now() - cached.updatedAt < CLIENT_TTL_MS &&
    isCitySnapshotComplete(cached);

  if (cacheFresh) {
    return {
      loading: false,
      github: cached.github,
      leetcode: cached.leetcode,
      syncedAt: cached.syncedAt || new Date(cached.updatedAt).toISOString(),
    };
  }

  if (inFlightCityStats) return inFlightCityStats;

  // If a partial/stale cache existed, ask the backend to force a fresh resolution
  const refreshSuffix = cached ? '?refresh=1' : '';

  inFlightCityStats = (async () => {
    const state = createEmptyCodingCityState();
    state.loading = false;
    const prevCache = cached || {};

  const ghTask = fetch(`/api/github${refreshSuffix}`, { signal: AbortSignal.timeout(12000) })
    .then((r) => (r.ok ? r.json() : null))
    .then((gh) => {
      if (!gh || gh.source === 'unavailable') throw new Error('GH unavailable');
      Object.assign(state.github, gh);
      state.github.sources = {
        contributions: typeof gh.totalContributions === 'number' ? 'live' : 'unavailable',
        restProfile: typeof gh.repositories === 'number' ? 'live' : 'unavailable',
      };
      prevCache.github = state.github;
    })
    .catch(async () => {
      // Static-preview fallback (if deployed without serverless routes)
      try {
        const [cRes, uRes, rRes] = await Promise.all([
          fetch(`https://github-contributions-api.jogruber.de/v4/${GITHUB_USERNAME}`, { signal: AbortSignal.timeout(6000) }).catch(() => null),
          fetch(`https://api.github.com/users/${GITHUB_USERNAME}`, { signal: AbortSignal.timeout(5000) }).catch(() => null),
          fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?per_page=100&sort=updated`, { signal: AbortSignal.timeout(5000) }).catch(() => null),
        ]);
        if (cRes && cRes.ok) {
          const d = await cRes.json();
          const sum = Object.values(d?.total || {}).reduce((a, b) => a + (Number(b) || 0), 0);
          state.github.totalContributions = sum;
          const byYear = {};
          (d?.contributions || []).forEach((c) => {
            const yr = c.date.slice(0, 4);
            if (!byYear[yr]) byYear[yr] = [];
            byYear[yr].push({ date: c.date, count: Number(c.count) || 0, level: Number(c.level) || 0 });
          });
          state.github.heatmapsByYear = byYear;
          state.github.sources.contributions = 'live';
        }
        if (uRes && uRes.ok) {
          const u = await uRes.json();
          if (typeof u.public_repos === 'number') state.github.repositories = u.public_repos;
          if (typeof u.followers === 'number') state.github.followers = u.followers;
          if (typeof u.following === 'number') state.github.following = u.following;
          if (u.name) state.github.profileName = u.name;
          state.github.sources.restProfile = 'live';
        }
        if (rRes && rRes.ok) {
          const repos = await rRes.json();
          if (Array.isArray(repos)) {
            const counts = {};
            let total = 0;
            let stars = 0;
            repos.forEach((r) => {
              stars += Number(r.stargazers_count) || 0;
              if (r.language) {
                counts[r.language] = (counts[r.language] || 0) + 1;
                total += 1;
              }
            });
            state.github.starsEarned = stars;
            if (total > 0) {
              state.github.languages = Object.entries(counts)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 6)
                .map(([name, count]) => ({ name, count, pct: Math.max(2, Math.round((count / total) * 100)), color: '#0F9D68' }));
            }
          }
        }
        if (state.github.sources.contributions === 'live' || state.github.sources.restProfile === 'live') {
          state.github.syncedAt = new Date().toISOString();
          return;
        }
      } catch {
        // Fall through to cached real snapshot
      }
      if (prevCache.github) {
        Object.assign(state.github, prevCache.github);
        state.github.sources = { contributions: 'cached', restProfile: 'cached' };
      } else {
        state.github.sources = { contributions: 'unavailable', restProfile: 'unavailable' };
      }
    });

  const lcTask = fetch(`/api/leetcode${refreshSuffix}`, { signal: AbortSignal.timeout(12000) })
    .then((r) => (r.ok ? r.json() : null))
    .then((lc) => {
      if (!lc || lc.source === 'unavailable') throw new Error('LC unavailable');
      Object.assign(state.leetcode, lc);
      prevCache.leetcode = state.leetcode;
    })
    .catch(async () => {
      try {
        const res = await fetch(`https://leetcode-api-faisalshohag.vercel.app/${LEETCODE_USERNAME}`, {
          signal: AbortSignal.timeout(6000),
        });
        if (res.ok) {
          const j = await res.json();
          if (typeof j.totalSolved === 'number') {
            state.leetcode.totalSolved = j.totalSolved;
            state.leetcode.totalAvailable = j.totalQuestions ?? null;
            state.leetcode.globalRanking = j.ranking > 0 ? j.ranking : null;
            state.leetcode.easy = { solved: j.easySolved ?? null, total: j.totalEasy ?? null, color: '#22A06B' };
            state.leetcode.medium = { solved: j.mediumSolved ?? null, total: j.totalMedium ?? null, color: '#E2A014' };
            state.leetcode.hard = { solved: j.hardSolved ?? null, total: j.totalHard ?? null, color: '#D94832' };
            const allSub = Array.isArray(j.totalSubmissions)
              ? j.totalSubmissions.find((s) => s.difficulty === 'All')
              : null;
            if (typeof allSub?.submissions === 'number') {
              state.leetcode.submissions = allSub.submissions;
            }
            if (j.submissionCalendar && typeof j.submissionCalendar === 'object') {
              const dayKeys = Object.entries(j.submissionCalendar)
                .filter(([, c]) => Number(c) > 0)
                .map(([s]) => Math.floor((Number(s) * 1000) / 86400000));
              state.leetcode.activeDays = new Set(dayKeys).size;
            }
            state.leetcode.source = 'live';
            state.leetcode.syncedAt = new Date().toISOString();
            return;
          }
        }
      } catch {
        // Fall through to cached real snapshot
      }
      if (prevCache.leetcode) {
        Object.assign(state.leetcode, prevCache.leetcode);
        state.leetcode.source = 'cached';
      } else {
        state.leetcode.source = 'unavailable';
      }
    });

    await Promise.all([ghTask, lcTask]);
    state.syncedAt = state.github.syncedAt || state.leetcode.syncedAt || new Date().toISOString();
    if (state.github.sources?.contributions !== 'unavailable' || state.leetcode.source !== 'unavailable') {
      writeJsonCache(CITY_CACHE_KEY, {
        github: state.github,
        leetcode: state.leetcode,
        syncedAt: state.syncedAt,
      });
    }
    return state;
  })().finally(() => {
    inFlightCityStats = null;
  });

  return inFlightCityStats;
}
