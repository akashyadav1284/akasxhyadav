const USERNAME = 'akashyadav1284';
const CACHE_TTL_MS = 30 * 60 * 1000;

const LANGUAGE_COLORS = {
  'C++': '#7C3AED',
  Python: '#2563EB',
  Python3: '#2563EB',
  JavaScript: '#EAB308',
  TypeScript: '#3178C6',
  C: '#64748B',
  Java: '#D97706',
  MySQL: '#0F9D68',
  SQL: '#0F9D68',
};

let memoryCache = { data: null, cachedAt: 0, isComplete: false };
let inFlightPromise = null;
let cachedSession = { cookieHeader: null, csrfToken: null, fetchedAt: 0 };

function isCompleteLeetCodePayload(d) {
  return Boolean(
    d &&
      typeof d.totalSolved === 'number' &&
      typeof d.globalRanking === 'number' &&
      typeof d.submissions === 'number' &&
      typeof d.activeDays === 'number' &&
      typeof d.bestStreak === 'number' &&
      typeof d.mainLanguage === 'string' &&
      d.mainLanguage.length > 0 &&
      Array.isArray(d.languages) &&
      d.languages.length > 0 &&
      Array.isArray(d.heatmap) &&
      d.heatmap.length > 0
  );
}

function mergeLeetCodePayloads(fresh, prev) {
  if (!prev) return fresh;
  const merged = { ...prev, ...fresh };
  const scalarFields = [
    'totalSolved',
    'totalAvailable',
    'globalRanking',
    'submissions',
    'calendarSubmissions',
    'activeDays',
    'bestStreak',
    'calendarRange',
    'mainLanguage',
  ];
  for (const k of scalarFields) {
    if (fresh[k] === null || fresh[k] === undefined) {
      merged[k] = prev[k] ?? null;
    }
  }
  for (const tier of ['easy', 'medium', 'hard']) {
    if (typeof fresh[tier]?.solved !== 'number' && typeof prev[tier]?.solved === 'number') {
      merged[tier] = prev[tier];
    }
  }
  if (!Array.isArray(fresh.languages) || fresh.languages.length === 0) {
    merged.languages = prev.languages ?? null;
  }
  if (!Array.isArray(fresh.heatmap) || fresh.heatmap.length === 0) {
    merged.heatmap = prev.heatmap ?? null;
  }
  return merged;
}

function normalizeLang(raw) {
  const s = String(raw || '').toLowerCase();
  if (s === 'cpp' || s === 'c++') return 'C++';
  if (s === 'python3' || s === 'python') return 'Python';
  if (s === 'javascript') return 'JavaScript';
  if (s === 'typescript') return 'TypeScript';
  if (s === 'mysql' || s === 'sql') return 'SQL';
  return raw;
}

/**
 * Parses LeetCode Unix-second submissionCalendar cleanly into UTC days, streak,
 * total calendar submissions, defined time range, and 52-week rolling heatmap.
 */
function parseCalendar(calendarRaw) {
  let obj = calendarRaw;
  if (typeof calendarRaw === 'string') {
    try {
      obj = JSON.parse(calendarRaw);
    } catch {
      obj = null;
    }
  }
  if (!obj || typeof obj !== 'object') {
    return {
      activeDays: null,
      bestStreak: null,
      calendarSubmissions: null,
      calendarRange: null,
      heatmap: null,
    };
  }

  const dayMap = new Map();
  let calendarSubmissions = 0;

  Object.entries(obj).forEach(([sec, rawCount]) => {
    const unixSec = Number(sec);
    const count = Number(rawCount) || 0;
    if (!Number.isFinite(unixSec) || count <= 0) return;
    const ms = unixSec * 1000;
    const dayKey = Math.floor(ms / 86400000);
    dayMap.set(dayKey, (dayMap.get(dayKey) || 0) + count);
    calendarSubmissions += count;
  });

  const activeDays = dayMap.size;
  if (activeDays === 0) {
    return {
      activeDays: 0,
      bestStreak: 0,
      calendarSubmissions: 0,
      calendarRange: 'Last 52 weeks',
      heatmap: [],
    };
  }

  const sorted = Array.from(dayMap.keys()).sort((a, b) => a - b);
  let best = 1;
  let run = 1;
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i] === sorted[i - 1] + 1) {
      run += 1;
      if (run > best) best = run;
    } else {
      run = 1;
    }
  }

  const todayDay = Math.floor(Date.now() / 86400000);
  const startDay = todayDay - 363; // Exact 52-week (364-day) window ending today UTC
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const fmtDay = (dk) => {
    const dt = new Date(dk * 86400000);
    return `${months[dt.getUTCMonth()]} ${dt.getUTCDate()}, ${dt.getUTCFullYear()}`;
  };

  const heatmap = [];
  for (let d = startDay; d <= todayDay; d++) {
    const count = dayMap.get(d) || 0;
    const level = count === 0 ? 0 : count === 1 ? 1 : count <= 3 ? 2 : count <= 5 ? 3 : 4;
    heatmap.push({
      date: fmtDay(d),
      count,
      level,
    });
  }

  return {
    activeDays,
    bestStreak: best,
    calendarSubmissions,
    calendarRange: `${fmtDay(startDay)} – ${fmtDay(todayDay)}`,
    heatmap,
  };
}

