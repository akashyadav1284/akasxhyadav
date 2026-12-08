const GITHUB_USERNAME = 'akashyadav1284';
const LEETCODE_USERNAME = 'akashyadav1284';
const CACHE_KEY = 'akash_aquarium_live_stats_v1';

function readCachedStats() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeCachedStats(stats) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ ...stats, updatedAt: Date.now() }));
  } catch {
    // Ignore storage quota errors
  }
}

async function fetchGitHubCommits() {
  // Primary: CORS-enabled GitHub contributions total across all active years
  try {
    const res = await fetch(
      `https://github-contributions-api.jogruber.de/v4/${GITHUB_USERNAME}`,
      { signal: AbortSignal.timeout(6000) }
    );
    if (res.ok) {
      const data = await res.json();
      if (data && data.total && typeof data.total === 'object') {
        const total = Object.values(data.total).reduce(
          (sum, count) => sum + (Number(count) || 0),
          0
        );
        if (total > 0) return total;
      }
    }
  } catch {
    // Fall through to GitHub Search Commits API
  }

  // Fallback: Official GitHub REST API commit search
  const fallbackRes = await fetch(
    `https://api.github.com/search/commits?q=author:${GITHUB_USERNAME}`,
    {
      headers: { Accept: 'application/vnd.github+json' },
      signal: AbortSignal.timeout(6000),
    }
  );
  if (!fallbackRes.ok) throw new Error('GitHub stats unavailable');
  const fallbackData = await fallbackRes.json();
  if (typeof fallbackData.total_count === 'number') {
    return fallbackData.total_count;
  }
  throw new Error('Invalid GitHub payload');
}

async function fetchLeetCodeSolved() {
  // Primary: CORS-enabled LeetCode stats endpoint
  try {
    const res = await fetch(
      `https://leetcode-api-faisalshohag.vercel.app/${LEETCODE_USERNAME}`,
      { signal: AbortSignal.timeout(6000) }
    );
    if (res.ok) {
      const data = await res.json();
      if (typeof data.totalSolved === 'number') {
        return data.totalSolved;
      }
    }
  } catch {
    // Fall through to secondary endpoint
  }

  // Fallback: Alfa LeetCode API
  const fallbackRes = await fetch(
    `https://alfa-leetcode-api.onrender.com/${LEETCODE_USERNAME}/solved`,
    { signal: AbortSignal.timeout(6000) }
  );
  if (!fallbackRes.ok) throw new Error('LeetCode stats unavailable');
  const fallbackData = await fallbackRes.json();
  if (typeof fallbackData.solvedProblem === 'number') {
    return fallbackData.solvedProblem;
  }
  throw new Error('Invalid LeetCode payload');
}

/**
 * Fetches real-time GitHub commits and LeetCode solved questions for @akashyadav1284,
 * falling back to cached values if offline or rate-limited.
 */
export async function loadLiveDeveloperStats({ onGitHub, onLeetCode }) {
  const cached = readCachedStats() || {};

  if (typeof cached.githubCommits === 'number') {
    onGitHub?.(cached.githubCommits);
  }
  if (typeof cached.leetcodeSolved === 'number') {
    onLeetCode?.(cached.leetcodeSolved);
  }

  const nextCache = { ...cached };

  await Promise.all([
    fetchGitHubCommits()
      .then((count) => {
        nextCache.githubCommits = count;
        onGitHub?.(count);
      })
      .catch(() => {
        if (typeof nextCache.githubCommits !== 'number') {
          onGitHub?.(null);
        }
      }),
    fetchLeetCodeSolved()
      .then((count) => {
        nextCache.leetcodeSolved = count;
        onLeetCode?.(count);
      })
      .catch(() => {
        if (typeof nextCache.leetcodeSolved !== 'number') {
          onLeetCode?.(null);
        }
      }),
  ]);

  writeCachedStats(nextCache);
}
