const USERNAME = 'akashyadav1284';
const CACHE_TTL_MS = 30 * 60 * 1000;

const LANGUAGE_COLORS = {
  TypeScript: '#3178C6',
  JavaScript: '#EAB308',
  Python: '#2563EB',
  'C++': '#7C3AED',
  C: '#64748B',
  HTML: '#E11D48',
  CSS: '#0EA5E9',
  Java: '#D97706',
  Shell: '#0F9D68',
  Jupyter: '#EA580C',
};

let memoryCache = { data: null, cachedAt: 0, isComplete: false };
let inFlightPromise = null;

function isCompleteGitHubPayload(d) {
  return Boolean(
    d &&
      typeof d.repositories === 'number' &&
      typeof d.followers === 'number' &&
      typeof d.following === 'number' &&
      typeof d.totalContributions === 'number' &&
      typeof d.recentCommits30d === 'number' &&
      Array.isArray(d.languages) &&
      d.languages.length > 0 &&
      Array.isArray(d.recentCommits) &&
      d.recentCommits.length > 0 &&
      d.heatmapsByYear &&
      Object.keys(d.heatmapsByYear).length > 0
  );
}

function mergeGitHubPayloads(fresh, prev) {
  if (!prev) return fresh;
  const merged = { ...prev, ...fresh };
  const scalarFields = [
    'profileName',
    'repositories',
    'followers',
    'following',
    'starsEarned',
    'totalContributions',
    'currentStreak',
    'bestStreak',
    'recentCommits30d',
  ];
  for (const k of scalarFields) {
    if (fresh[k] === null || fresh[k] === undefined) {
      merged[k] = prev[k] ?? null;
    }
  }
  if (!Array.isArray(fresh.languages) || fresh.languages.length === 0) {
    merged.languages = prev.languages ?? null;
  }
  if (!Array.isArray(fresh.recentCommits) || fresh.recentCommits.length === 0) {
    merged.recentCommits = prev.recentCommits ?? null;
  }
  if (!fresh.heatmapsByYear || Object.keys(fresh.heatmapsByYear).length === 0) {
    merged.heatmapsByYear = prev.heatmapsByYear ?? null;
  }
  return merged;
}

function computeStreaks(sortedAsc) {
  if (!Array.isArray(sortedAsc) || sortedAsc.length === 0) {
    return { currentStreak: null, bestStreak: null };
  }
  let best = 0;
  let run = 0;
  for (let i = 0; i < sortedAsc.length; i++) {
    if ((sortedAsc[i].count || 0) > 0) {
      run += 1;
      if (run > best) best = run;
    } else {
      run = 0;
    }
  }
  let current = 0;
  const todayStr = new Date().toISOString().slice(0, 10);
  let idx = sortedAsc.length - 1;
  while (idx > 0 && sortedAsc[idx].date > todayStr) idx -= 1;
  if (idx > 0 && sortedAsc[idx].count === 0) idx -= 1;
  for (let i = idx; i >= 0; i--) {
    if ((sortedAsc[i].count || 0) > 0) current += 1;
    else break;
  }
  return { currentStreak: current, bestStreak: best };
}

