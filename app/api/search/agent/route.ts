import { createOpenAI } from '@ai-sdk/openai';
import { streamText, tool } from 'ai';
import { z } from 'zod';

export const maxDuration = 30;

// ─── Query Type Classification ────────────────────────────────────────────────
type QueryType = 'how_to' | 'what_is' | 'discovery' | 'platform_info' | 'general';

// ─── Base Platform Terms ──────────────────────────────────────────────────────
const BASE_PLATFORM_TERMS = [
    'prompt', 'ai.?app', 'rapp', 'blog', 'course', 'academy', 'bounty', 'marketplace', 'dashboard',
    'payout', 'coin', 'sell', 'buy', 'asset', 'community', 'referral', 'refer', 'notification', 'profile',
    'purchase', 'generate', 'studio', 'rentprompts', 'subscription', 'pricing', 'recharge', 'download',
    'withdraw', 'earning', 'arena', 'compare', 'model', 'gpt', 'claude',
    'gemini', 'llm', 'ai.?tool', 'ai.?model', 'creator', 'seller', 'buyer', 'listing', 'publish',
    'upload', 'product', 'digital', 'token', 'balance', 'wallet', 'affiliate', 'commission',
    'template', 'dataset', 'fine.?tun', 'lora', 'image.?gen', 'text.?gen', 'voice', 'music', 'video',
    'create', 'launch', 'feature', 'search', 'agent', 'how.?to', 'guide', 'help', 'support', 'plan',
    'free', 'paid', 'tier', 'limit', 'api', 'webhook', 'task', 'bid', 'submit', 'accept', 'transfer', 'payment',
    'battle', 'remix', 'gallery', 'vote', 'arena'
];

