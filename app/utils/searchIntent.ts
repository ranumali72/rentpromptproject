// app/utils/searchIntent.ts
// Intelligent Search — Intent Detection, Section Map, How-To Map, Nav Map, Typo Correction

export type SearchIntent =
  | 'user'      // "@mayank" → show profile card
  | 'agentic'   // "best prompt for coding" → AI agent answer
  | 'help'      // "help" → show search guide
  | 'specific'; // "n8n lead gen" → ranked results


// --- OBSOLETE: Navigation items are now dynamic and fetched from AgentKnowledge global ---

// ─── SEARCH GUIDE (shown for "help" or no results) ──────────────────────────
export const SEARCH_GUIDE_SECTIONS = [
  { emoji: '📝', label: 'Blogs', keywords: '"blog", "articles"', href: '/blog', requiresLogin: false },
  { emoji: '🤖', label: 'AI Apps (Rapps)', keywords: '"rapps", "ai app"', href: '/marketplace', requiresLogin: false },
  { emoji: '🛍️', label: 'Products', keywords: '"products", "prompts", "assets"', href: '/marketplace?displayProducts=true', requiresLogin: false },
  { emoji: '🎯', label: 'Bounties', keywords: '"bounty", "hire"', href: 'https://rentprompts.ai/bounties', requiresLogin: false },
  { emoji: '⚡', label: 'AI Generation', keywords: '"generate", "image gen"', href: '/generate', requiresLogin: false },
  { emoji: '🏟️', label: 'Model Arena', keywords: '"arena", "compare"', href: '/generate/text-arena', requiresLogin: false },
  { emoji: '🎓', label: 'AI Academy', keywords: '"course", "learn"', href: '/ai-academy', requiresLogin: false },
  { emoji: '👥', label: 'Community', keywords: '"community", "forum"', href: '/community', requiresLogin: false },
  { emoji: '💰', label: 'Payout', keywords: '"payout", "earnings"', href: '/payout', requiresLogin: true },
  { emoji: '🏠', label: 'Dashboard', keywords: '"dashboard", "home"', href: '/dashboard', requiresLogin: true },
  { emoji: '🛒', label: 'Purchases', keywords: '"purchases", "download", "bought"', href: '/purchases', requiresLogin: true },
  { emoji: '👤', label: 'Profile', keywords: '"profile", "bio"', href: '/profile', requiresLogin: true },
];

// ─── AGENTIC TRIGGER WORDS ───────────────────────────────────────────────────
export const AGENTIC_TRIGGERS = [
  'best', 'top', 'compare', 'recommend', 'which is better', 'suggest',
  'how', 'what', 'why', 'who', 'where', 'when',
  'explain', 'tell me', 'can you', 'do you', 'is there', 'are there',
  'rentprompts', 'dashboard', 'earn', 'earning', 'sell', 'buy', 'list',
  'bounty', 'bounties', 'payout', 'payouts', 'guide', 'tutorial', 'how-to',
  'battle', 'remix', 'arena'
];

// ─── KNOWN KEYWORDS for typo correction ─────────────────────────────────────
const KNOWN_KEYWORDS = [
  'blog', 'blogs', 'rapp', 'rapps', 'product', 'products', 'prompt', 'prompts',
  'asset', 'assets', 'bounty', 'bounties', 'generate', 'arena', 'community',
  'course', 'courses', 'academy', 'payout', 'earnings', 'dashboard', 'profile',
  'model', 'models', 'notifications', 'purchases', 'pricing', 'recharge', 'battle', 'remix'
];

// ─── LEVENSHTEIN DISTANCE ────────────────────────────────────────────────────
function levenshtein(a: string, b: string): number {
  const m = a.length, n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++)
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
  return dp[m][n];
}

// ─── TYPO CORRECTION ─────────────────────────────────────────────────────────
export function suggestCorrection(query: string): string | null {
  const q = query.toLowerCase().trim();
  if (q.length < 3) return null;
  // Don't suggest if it's already a known keyword
  if (KNOWN_KEYWORDS.includes(q)) return null;

  let best: { word: string | null; dist: number } = { word: null, dist: Infinity };
  for (const word of KNOWN_KEYWORDS) {
    const dist = levenshtein(q, word);
    if (dist < best.dist && dist <= 2) best = { word, dist };
  }
  return best.word;
}

// ─── INTENT DETECTION ────────────────────────────────────────────────────────
export function detectIntent(query: string): SearchIntent {
  // Normalize whitespace: collapse multiple spaces into one and trim
  const q = query.toLowerCase().replace(/\s+/g, ' ').trim();

  if (!q || q === 'help' || q === '?') return 'help';

  // User profile query
  if (q.startsWith('@')) return 'user';

  // Agentic query
  // Trigger if it contains an agentic trigger word (as a whole word), 
  // OR if it ends with a question mark
  const isQuestion = q.endsWith('?');
  
  // Use regex word boundary \b to ensure we match whole words, 
  // ignoring extra spaces or surrounding words.
  const hasTriggerWord = AGENTIC_TRIGGERS.some(trigger => {
    const escaped = trigger.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'i');
    return regex.test(q);
  });

  if (hasTriggerWord || isQuestion) {
    return 'agentic';
  }

  return 'specific';
}