function formatAgo(iso) {
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return '';
  const mins = Math.max(1, Math.round((Date.now() - ts) / 60000));
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.round(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return `${Math.round(days / 30)}mo ago`;
}

function extractRateLimit(res) {
  const limit = res.headers.get('x-ratelimit-limit');
  const remaining = res.headers.get('x-ratelimit-remaining');
  const reset = res.headers.get('x-ratelimit-reset');
  return {
    status: res.status,
    limit: limit !== null ? Number(limit) : null,
    remaining: remaining !== null ? Number(remaining) : null,
    resetIso: reset ? new Date(Number(reset) * 1000).toISOString() : null,
  };
}

/**
 * Authenticated GraphQL + REST path using GITHUB_TOKEN with full cursor pagination.
 */
async function fetchAuthenticatedGitHub(token, diagnostics) {
  const headers = {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
    'User-Agent': 'coding-city-portfolio',
  };

  let cursor = null;
  let hasNextPage = true;
  let profileMeta = null;
  let calendarWeeks = [];
  let totalContributions = null;
  const allRepos = [];
  let pageGuard = 0;

  while (hasNextPage && pageGuard < 5) {
    pageGuard += 1;
    const query = `
      query ($login: String!, $cursor: String, $includeHeader: Boolean!) {
        user(login: $login) {
          name @include(if: $includeHeader)
          login @include(if: $includeHeader)
          followers @include(if: $includeHeader) { totalCount }
          following @include(if: $includeHeader) { totalCount }
          contributionsCollection @include(if: $includeHeader) {
            contributionCalendar {
              totalContributions
              weeks {
                contributionDays {
                  date
                  contributionCount
                  contributionLevel
                }
              }
            }
          }
          repositories(
            privacy: PUBLIC,
            first: 50,
            after: $cursor,
            ownerAffiliations: OWNER,
            orderBy: { field: PUSHED_AT, direction: DESC }
          ) {
            totalCount
            pageInfo { hasNextPage endCursor }
            nodes {
              name
              nameWithOwner
              stargazerCount
              pushedAt
              primaryLanguage { name color }
              languages(first: 6, orderBy: { field: SIZE, direction: DESC }) {
                edges {
                  size
                  node { name color }
                }
              }
              defaultBranchRef {
                name
                target {
                  ... on Commit {
                    history(first: 3) {
                      nodes {
                        oid
                        messageHeadline
                        committedDate
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    `;

    const res = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        query,
        variables: { login: USERNAME, cursor, includeHeader: pageGuard === 1 },
      }),
      signal: AbortSignal.timeout(9000),
    });

    diagnostics.graphql = extractRateLimit(res);
    if (!res.ok) throw new Error(`GitHub GraphQL HTTP ${res.status}`);

    const json = await res.json();
    if (Array.isArray(json.errors) && json.errors.length > 0) {
      throw new Error(json.errors.map((e) => e.message).join('; '));
    }

    const user = json?.data?.user;
    if (!user) throw new Error('GitHub user not found');

    if (pageGuard === 1) {
      profileMeta = {
        name: user.name || 'Akash Yadav',
        login: user.login || USERNAME,
        followers: user.followers?.totalCount ?? null,
        following: user.following?.totalCount ?? null,
        totalRepos: user.repositories?.totalCount ?? null,
      };
      calendarWeeks = user.contributionsCollection?.contributionCalendar?.weeks || [];
      totalContributions = user.contributionsCollection?.contributionCalendar?.totalContributions ?? null;
    }

    const repoNodes = user.repositories?.nodes || [];
    allRepos.push(...repoNodes);

    hasNextPage = Boolean(user.repositories?.pageInfo?.hasNextPage);
    cursor = user.repositories?.pageInfo?.endCursor || null;
  }

  // Also fetch recent public REST events & direct user REST metadata for complete coverage
  let restCommits = [];
  try {
    const [uRes, evRes] = await Promise.all([
      fetch(`https://api.github.com/users/${USERNAME}`, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'User-Agent': 'coding-city-portfolio' },
        signal: AbortSignal.timeout(5000),
      }),
      fetch(`https://api.github.com/users/${USERNAME}/events/public?per_page=30`, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'User-Agent': 'coding-city-portfolio' },
        signal: AbortSignal.timeout(6000),
      }),
    ]);

    diagnostics.restUser = extractRateLimit(uRes);
    if (uRes.ok) {
      const uJson = await uRes.json();
      if (typeof uJson.public_repos === 'number') profileMeta.totalRepos = uJson.public_repos;
      if (typeof uJson.followers === 'number') profileMeta.followers = uJson.followers;
      if (typeof uJson.following === 'number') profileMeta.following = uJson.following;
      if (uJson.name) profileMeta.name = uJson.name;
    }

    diagnostics.restEvents = extractRateLimit(evRes);
    if (evRes.ok) {
      const events = await evRes.json();
      const headLookups = [];
      if (Array.isArray(events)) {
        events.forEach((ev) => {
          const shortRepo = ev.repo?.name || `${USERNAME}/repo`;
          const ago = formatAgo(ev.created_at);
          if (ev.type === 'PushEvent' && Array.isArray(ev.payload?.commits) && ev.payload.commits.length > 0) {
            ev.payload.commits.slice(0, 2).forEach((c) => {
              restCommits.push({
                repo: shortRepo,
                msg: c.message?.split('\n')[0] || 'Push commit',
                time: ago,
                branch: (ev.payload.ref || '').replace('refs/heads/', '') || 'main',
                hash: (c.sha || '').slice(0, 7),
              });
            });
          } else if (ev.type === 'PushEvent' && ev.payload?.head && headLookups.length < 4) {
            headLookups.push({
              repo: shortRepo,
              head: ev.payload.head,
              branch: (ev.payload.ref || '').replace('refs/heads/', '') || 'main',
              time: ago,
            });
          }
        });
      }
      if (restCommits.length === 0 && headLookups.length > 0) {
        const fetchedHeads = await Promise.all(
          headLookups.map(async (item) => {
            try {
              const cr = await fetch(`https://api.github.com/repos/${item.repo}/commits/${item.head}`, {
                headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'User-Agent': 'coding-city-portfolio' },
                signal: AbortSignal.timeout(4000),
              });
              if (!cr.ok) return null;
              const cj = await cr.json();
              return {
                repo: item.repo,
                msg: cj?.commit?.message?.split('\n')[0] || `Push to ${item.branch}`,
                time: item.time,
                branch: item.branch,
                hash: item.head.slice(0, 7),
              };
            } catch {
              return null;
            }
          })
        );
        restCommits.push(...fetchedHeads.filter(Boolean));
      }
    }
  } catch {
    // Non-fatal; GraphQL repo commit history covers commits cleanly
  }

  const levelMap = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };
  const days = [];
  calendarWeeks.forEach((w) => {
    (w.contributionDays || []).forEach((d) => {
      days.push({
        date: d.date,
        count: d.contributionCount || 0,
        level: levelMap[d.contributionLevel] ?? 0,
      });
    });
  });

  days.sort((a, b) => a.date.localeCompare(b.date));
  const byYear = {};
  days.forEach((d) => {
    const yr = d.date.slice(0, 4);
    if (!byYear[yr]) byYear[yr] = [];
    byYear[yr].push(d);
  });

  const { currentStreak, bestStreak } = computeStreaks(days);
  const nowMs = Date.now();
  const recent30 = days
    .filter((d) => nowMs - Date.parse(d.date) <= 30 * 86400000)
    .reduce((sum, d) => sum + d.count, 0);

  let stars = 0;
  const langBytes = {};
  let totalBytes = 0;
  const graphqlCommits = [];

  allRepos.forEach((r) => {
    stars += r.stargazerCount || 0;
    const edges = r.languages?.edges || [];
    if (edges.length > 0) {
      edges.forEach((edge) => {
        const name = edge.node?.name;
        const size = edge.size || 0;
        if (name && size > 0) {
          langBytes[name] = {
            bytes: (langBytes[name]?.bytes || 0) + size,
            color: edge.node.color || LANGUAGE_COLORS[name] || '#0F9D68',
          };
          totalBytes += size;
        }
      });
    } else if (r.primaryLanguage?.name) {
      const name = r.primaryLanguage.name;
      langBytes[name] = {
        bytes: (langBytes[name]?.bytes || 0) + 1000,
        color: r.primaryLanguage.color || LANGUAGE_COLORS[name] || '#0F9D68',
      };
      totalBytes += 1000;
    }

    const branchName = r.defaultBranchRef?.name || 'main';
    const commitNodes = r.defaultBranchRef?.target?.history?.nodes || [];
    commitNodes.forEach((c) => {
      graphqlCommits.push({
        repo: r.nameWithOwner,
        msg: c.messageHeadline || 'Commit',
        time: formatAgo(c.committedDate),
        ts: Date.parse(c.committedDate) || 0,
        branch: branchName,
        hash: (c.oid || '').slice(0, 7),
      });
    });
  });

  graphqlCommits.sort((a, b) => b.ts - a.ts);
  const recentCommits = (restCommits.length > 0 ? restCommits : graphqlCommits).slice(0, 8);

  const languages =
    totalBytes > 0
      ? Object.entries(langBytes)
          .sort((a, b) => b[1].bytes - a[1].bytes)
          .slice(0, 6)
          .map(([name, info]) => ({
            name,
            count: allRepos.filter((r) => r.primaryLanguage?.name === name).length || 1,
            pct: Math.max(1, Math.round((info.bytes / totalBytes) * 100)),
            color: info.color,
          }))
      : null;

  return {
    profileName: profileMeta.name,
    username: profileMeta.login,
    repositories: profileMeta.totalRepos ?? allRepos.length,
    followers: profileMeta.followers,
    following: profileMeta.following,
    starsEarned: stars,
    totalContributions,
    currentStreak,
    bestStreak,
    recentCommits30d: recent30,
    languages,
    recentCommits,
    heatmapsByYear: byYear,
    source: 'authenticated_graphql',
  };
}