function buildDynamicPlatformTermsRegex(knowledge: any): RegExp {
    const terms = new Set<string>(BASE_PLATFORM_TERMS);

    if (knowledge?.pageDirectory) {
        knowledge.pageDirectory.forEach((p: any) => {
            if (p.keywords) {
                p.keywords.split(',').forEach((k: string) => {
                    const term = k.trim().toLowerCase();
                    if (term) terms.add(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
                });
            }
            if (p.label) {
                const term = p.label.trim().toLowerCase();
                if (term) terms.add(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
            }
        });
    }

    if (knowledge?.userFlows) {
        knowledge.userFlows.forEach((f: any) => {
            if (f.flowName) {
                const term = f.flowName.trim().toLowerCase();
                if (term) terms.add(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
            }
        });
    }

    return new RegExp(Array.from(terms).join('|'), 'i');
}

function classifyQuery(query: string, platformRegex: RegExp): QueryType {
    const q = query.toLowerCase();
    // how_to: must mention how-to + platform context
    if (q.match(/how (to|do|can|should)|steps to|guide to|create a|make a|build a|start a|set up|setup|kaise|kaise kare|kaise karte hain|kaise use kare/)) return 'how_to';
    // discovery: check BEFORE what_is so "what are the best blogs" routes to discovery, not what_is.
    if (q.match(/popular|trending|top |latest|new |recent|best |cheap|free |expensive|premium|show me|list of|find |search for|looking for|give me|suggest|recommend|which (blog|prompt|app|course|bounty)|what are (the |some |best |top |popular |latest |free )?(ai apps?|blogs?|products?|courses?|prompts?|bounties|models?)/)) return 'discovery';
    // what_is: only if asking about a RentPrompts feature concept (not content items)
    if (q.match(/what is|explain|tell me about|describe|define|kya hai|batao|explain karo|bataye|dikhao|dikhaiye|samjhaye|samjhao/) && platformRegex.test(q)) return 'what_is';
    // platform_info: platform-specific actions
    if (q.match(/earn|payout|dashboard|rentprompts|sell |buy |list (?:a|an|my)|bounty|rapp|coins|profile|setting|notification|purchase|download/)) return 'platform_info';
    // Any query mentioning core RentPrompts content -> discovery
    if (platformRegex.test(q)) return 'discovery';
    // Everything else -> general (will be refused as off-topic)
    return 'general';
}

// ─── Fuzzy / Typo Normalizer ─────────────────────────────────────────────────
// Corrects common spelling mistakes before querying the search API
function normalizeQuery(query: string): string {
    const q = query.toLowerCase().trim();
    const typoMap: [RegExp, string][] = [
        // AI Apps
        [/\bai\s*ap+s?\b|\bai[-\s]?aap+s?\b|\brapp?s?\b|\baaps?\b/g, 'ai app'],
        // Blogs
        [/\bblogg?s?\b|\bblgo\b|\bbolg\b/g, 'blog'],
        // Courses / Academy
        [/\bcourss?e?s?\b|\bcurse\b|\bacadmy\b|\bakademy\b|\bcoarses?\b/g, 'course'],
        // Prompts
        [/\bpromp+t?s?\b|\bpromts?\b|\bprmpts?\b/g, 'prompt'],
        // Marketplace
        [/\bmarketplac+e?\b|\bmarketplce\b|\bmarkeetplace\b/g, 'marketplace'],
        // Bounty
        [/\bbounti?e?s?\b|\bbounty?s?\b|\bbountos?\b/g, 'bounty'],
        // Community
        [/\bcommunit+y?\b|\bcommnity\b|\bcomunity\b/g, 'community'],
        // Coins
        [/\bcoin+s?\b|\bcoins?\b|\bconis?\b/g, 'coins'],
        // Assets
        [/\basset+s?\b|\bas+ets?\b/g, 'asset'],
        // Generate
        [/\bgenerat+e?\b|\bgenrate\b|\bgenearte\b/g, 'generate'],
        // Battle
        [/\bbatle\b|\bbattel\b|\bbat+le\b/g, 'battle'],
        // Remix
        [/\bremixx\b|\bremxi\b|\brem-ix\b/g, 'remix'],
    ];
    let normalized = q;
    for (const [pattern, replacement] of typoMap) {
        normalized = normalized.replace(pattern, replacement);
    }
    return normalized;
}

function extractSearchTerm(query: string, queryType: QueryType): string | null {
    if (queryType === 'how_to' || queryType === 'what_is') return null;
    const q = normalizeQuery(query);
    if (q.includes('blog')) return 'blog';
    if (q.includes('ai app') || q.includes('rapp') || q.includes('ai-app')) return 'ai app';
    if (q.includes('bounty')) return 'bounty';
    if (q.includes('product') || q.includes('prompt') || q.includes('asset')) return 'product';
    if (q.includes('course') || q.includes('academy') || q.includes('learn')) return 'course';
    if (q.includes('community') || q.includes('forum')) return 'community';
    return normalizeQuery(query);
}

function determineSortIntent(query: string): 'latest' | 'cheapest' | 'expensive' | 'popular' | 'default' {
    const q = query.toLowerCase();
    if (q.includes('latest') || q.includes('new') || q.includes('recent')) return 'latest';
    if (q.includes('cheap') || q.includes('free') || q.includes('low price') || q.includes('affordable')) return 'cheapest';
    if (q.includes('expensive') || q.includes('premium') || q.includes('high price')) return 'expensive';
    if (q.includes('popular') || q.includes('trending') || q.includes('top') || q.includes('best')) return 'popular';
    return 'default';
}

async function fetchAgentKnowledge(): Promise<any> {
    const baseUrl = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL;
    try {
        const res = await fetch(`${baseUrl}/api/globals/agent-knowledge`, {
            headers: { 'Content-Type': 'application/json' },
            next: { revalidate: 60 } // Cache for 1 minute for faster testing
        });

        if (!res.ok) return null;
        return await res.json();
    } catch (err) {
        console.error('Failed to fetch Agent Knowledge:', err);
        return null;
    }
}

function formatAgentKnowledgeMarkdown(data: any): string {
    if (!data) return 'Knowledge base currently unavailable.';

    let markdown = `# RentPrompts — Complete Site Knowledge (derived from CMS)\n\n`;

    if (data.systemRules) {
        markdown += `## CRITICAL NAVIGATION RULES (read before answering any how-to)\n${data.systemRules}\n\n`;
    }

    if (data.pageDirectory && Array.isArray(data.pageDirectory)) {
        markdown += `## ALL PAGES — WHAT EACH PAGE DOES\n`;
        data.pageDirectory.forEach((page: any) => {
            const emoji = page.emoji ? `${page.emoji} ` : '';
            markdown += `- ${emoji}${page.label} (${page.path}): ${page.description}\n`;
            if (page.keywords) markdown += `  Keywords: ${page.keywords}\n`;
        });
        markdown += `\n`;
    }

    if (data.userFlows && Array.isArray(data.userFlows)) {
        markdown += `## KEY USER FLOWS (step-by-step)\n`;
        data.userFlows.forEach((flow: any) => {
            if (flow.isActive) {
                markdown += `### ${flow.flowName}\n${flow.steps}\n`;
                if (flow.actionButton?.label && flow.actionButton?.href) {
                    markdown += `ACTION BUTTON: { label: "${flow.actionButton.label}", href: "${flow.actionButton.href}" }\n`;
                }
                markdown += `\n`;
            }
        });
        markdown += `\n---\n`;
    }

    if (data.platformOverview) {
        markdown += `## PLATFORM OVERVIEW & COINS SYSTEM\n${data.platformOverview}\n`;
    }

    return markdown;
}

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { query, results: clientResults, deviceType = 'desktop', isLoggedIn = false } = body;

        if (!query) return new Response('Query is required', { status: 400 });

        // 1. Fetch Agent Site Knowledge from Payload Global
        const knowledgeJson = await fetchAgentKnowledge();
        const siteKnowledgeMarkdown = formatAgentKnowledgeMarkdown(knowledgeJson);

        // 2. Build dynamic regex and classify query
        const dynamicPlatformRegex = buildDynamicPlatformTermsRegex(knowledgeJson);
        let queryType = classifyQuery(query, dynamicPlatformRegex);
        const sortIntent = determineSortIntent(query);

        // 3. Fetch Live Search Results if needed
        const searchTerm = extractSearchTerm(query, queryType);
        let liveResults: any[] = [];

        if (searchTerm) {
            const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
            try {
                const res = await fetch(`${baseUrl}/api/search?q=${encodeURIComponent(searchTerm)}`, {
                    headers: { 'Content-Type': 'application/json' },
                });
                if (res.ok) {
                    const data = await res.json();
                    liveResults = Array.isArray(data.results) ? data.results : [];
                }
            } catch (err) {
                console.error('Live search error:', err);
            }
        }

        let allResults: any[] = liveResults.length > 0 ? liveResults : (Array.isArray(clientResults) ? clientResults : []);

        // 4. OVERRIDE: If it's classified as general but we found actual content on the platform, 
        // it means the user searched for a specific product/blog/app. Treat it as a discovery query!
        if (queryType === 'general' && allResults.length > 0) {
            queryType = 'discovery';
        }

        // Apply sort
        if (sortIntent === 'latest') {
            allResults = [...allResults].sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
        } else if (sortIntent === 'cheapest') {
            allResults = [...allResults].sort((a, b) => (a.price ?? a.coinsPerRun ?? 9999) - (b.price ?? b.coinsPerRun ?? 9999));
        } else if (sortIntent === 'expensive') {
            allResults = [...allResults].sort((a, b) => (b.price ?? b.coinsPerRun ?? 0) - (a.price ?? a.coinsPerRun ?? 0));
        } else if (sortIntent === 'popular') {
            allResults = [...allResults].sort((a, b) => ((b.salesCount || b.usesCount || 0) - (a.salesCount || a.usesCount || 0)));
        }
        const safeResults = allResults.slice(0, 10);

        const systemPrompt = `You are the intelligent Search Agent for RentPrompts (rentprompts.com) — an AI marketplace to discover, buy, and sell AI prompts, apps, courses, blogs, and digital assets.

Your PRIMARY knowledge source is the SITE KNOWLEDGE section in the user prompt.
You also have a LIVE DATABASE TOOL — use it aggressively for any content question.

## MANDATORY TOOL USAGE RULE
For ANY query where the user wants CONTENT (blogs, AI apps, products, courses, prompts, bounties):
- ALWAYS call the search_platform_database tool FIRST before composing your answer.
- This applies to ALL phrasings: "what are best blogs", "which apps are free", "show me courses", "suggest prompts for writing", "any popular AI apps", "top blogs on AI", "what blogs exist", "list courses".
- NEVER give a generic description of a content section. Always fetch and show REAL items.
- If the tool returns items, always populate topItems. If 0 items, say so and give an actionButton.

## AUTONOMOUS DISCOVERY RULE
- If a user asks about a feature, page, or concept NOT explicitly mentioned in any instructions (e.g., "remix gallery", "prompt battle", "leaderboard"):
  - DO NOT assume it does not exist.
  - IMMEDIATELY call search_platform_database with keywords and empty category.
  - If results come back (type 'search-concepts', 'how-to-guides', or content), treat it as a real feature and guide the user.

## RESPONSE FORMAT (always valid JSON, no markdown fences outside JSON)
{
  "answer": "your answer text",
  "queryType": "how_to | what_is | discovery | platform_info | general",
  "actionButton": { "label": "...", "href": "..." },
  "topItems": [ { "id": "...", "title": "...", "reason": "..." } ],
  "suggestedSearches": ["keyword1", "keyword2"]
}

## RULES BY QUERY TYPE

**how_to** — Numbered steps using EXACT button names and URLs from SITE KNOWLEDGE. 
  - ACTION BUTTON: Use the EXACT \`actionButton\` (label and href) explicitly defined for that flow in SITE KNOWLEDGE. If no structured \`actionButton\` is provided for the flow, you may generate a relevant one pointing to a page mentioned in the steps (e.g., \`/dashboard\`), or omit it. 
  - STRICTNESS: NEVER use an action button from a different section or user flow.

**what_is** — Explain a platform feature in 2-4 sentences. Include a relevant actionButton. If the user is ALSO implicitly asking for examples ("what blogs exist about X"), call the tool and include topItems too.

**discovery** — ALWAYS call search_platform_database first!
  - List actual items from tool results: numbered 1. 2. 3. with short relevant reason.
  - Populate topItems with real IDs and titles from tool results.
  - If tool returns 0: say "I did not find any [category] right now. Try:" + actionButton to a relevant category page.

**platform_info** — Answer using SITE KNOWLEDGE. Include actionButton ONLY if clearly relevant to the specific info requested.

**general** — Refuse: "I can only help with RentPrompts-related questions."

## TOOL CALL GUIDE
When calling search_platform_database:
- category: "ai-apps" | "blogs" | "products" | "courses" | "bounties" | "models" | "" (all)
- keywords: meaningful topic words ONLY (strip: best, what, are, show, me, latest, popular)
- maxPrice: 0 ONLY if user explicitly asked for free items
- limit: 8

## LANGUAGE AND STYLE
- Answer in the SAME LANGUAGE the user typed in (Hindi, English, etc.)
- Be specific — show real items, not generic descriptions
- Keep suggestedSearches to 2-3 short keywords
- NEVER make up button names or features not in the context
- ADAPTIVE NAVIGATION: I have provided the user's Device Type below. Give ONLY the navigation steps for that specific device. Do NOT say "On desktop..." or "On mobile...". Just confidently say "To access this, click..." using the correct device's flow.
- UI ELEMENTS: Wrap ALL clickable UI buttons, tabs, menu items, or feature names in your instructions EXACTLY like this: [BTN:Button Name]. For example: "Go to [BTN:Generate] -> click on [BTN:Ai-chat]". This is CRITICAL for the UI to style them as animated, clickable buttons.
- For Hindi responses, keep the [BTN:Button Name] in English as they appear in the UI, but explain the steps in Hindi.

## JSON SCHEMA INSTRUCTIONS
Always respond with a single valid JSON object matching this schema (no markdown, no prose outside the JSON):
{
  "answer": "string — direct answer, numbered steps for how_to, or discovery details. Use [BTN:...] for every button you mention.",
  "queryType": "how_to | what_is | discovery | platform_info | general",
  "actionButton": { "label": "string", "href": "string" },  // optional — omit for discovery
  "topItems": [                                               // optional — only for discovery
    { "id": "string", "title": "string", "reason": "string" }
  ],
  "suggestedSearches": ["string"]  // 2-3 short keywords
}

IMPORTANT:
- For discovery queries, call the search_platform_database tool FIRST to get live items from the database.
- ONLY put items from tool results or LIVE SEARCH RESULTS into topItems. Never invent item IDs or titles.
- Do NOT add an actionButton for discovery queries.
- For how_to / what_is / platform_info: do NOT call the tool. Answer from SITE KNOWLEDGE directly.
- For general (off-topic) queries: respond with answer: "I can only help with RentPrompts-related questions." and empty topItems.`;

        const normalizedQ = normalizeQuery(query);
        const userPrompt = `User Query: "${query}"
Normalized Query (typo-corrected): "${normalizedQ}"
Query Type: ${queryType}
Sort Intent: ${sortIntent}
Device Type: ${deviceType} — IMPORTANT: give navigation steps appropriate for this device.
Is Logged In: ${isLoggedIn ? 'Yes' : 'No'} — CRITICAL INSTRUCTION: If Is Logged In is Yes, and the user asks how to login, sign up, or register, DO NOT give them the steps. Instead, politely tell them "You are already logged in to RentPrompts!" and suggest they visit their dashboard. If they ask about features that require login (like dashboard or buying), do not tell them "Login Required", just give the steps since they are already logged in.

---

## PRIMARY SITE KNOWLEDGE (from real codebase — exact buttons, pages, flows):
${siteKnowledgeMarkdown}

---

## LIVE SEARCH RESULTS (real items from database — use for discovery queries):
${safeResults.length > 0
                ? JSON.stringify(safeResults.map((r: any) => ({
                    id: r.id,
                    title: r.title,
                    description: r.description?.slice(0, 120),
                    type: r._collection || r.type,
                    price: r.price,
                    coinsPerRun: r.coinsPerRun,
                    salesCount: r.salesCount,
                    usesCount: r.usesCount,
                })), null, 2)
                : 'No live results found for this query.'
            }

---

Answer the query using the context above. Prioritize PRIMARY SITE KNOWLEDGE for how-to and platform questions.`;

        const customOpenAI = createOpenAI({
            apiKey: process.env.OPENAI_KEY || process.env.OPENAI_API_KEY,
        });

        const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

        const result = await streamText({
            model: customOpenAI('gpt-4o'),
            system: systemPrompt,
            prompt: userPrompt,
            maxSteps: 3, // allow: 1 optional tool call + 1 final answer step
            tools: {
                search_platform_database: tool({
                    description: 'Search the RentPrompts database for real items (AI apps, products, blogs, courses, bounties, models) based on user intent. Call this for discovery queries when you need specific items from the database, especially when the user mentions price filters (free, cheap, premium) or specific categories.',
                    parameters: z.object({
                        keywords: z.string().describe('Search keywords extracted from the user query (e.g. "marketing email" from "free AI apps for marketing emails"). Leave empty string if only filtering by category/price.'),
                        category: z.string().describe('The specific category slug to search in (e.g. "ai-apps", "blogs", "battle-votes"). Leave empty to search all.'),
                        maxPrice: z.number().optional().describe('Maximum price filter in coins. Use 0 for free items, 50 for cheap, omit for any price.'),
                        minPrice: z.number().optional().describe('Minimum price filter in coins. Use 100 for premium/expensive items.'),
                        limit: z.number().default(8).describe('Max number of results to return, default 8.'),
                    }),
                    execute: async ({ keywords, category, maxPrice, minPrice, limit }) => {
                        try {
                            // Build the query combining keywords + modifiers
                            let queryParts: string[] = [];
                            if (maxPrice === 0) queryParts.push('free');
                            else if (maxPrice !== undefined && maxPrice <= 50) queryParts.push('cheap');
                            else if (minPrice !== undefined && minPrice >= 100) queryParts.push('premium');

                            // Map category aliases to search query terms
                            const categoryQueryMap: Record<string, string> = {
                                'ai-apps': 'ai apps',
                                'products': 'products',
                                'blogs': 'blogs',
                                'courses': 'courses',
                                'models': 'models',
                                'bounties': 'bounties',
                                'users': 'users',
                                '': '',
                            };
                            if (category && categoryQueryMap[category]) {
                                queryParts.push(categoryQueryMap[category]);
                            }
                            if (keywords.trim()) queryParts.push(keywords.trim());

                            const q = queryParts.filter(Boolean).join(' ');
                            if (!q) return { items: [], message: 'No search terms provided.' };

                            const url = `${baseUrl}/api/search?q=${encodeURIComponent(q)}&limit=${limit}`;
                            const res = await fetch(url, { headers: { 'Content-Type': 'application/json' } });

                            if (!res.ok) return { items: [], message: `Search failed: ${res.statusText}` };

                            const data = await res.json();
                            const items = (Array.isArray(data.results) ? data.results : []).slice(0, limit).map((r: any) => ({
                                ...r,
                                id: r.id,
                                title: r.title || r.name,
                                description: (r.description || '').slice(0, 150),
                                type: r.type || r._collection,
                                price: r.price,
                                coinsPerRun: r.coinsPerRun,
                            }));

                            return { items, totalFound: data.results?.length ?? 0, searchedQuery: q };
                        } catch (err: any) {
                            return { items: [], message: `Tool error: ${err.message}` };
                        }
                    },
                }),
            },
        });

        return result.toDataStreamResponse();

    } catch (err) {
        console.error('Agent route error:', err);
        return new Response('Internal server error', { status: 500 });
    }
}