async function ensureLeetCodeSession() {
  if (cachedSession.csrfToken && Date.now() - cachedSession.fetchedAt < 10 * 60 * 1000) {
    return cachedSession;
  }
  try {
    const res = await fetch(`https://leetcode.com/u/${USERNAME}/`, {
      method: 'GET',
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
      signal: AbortSignal.timeout(5000),
    });
    const setCookies = typeof res.headers.getSetCookie === 'function' ? res.headers.getSetCookie() : [];
    const cookiePairs = [];
    let csrf = null;
    for (const sc of setCookies) {
      const part = sc.split(';')[0]?.trim();
      if (!part) continue;
      cookiePairs.push(part);
      const m = part.match(/^csrftoken=(.+)$/);
      if (m) csrf = m[1];
    }
    if (cookiePairs.length > 0) {
      cachedSession = {
        cookieHeader: cookiePairs.join('; '),
        csrfToken: csrf,
        fetchedAt: Date.now(),
      };
    }
  } catch {
    // Ignore cookie warmup failure
  }
  return cachedSession;
}

async function queryDirectGraphQL(query, diagnosticsKey, diagnostics) {
  const doPost = async (withSession = false) => {
    const headers = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Referer: `https://leetcode.com/u/${USERNAME}/`,
      Origin: 'https://leetcode.com',
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    };
    if (withSession && cachedSession.cookieHeader) {
      headers.Cookie = cachedSession.cookieHeader;
      if (cachedSession.csrfToken) headers['x-csrftoken'] = cachedSession.csrfToken;
    }
    return fetch('https://leetcode.com/graphql', {
      method: 'POST',
      headers,
      body: JSON.stringify({ query, variables: { username: USERNAME } }),
      signal: AbortSignal.timeout(9000),
    });
  };

  let res = await doPost(Boolean(cachedSession.csrfToken));
  let ct = res.headers.get('content-type') || '';

  if ((!res.ok || !ct.includes('json')) && (res.status === 403 || res.status === 499)) {
    await ensureLeetCodeSession();
    if (cachedSession.cookieHeader) {
      res = await doPost(true);
      ct = res.headers.get('content-type') || '';
    }
  }

  diagnostics[diagnosticsKey] = { status: res.status, contentType: ct };

  if (!res.ok || !ct.includes('json')) {
    throw new Error(`LeetCode GraphQL HTTP ${res.status}`);
  }

  const json = await res.json();
  if (Array.isArray(json.errors) && json.errors.length > 0) {
    diagnostics[diagnosticsKey].graphqlErrors = json.errors.map((e) => e.message);
    if (!json.data?.matchedUser) throw new Error(json.errors[0].message);
  }
  return json.data;
}

/**
 * Executes independent modular queries across direct LeetCode GraphQL and
 * resilient public mirrors so one failed field never drops remaining metrics.
 */