function parseAtomEntries(xml) {
  const entries = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)];
  const parsed = [];
  for (const m of entries.slice(0, 10)) {
    const block = m[1];
    const titleRaw = block.match(/<title[^>]*>([\s\S]*?)<\/title>/)?.[1] || '';
    const updated = block.match(/<updated>([^<]+)<\/updated>/)?.[1] || '';
    const contentRaw = block.match(/<content[^>]*>([\s\S]*?)<\/content>/)?.[1] || '';
    const title = titleRaw.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    const repoMatch = block.match(/href="https:\/\/github\.com\/([^"/]+\/[^"/]+)/)?.[1] || `${USERNAME}`;
    const branchMatch = contentRaw.match(/pushed to ([A-Za-z0-9_.\-/]+)/)?.[1] || 'main';
    const commitMsgMatch = contentRaw.match(/<blockquote>\s*<p>([\s\S]*?)<\/p>/)?.[1];
    const msg = commitMsgMatch
      ? commitMsgMatch.replace(/<[^>]+>/g, '').trim()
      : title.replace(`${USERNAME} `, '');

    if (msg) {
      parsed.push({
        repo: repoMatch,
        msg,
        time: formatAgo(updated) || 'recent',
        branch: branchMatch,
        hash: 'public',
      });
    }
  }
  return parsed;
}

/**
 * Resilient unauthenticated public path when GITHUB_TOKEN is not configured or REST hits quota.
 */
async function fetchPublicGitHub(diagnostics) {
  const result = {
    profileName: 'Akash Yadav',
    username: USERNAME,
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
    source: 'public_verified',
  };

  // 1. Real contributions calendar & streaks
  const contribTask = fetch(`https://github-contributions-api.jogruber.de/v4/${USERNAME}`, {
    signal: AbortSignal.timeout(7000),
  })
    .then(async (r) => {
      diagnostics.contributionsApi = { status: r.status };
      return r.ok ? r.json() : null;
    })
    .then((data) => {
      if (!data || !Array.isArray(data.contributions)) return;
      const total = data.total && typeof data.total === 'object'
        ? Object.values(data.total).reduce((acc, v) => acc + (Number(v) || 0), 0)
        : data.contributions.reduce((acc, d) => acc + (Number(d.count) || 0), 0);

      const sortedAsc = [...data.contributions].sort((a, b) => a.date.localeCompare(b.date));
      const byYear = {};
      sortedAsc.forEach((entry) => {
        const yr = entry.date.slice(0, 4);
        if (!byYear[yr]) byYear[yr] = [];
        byYear[yr].push({
          date: entry.date,
          count: Number(entry.count) || 0,
          level: Math.min(4, Math.max(0, Number(entry.level) || 0)),
        });
      });

      const { currentStreak, bestStreak } = computeStreaks(sortedAsc);
      const todayMs = Date.now();
      const recent30 = sortedAsc
        .filter((d) => {
          const ts = Date.parse(d.date);
          return !Number.isNaN(ts) && todayMs - ts <= 30 * 86400000 && ts <= todayMs;
        })
        .reduce((acc, d) => acc + (Number(d.count) || 0), 0);

      result.totalContributions = total;
      result.heatmapsByYear = byYear;
      result.currentStreak = currentStreak;
      result.bestStreak = bestStreak;
      result.recentCommits30d = recent30;
    })
    .catch(() => {});

  // 2. Parallelized REST API calls + HTML SSR & Atom fallback if quota exhausted
  const restHeaders = { Accept: 'application/vnd.github+json', 'User-Agent': 'coding-city-portfolio' };

  const profileTask = (async () => {
    const [uRes, r1Res, evRes] = await Promise.all([
      fetch(`https://api.github.com/users/${USERNAME}`, {
        headers: restHeaders,
        signal: AbortSignal.timeout(5000),
      }).catch((err) => {
        diagnostics.restUser = { error: err.message };
        return null;
      }),
      fetch(`https://api.github.com/users/${USERNAME}/repos?per_page=100&page=1&sort=updated`, {
        headers: restHeaders,
        signal: AbortSignal.timeout(5000),
      }).catch((err) => {
        diagnostics.restRepos = { error: err.message };
        return null;
      }),
      fetch(`https://api.github.com/users/${USERNAME}/events/public?per_page=25`, {
        headers: restHeaders,
        signal: AbortSignal.timeout(5000),
      }).catch((err) => {
        diagnostics.restEvents = { error: err.message };
        return null;
      }),
    ]);

    if (uRes) diagnostics.restUser = extractRateLimit(uRes);
    if (r1Res) diagnostics.restRepos = extractRateLimit(r1Res);
    if (evRes) diagnostics.restEvents = extractRateLimit(evRes);

    if (uRes && uRes.ok) {
      const u = await uRes.json();
      if (u.name) result.profileName = u.name;
      if (typeof u.public_repos === 'number') result.repositories = u.public_repos;
      if (typeof u.followers === 'number') result.followers = u.followers;
      if (typeof u.following === 'number') result.following = u.following;
    }

    if (r1Res && r1Res.ok) {
      const reposAll = [];
      const firstPage = await r1Res.json();
      if (Array.isArray(firstPage)) reposAll.push(...firstPage);

      if (Array.isArray(firstPage) && firstPage.length === 100) {
        for (let page = 2; page <= 4; page++) {
          const rRes = await fetch(
            `https://api.github.com/users/${USERNAME}/repos?per_page=100&page=${page}&sort=updated`,
            { headers: restHeaders, signal: AbortSignal.timeout(5000) }
          ).catch(() => null);
          if (!rRes || !rRes.ok) break;
          const pageItems = await rRes.json();
          if (!Array.isArray(pageItems) || pageItems.length === 0) break;
          reposAll.push(...pageItems);
          if (pageItems.length < 100) break;
        }
      }

      if (reposAll.length > 0) {
        let stars = 0;
        const langCounts = {};
        let langTotal = 0;
        reposAll.forEach((r) => {
          stars += Number(r.stargazers_count) || 0;
          if (r.language) {
            langCounts[r.language] = (langCounts[r.language] || 0) + 1;
            langTotal += 1;
          }
        });
        result.starsEarned = stars;
        if (langTotal > 0) {
          result.languages = Object.entries(langCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 6)
            .map(([name, count]) => ({
              name,
              count,
              pct: Math.max(2, Math.round((count / langTotal) * 100)),
              color: LANGUAGE_COLORS[name] || '#0F9D68',
            }));
        }
      }
    }

    // Parse events, including modern PushEvent payload.head commit lookup when quota permits
    if (evRes && evRes.ok) {
      const events = await evRes.json();
      const parsed = [];
      const headLookups = [];
      if (Array.isArray(events)) {
        events.forEach((ev) => {
          const shortRepo = ev.repo?.name || `${USERNAME}/repo`;
          const ago = formatAgo(ev.created_at);
          if (ev.type === 'PushEvent' && Array.isArray(ev.payload?.commits) && ev.payload.commits.length > 0) {
            ev.payload.commits.slice(0, 2).forEach((c) => {
              parsed.push({
                repo: shortRepo,
                msg: c.message?.split('\n')[0] || 'Push commit',
                time: ago,
                branch: (ev.payload.ref || '').replace('refs/heads/', '') || 'main',
                hash: (c.sha || '').slice(0, 7),
              });
            });
          } else if (ev.type === 'PushEvent' && ev.payload?.head && headLookups.length < 4) {
            headLookups.push({
              repo: shortRepo,
              head: ev.payload.head,
              branch: (ev.payload.ref || '').replace('refs/heads/', '') || 'main',
              time: ago,
            });
          } else if (ev.type === 'PullRequestEvent' && ev.payload?.pull_request?.title) {
            parsed.push({
              repo: shortRepo,
              msg: `PR: ${ev.payload.pull_request.title}`,
              time: ago,
              branch: ev.payload.pull_request.head?.ref || 'pr',
              hash: `#${ev.payload.number || ''}`,
            });
          }
        });
      }
      const rem = diagnostics.restEvents?.remaining;
      if (headLookups.length > 0 && (rem === null || rem > 8)) {
        const commitDetails = await Promise.all(
          headLookups.map(async (item) => {
            try {
              const cr = await fetch(`https://api.github.com/repos/${item.repo}/commits/${item.head}`, {
                headers: restHeaders,
                signal: AbortSignal.timeout(4000),
              });
              if (!cr.ok) return null;
              const cj = await cr.json();
              return {
                repo: item.repo,
                msg: cj?.commit?.message?.split('\n')[0] || `Push to ${item.branch}`,
                time: item.time,
                branch: item.branch,
                hash: item.head.slice(0, 7),
              };
            } catch {
              return null;
            }
          })
        );
        const heads = commitDetails.filter(Boolean);
        if (heads.length > 0) result.recentCommits = [...heads, ...parsed].slice(0, 8);
      }
      if (!result.recentCommits && parsed.length > 0) {
        result.recentCommits = parsed.slice(0, 8);
      }
    }

    // Parallel fallbacks for any remaining missing fields (e.g. REST 403 quota exhausted)
    const fallbackTasks = [];
    if (result.repositories === null || result.followers === null || result.following === null) {
      fallbackTasks.push(
        fetch(`https://github.com/${USERNAME}`, {
          headers: { 'User-Agent': 'coding-city-portfolio' },
          signal: AbortSignal.timeout(6500),
        })
          .then(async (r) => {
            diagnostics.overviewHtml = { status: r.status };
            if (!r.ok) return;
            const html = await r.text();
            const nameMatch = html.match(/itemprop="name"[^>]*>\s*([^<\r\n]+)/);
            const repoMatch = html.match(/tab=repositories"[\s\S]*?Repositories[\s\S]*?class="Counter[^"]*"[^>]*>(\d+)</);
            const folMatch = html.match(/tab=followers"[\s\S]*?<span[^>]*class="text-bold[^"]*"[^>]*>(\d+)</);
            const ingMatch = html.match(/tab=following"[\s\S]*?<span[^>]*class="text-bold[^"]*"[^>]*>(\d+)</);

            if (nameMatch?.[1]) result.profileName = nameMatch[1].trim();
            if (repoMatch?.[1] && result.repositories === null) result.repositories = Number(repoMatch[1]);
            if (folMatch?.[1] && result.followers === null) result.followers = Number(folMatch[1]);
            if (ingMatch?.[1] && result.following === null) result.following = Number(ingMatch[1]);
          })
          .catch(() => {})
      );
    }

    if (result.languages === null) {
      fallbackTasks.push(
        fetch(`https://github.com/${USERNAME}?tab=repositories&page=1`, {
          headers: { 'User-Agent': 'coding-city-portfolio' },
          signal: AbortSignal.timeout(6500),
        })
          .then(async (r) => {
            diagnostics.reposHtml = { status: r.status };
            if (!r.ok) return;
            const combinedHtml = await r.text();
            const langMatches = [...combinedHtml.matchAll(/itemprop="programmingLanguage">([^<]+)</g)].map((m) => m[1].trim());
            const langCounts = {};
            langMatches.forEach((l) => {
              langCounts[l] = (langCounts[l] || 0) + 1;
            });
            const total = langMatches.length;
            if (total > 0 && !result.languages) {
              result.languages = Object.entries(langCounts)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 6)
                .map(([name, count]) => ({
                  name,
                  count,
                  pct: Math.max(2, Math.round((count / total) * 100)),
                  color: LANGUAGE_COLORS[name] || '#0F9D68',
                }));
            }
            if (result.starsEarned === null) {
              const starSum = [...combinedHtml.matchAll(/href="\/[^"]+\/stargazers"[^>]*>\s*<svg[\s\S]*?<\/svg>\s*([\d,]+)/g)]
                .reduce((acc, m) => acc + Number(m[1].replace(/,/g, '')), 0);
              result.starsEarned = starSum;
            }
          })
          .catch(() => {})
      );
    }

    if (!result.recentCommits || result.recentCommits.length === 0) {
      fallbackTasks.push(
        fetch(`https://github.com/${USERNAME}.atom`, {
          headers: { 'User-Agent': 'coding-city-portfolio' },
          signal: AbortSignal.timeout(6000),
        })
          .then(async (atomRes) => {
            diagnostics.atomFeed = { status: atomRes.status };
            if (!atomRes.ok) return;
            const parsedAtom = parseAtomEntries(await atomRes.text());
            if (parsedAtom.length > 0) result.recentCommits = parsedAtom;
          })
          .catch(() => {})
      );
    }

    if (fallbackTasks.length > 0) {
      await Promise.all(fallbackTasks);
    }
  })();

  await Promise.all([contribTask, profileTask]);
  return result;
}

export async function getGitHubPayload({ forceRefresh = false } = {}) {
  const now = Date.now();
  if (!forceRefresh && memoryCache.data && memoryCache.isComplete && now - memoryCache.cachedAt < CACHE_TTL_MS) {
    return memoryCache.data;
  }

  // Request deduplication across simultaneous requests
  if (inFlightPromise) return inFlightPromise;

  inFlightPromise = (async () => {
    const token = (process.env.GITHUB_TOKEN || '').trim();
    const diagnostics = {
      authMode: token ? 'GITHUB_TOKEN' : 'unauthenticated_fallback',
      hasToken: Boolean(token),
    };

    try {
      let data;
      if (token) {
        try {
          data = await fetchAuthenticatedGitHub(token, diagnostics);
        } catch (err) {
          diagnostics.tokenFallbackReason = err.message;
          data = await fetchPublicGitHub(diagnostics);
        }
      } else {
        data = await fetchPublicGitHub(diagnostics);
      }

      const merged = mergeGitHubPayloads(data, memoryCache.data);
      merged.diagnostics = diagnostics;
      merged.syncedAt = new Date().toISOString();
      const complete = isCompleteGitHubPayload(merged);
      merged.cacheStatus = complete ? 'complete' : 'partial';
      memoryCache = {
        data: merged,
        cachedAt: complete ? Date.now() : 0,
        isComplete: complete,
      };
      return merged;
    } catch {
      if (memoryCache.data) return memoryCache.data;
      return {
        profileName: 'Akash Yadav',
        username: USERNAME,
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
        diagnostics,
        syncedAt: new Date().toISOString(),
        cacheStatus: 'unavailable',
        source: 'unavailable',
      };
    } finally {
      inFlightPromise = null;
    }
  })();

  return inFlightPromise;
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req?.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  const force = Boolean(req?.url && req.url.includes('refresh=1'));
  const payload = await getGitHubPayload({ forceRefresh: force });
  res.setHeader('Content-Type', 'application/json');
  res.setHeader(
    'Cache-Control',
    payload.cacheStatus === 'complete'
      ? 'public, s-maxage=1800, stale-while-revalidate=3600'
      : 'no-store'
  );
  res.statusCode = 200;
  res.end(JSON.stringify(payload));
}