async function fetchResilientLeetCode(diagnostics) {
  const result = {
    username: USERNAME,
    totalSolved: null,
    totalAvailable: null,
    globalRanking: null,
    submissions: null,
    calendarSubmissions: null,
    activeDays: null,
    bestStreak: null,
    calendarRange: null,
    mainLanguage: null,
    easy: { solved: null, total: null, color: '#22A06B' },
    medium: { solved: null, total: null, color: '#E2A014' },
    hard: { solved: null, total: null, color: '#D94832' },
    languages: null,
    heatmap: null,
    source: 'graphql_resilient',
  };

  // Independent Direct GraphQL Queries (1: stats/ranking, 2: languages, 3: calendar)
  const qStats = `query($username:String!){
    allQuestionsCount{difficulty count}
    matchedUser(username:$username){
      profile{ranking}
      submitStatsGlobal{
        acSubmissionNum{difficulty count submissions}
        totalSubmissionNum{difficulty count submissions}
      }
    }
  }`;

  const qLang = `query($username:String!){
    matchedUser(username:$username){
      languageProblemCount{languageName problemsSolved}
    }
  }`;

  const qCal = `query($username:String!){
    matchedUser(username:$username){
      userCalendar{activeYears streak totalActiveDays submissionCalendar}
    }
  }`;

  const [statsRes, langRes, calRes] = await Promise.allSettled([
    queryDirectGraphQL(qStats, 'gqlStats', diagnostics),
    queryDirectGraphQL(qLang, 'gqlLang', diagnostics),
    queryDirectGraphQL(qCal, 'gqlCalendar', diagnostics),
  ]);

  if (statsRes.status === 'fulfilled' && statsRes.value?.matchedUser) {
    const mu = statsRes.value.matchedUser;
    const totals = {};
    (statsRes.value.allQuestionsCount || []).forEach((q) => {
      totals[q.difficulty] = q.count;
    });
    const ac = {};
    (mu.submitStatsGlobal?.acSubmissionNum || []).forEach((s) => {
      ac[s.difficulty] = s;
    });
    const allSubs = (mu.submitStatsGlobal?.totalSubmissionNum || []).find((s) => s.difficulty === 'All');

    result.totalSolved = ac.All?.count ?? null;
    result.totalAvailable = totals.All ?? null;
    result.globalRanking = typeof mu.profile?.ranking === 'number' && mu.profile.ranking > 0 ? mu.profile.ranking : null;
    result.submissions = allSubs?.submissions ?? null;
    result.easy = { solved: ac.Easy?.count ?? null, total: totals.Easy ?? null, color: '#22A06B' };
    result.medium = { solved: ac.Medium?.count ?? null, total: totals.Medium ?? null, color: '#E2A014' };
    result.hard = { solved: ac.Hard?.count ?? null, total: totals.Hard ?? null, color: '#D94832' };
  }

  if (langRes.status === 'fulfilled' && Array.isArray(langRes.value?.matchedUser?.languageProblemCount)) {
    const langs = langRes.value.matchedUser.languageProblemCount
      .filter((l) => (l.problemsSolved || 0) > 0)
      .sort((a, b) => b.problemsSolved - a.problemsSolved)
      .map((l) => {
        const name = normalizeLang(l.languageName);
        return { name, solved: l.problemsSolved, color: LANGUAGE_COLORS[name] || '#D95D24' };
      });
    if (langs.length > 0) {
      result.languages = langs;
      result.mainLanguage = langs[0].name;
    }
  }

  if (calRes.status === 'fulfilled' && calRes.value?.matchedUser?.userCalendar) {
    const uc = calRes.value.matchedUser.userCalendar;
    const parsed = parseCalendar(uc.submissionCalendar);
    result.activeDays = uc.totalActiveDays ?? parsed.activeDays;
    result.bestStreak = Math.max(Number(uc.streak || 0), Number(parsed.bestStreak || 0)) || parsed.bestStreak;
    result.calendarSubmissions = parsed.calendarSubmissions;
    result.calendarRange = parsed.calendarRange;
    result.heatmap = parsed.heatmap;
  }

  // Independent field-level backup when direct LeetCode GraphQL returns 499/HTML on a server IP
  const needsStats = result.totalSolved === null || result.submissions === null || result.globalRanking === null;
  const needsLang = !result.languages;
  const needsCal = !result.heatmap || result.activeDays === null;

  const backupTasks = [];

  if (needsStats || needsCal) {
    backupTasks.push(
      fetch(`https://leetcode-api-faisalshohag.vercel.app/${USERNAME}`, { signal: AbortSignal.timeout(7000) })
        .then(async (r) => {
          diagnostics.mirrorStats = { status: r.status };
          if (!r.ok) return;
          const fj = await r.json();
          if (typeof fj.totalSolved === 'number' && result.totalSolved === null) {
            result.totalSolved = fj.totalSolved;
          }
          if (typeof fj.totalQuestions === 'number' && result.totalAvailable === null) {
            result.totalAvailable = fj.totalQuestions;
          }
          if (typeof fj.ranking === 'number' && fj.ranking > 0 && result.globalRanking === null) {
            result.globalRanking = fj.ranking;
          }
          if (result.easy.solved === null && typeof fj.easySolved === 'number') {
            result.easy = { solved: fj.easySolved, total: fj.totalEasy ?? null, color: '#22A06B' };
          }
          if (result.medium.solved === null && typeof fj.mediumSolved === 'number') {
            result.medium = { solved: fj.mediumSolved, total: fj.totalMedium ?? null, color: '#E2A014' };
          }
          if (result.hard.solved === null && typeof fj.hardSolved === 'number') {
            result.hard = { solved: fj.hardSolved, total: fj.totalHard ?? null, color: '#D94832' };
          }
          if (result.submissions === null && Array.isArray(fj.totalSubmissions)) {
            const allSub = fj.totalSubmissions.find((s) => s.difficulty === 'All');
            if (typeof allSub?.submissions === 'number') result.submissions = allSub.submissions;
          }
          if (needsCal && fj.submissionCalendar) {
            const parsed = parseCalendar(fj.submissionCalendar);
            if (result.activeDays === null) result.activeDays = parsed.activeDays;
            if (result.bestStreak === null) result.bestStreak = parsed.bestStreak;
            if (!result.heatmap) result.heatmap = parsed.heatmap;
            if (!result.calendarRange) result.calendarRange = parsed.calendarRange;
            if (result.calendarSubmissions === null) result.calendarSubmissions = parsed.calendarSubmissions;
          }
        })
        .catch(() => {})
    );
  }

  if (needsLang) {
    backupTasks.push(
      fetch(`https://alfa-leetcode-api.onrender.com/${USERNAME}/language`, { signal: AbortSignal.timeout(7000) })
        .then(async (r) => {
          diagnostics.mirrorLang = { status: r.status };
          if (!r.ok) return;
          const lj = await r.json();
          if (Array.isArray(lj?.languageProblemCount)) {
            const langs = lj.languageProblemCount
              .filter((x) => (x.problemsSolved || 0) > 0)
              .sort((a, b) => b.problemsSolved - a.problemsSolved)
              .map((x) => {
                const name = normalizeLang(x.languageName);
                return { name, solved: x.problemsSolved, color: LANGUAGE_COLORS[name] || '#D95D24' };
              });
            if (langs.length > 0) {
              result.languages = langs;
              result.mainLanguage = langs[0].name;
            }
          }
        })
        .catch(() => {})
    );
  }

  if (needsCal) {
    backupTasks.push(
      fetch(`https://alfa-leetcode-api.onrender.com/${USERNAME}/calendar`, { signal: AbortSignal.timeout(7000) })
        .then(async (r) => {
          diagnostics.mirrorCalendar = { status: r.status };
          if (!r.ok) return;
          const cj = await r.json();
          if (typeof cj?.totalActiveDays === 'number') result.activeDays = cj.totalActiveDays;
          if (typeof cj?.streak === 'number') {
            result.bestStreak = Math.max(Number(result.bestStreak || 0), cj.streak);
          }
          if (cj?.submissionCalendar && (!result.heatmap || result.heatmap.length === 0)) {
            const parsed = parseCalendar(cj.submissionCalendar);
            result.heatmap = parsed.heatmap;
            result.calendarRange = parsed.calendarRange;
            result.calendarSubmissions = parsed.calendarSubmissions;
          }
        })
        .catch(() => {})
    );
  }

  await Promise.all(backupTasks);
  return result;
}

export async function getLeetCodePayload({ forceRefresh = false } = {}) {
  const now = Date.now();
  if (!forceRefresh && memoryCache.data && memoryCache.isComplete && now - memoryCache.cachedAt < CACHE_TTL_MS) {
    return memoryCache.data;
  }

  if (inFlightPromise) return inFlightPromise;

  inFlightPromise = (async () => {
    const diagnostics = {};
    try {
      const data = await fetchResilientLeetCode(diagnostics);
      const merged = mergeLeetCodePayloads(data, memoryCache.data);
      merged.diagnostics = diagnostics;
      merged.syncedAt = new Date().toISOString();
      const complete = isCompleteLeetCodePayload(merged);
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
        username: USERNAME,
        totalSolved: null,
        totalAvailable: null,
        globalRanking: null,
        submissions: null,
        calendarSubmissions: null,
        activeDays: null,
        bestStreak: null,
        calendarRange: null,
        mainLanguage: null,
        easy: { solved: null, total: null, color: '#22A06B' },
        medium: { solved: null, total: null, color: '#E2A014' },
        hard: { solved: null, total: null, color: '#D94832' },
        languages: null,
        heatmap: null,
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
  const payload = await getLeetCodePayload({ forceRefresh: force });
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
