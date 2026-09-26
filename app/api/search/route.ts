// file name - app/api/search/route.ts
import { NextResponse } from 'next/server';
import { withObservability } from '@/lib/observability/withObservability';

export const dynamic = 'force-dynamic';

// Type definition for collection config (for URL/display logic only)
type CollectionConfig = {
  titleField: string;
  imageField: string | null;
  descriptionField: string;
  type: string;
  uiTypeLabel: string;
};

function normalizeMediaUrl(url?: string | null): string | undefined {
  if (!url || typeof url !== 'string') return undefined;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  const base = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL || '';
  if (!base) return url.startsWith('/') ? url : `/${url}`;
  return url.startsWith('/') ? `${base}${url}` : `${base}/${url}`;
}

function extractImageUrl(value: any): string | undefined {
  if (!value) return undefined;

  if (typeof value === 'string') {
    return normalizeMediaUrl(value);
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      const candidate =
        extractImageUrl(item?.image) ||
        extractImageUrl(item?.thumbnail) ||
        extractImageUrl(item?.media) ||
        extractImageUrl(item?.url) ||
        extractImageUrl(item);
      if (candidate) return candidate;
    }
    return undefined;
  }

  if (typeof value === 'object') {
    return (
      extractImageUrl(value?.sizes?.thumbnail?.url) ||
      extractImageUrl(value?.sizes?.card?.url) ||
      extractImageUrl(value?.sizes?.preview?.url) ||
      extractImageUrl(value?.sizes?.feature?.url) ||
      extractImageUrl(value?.url) ||
      extractImageUrl(value?.image) ||
      extractImageUrl(value?.thumbnail) ||
      extractImageUrl(value?.bannerImage) ||
      extractImageUrl(value?.profileImage)
    );
  }

  return undefined;
}

// COLLECTION_CONFIG for URL generation and display logic
const COLLECTION_CONFIG: Record<string, CollectionConfig> = {
  rapps: {
    titleField: 'name',
    imageField: 'images',
    descriptionField: 'description',
    type: 'ai-apps',
    uiTypeLabel: 'AI-App'
  },
  models: {
    titleField: 'name',
    imageField: 'modelImage',
    descriptionField: 'description',
    type: 'generate',
    uiTypeLabel: 'Model'
  },
  blogs: {
    titleField: 'title',
    imageField: 'images',
    descriptionField: 'content',
    type: 'blog',
    uiTypeLabel: 'Blog'
  },
  products: {
    titleField: 'name',
    imageField: 'images',
    descriptionField: 'description',
    type: 'product',
    uiTypeLabel: 'Product'
  },
  users: {
    titleField: 'user_name',
    imageField: 'profileImage',
    descriptionField: 'genInfo.profession',
    type: 'users',
    uiTypeLabel: 'User'
  },
  courses: {
    titleField: 'title',
    imageField: 'bannerImage',    // bannerImage is the required image field; thumbnail is a video
    descriptionField: 'shortDescription', // plain text, not richText block
    type: 'ai-academy/course',    // generates /ai-academy/course/{slug}
    uiTypeLabel: 'Course'
  },
  bounties: {
    titleField: 'title',
    imageField: null,
    descriptionField: 'content',
    type: 'bounties',
    uiTypeLabel: 'Bounty'
  },
};

// ─── RELEVANCE SCORING ────────────────────────────────────────────────────────
// Collection-keyword mapping: if user query = keyword, boost that collection
const COLLECTION_KEYWORDS: Record<string, string> = {
  blog: 'blogs',
  blogs: 'blogs',
  rapp: 'rapps',
  rapps: 'rapps',
  'ai app': 'rapps',
  'ai-app': 'rapps',
  'ai apps': 'rapps',
  'ai-apps': 'rapps',
  product: 'products',
  products: 'products',
  prompt: 'products',
  prompts: 'products',
  asset: 'products',
  assets: 'products',
  model: 'models',
  models: 'models',
  user: 'users',
  users: 'users',
  creator: 'users',
  creators: 'users',
  expert: 'users',
  experts: 'users',
  course: 'courses',
  courses: 'courses',
  academy: 'courses',
  'ai academy': 'courses',
  'ai-academy': 'courses',
  bounty: 'bounties',
  bounties: 'bounties',
};

function scoreResult(item: any, query: string): number {
  const q = query.toLowerCase().trim();
  // safeStr: Payload CMS can return objects for some fields — guard against .toLowerCase() crash
  const safeStr = (v: any): string => (typeof v === 'string' ? v : '');
  const title = (safeStr(item.name) || safeStr(item.title) || safeStr(item.user_name)).toLowerCase();
  const desc = (safeStr(item.description) || safeStr(item.content)).toLowerCase();
  const category = (safeStr(item.category) || safeStr(item.type)).toLowerCase();

  const MODEL_TYPE_KEYWORDS: Record<string, string[]> = {
    text: ['text', 'text generation', 'llm', 'language model', 'writing', 'chat model'],
    image: ['image', 'image generation', 'text to image', 'text-to-image', 'photo', 'photos'],
    video: ['video', 'video generation', 'text to video', 'text-to-video', 'clip', 'clips'],
    audio: ['audio', 'music', 'voice', 'speech', 'sound'],
  };

  let expectedModelType: string | null = null;
  for (const [modelType, keywords] of Object.entries(MODEL_TYPE_KEYWORDS)) {
    if (keywords.some((keyword) => q.includes(keyword))) {
      expectedModelType = modelType;
      break;
    }
  }

  // ── COLLECTION KEYWORD FILTERING ──────────────────────────────────────────
  // Detect if the user's query mentions a collection category anywhere in the phrase.
  // We sort by length descending so that "ai app" matches before "app".
  let expectedCollection: string | null = null;
  const sortedKeywords = Object.keys(COLLECTION_KEYWORDS).sort((a, b) => b.length - a.length);
  for (const key of sortedKeywords) {
    const regex = new RegExp(`\\b${key}\\b`, 'i');
    if (regex.test(q)) {
      expectedCollection = COLLECTION_KEYWORDS[key];
      break;
    }
  }

  // If query EXACTLY matches a collection keyword (e.g. 'blogs' and literally nothing else),
  // items from the WRONG collection get score=0 immediately.
  const exactCollection = COLLECTION_KEYWORDS[q];
  if (exactCollection && item._collection !== exactCollection) return 0;

  if (expectedModelType && item._collection === 'models') {
    const actualModelType = category;
    if (actualModelType !== expectedModelType) {
      const exactTypeMention = title.includes(expectedModelType) || desc.includes(expectedModelType);
      if (!exactTypeMention) return 0;
    }
  }

  // ── INTENT AWARENESS PENALTY ──────────────────────────────────────────────
  // If a category was detected but this item is from a DIFFERENT collection,
  // we apply a massive penalty unless it's a "Search Concept" or "How-To Guide".
  // This ensures that "bounty" results stay focused on bounties.
  const isSpecialCollection = item._collection === 'search-concepts' || item._collection === 'how-to-guides';
  if (expectedCollection && item._collection !== expectedCollection && !isSpecialCollection) {
    // Only allow if title has an EXACT match or starts with the query word
    // Otherwise, tank the score.
    const titleMatch = title === q || title.startsWith(q + ' ') || title.includes(' ' + q + ' ');
    if (!titleMatch) return 0;
  }

  let score = 0;

  // Title match scoring (highest priority)
  if (title === q) score += 100;
  else if (title.startsWith(q)) score += 80;
  else if (title.includes(q)) score += 60;
  else if (q.split(' ').every((word: string) => title.includes(word))) score += 40; // All query words in title

  // --- PARTIAL WORD MATCHING FOR TYPO FALLBACK ---
  // Give points if at least SOME of the words match (helps 'line art illustrion' rank 'line art illustration' top)
  const qWords = q.split(/\s+/).filter((w: string) => w.length > 2);
  let matchedWordsInTitle = 0;
  for (const w of qWords) {
    if (title.includes(w)) {
      score += 15;
      matchedWordsInTitle++;
    } else if (desc.includes(w)) {
      score += 5;
    }
  }

  // Bonus if multiple words match the title
  if (matchedWordsInTitle > 1) {
    score += matchedWordsInTitle * 10;
  }

  // Special objects: push dynamic search concepts and how-to guides to the very top if they matched
  if (isSpecialCollection) {
    score += 1500; // Massively boost score (increased from 150)
  }

  // Category match
  if (category === q || category.includes(q)) score += 15;

  // Collection match boost - massively prioritize requested categories dynamically
  if (expectedCollection && item._collection === expectedCollection) score += 500;

  // Description-only match = LOW score (keeps results but pushes them to bottom)
  if (desc.includes(q) && !title.includes(q)) score += 5;

  // Ensure items from the correct collection always get at least a baseline score
  if (expectedCollection && item._collection === expectedCollection && score === 0) score = 1;

  return score;
}

async function handler(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get('q');
    const log = searchParams.get('log'); // Extract log param
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '15', 10);
    const isAgent = searchParams.get('isAgent') === 'true';

    if (!query || query.trim().length < 2) {
      return NextResponse.json({ results: [], page: 1, totalPages: 0, hasNextPage: false });
    }

    const qLower = query.toLowerCase().trim();

    // ─── EARLY EXIT FOR CONVERSATIONAL/HOW-TO QUERIES ───────────────────────
    // If the query is clearly a platform instruction or how-to question (e.g. "how to earn",
    // "how do I sell", "what is payout"), the fast database search is irrelevant —
    // only the Search Agent below can answer it. Return empty so the agent card
    // handles it cleanly without polluting the UI with random blogs.
    const isHowToQuery = /^(how (to|do|can|should|does|did|is)|what is|what are|why (is|are|do|does)|where (is|can)|how much|how many)/i.test(qLower)
      || /\b(earn|payout|withdraw|sell|buy|create|publish|upload|refund|transfer|recharge|subscribe|cancel|report|contact|verify|apply|download|access|activate)\b/i.test(qLower) && /\b(how|to|can|do)\b/i.test(qLower)
      || /\b(cost|costs|pricing|payout|recharge|coins|wallet)\b/i.test(qLower);

    if (isHowToQuery) {
      // Let the Search Agent card handle this — don't pollute UI with database results
      return NextResponse.json({ results: [], page: 1, totalPages: 0, hasNextPage: false });
    }


    // ─── QUERY TRANSFORMATION FOR PAYLOAD TEXT SEARCH ──────────────────────
    // For EXACT single-keyword queries (e.g. "ai apps", "blogs"), map them to
    // the singular base form that Payload stores (e.g. "ai app", "blog").
    const PAYLOAD_QUERY_MAP: Record<string, string> = {
      'ai apps': 'ai app',
      'ai-apps': 'ai app',
      'ai-app': 'ai app',
      'blogs': 'blog',
      'products': 'product',
      'prompts': 'prompt',
      'assets': 'asset',
      'models': 'model',
      'users': 'user',
      'creator': 'user',
      'creators': 'user',
      'experts': 'user',
      'expert': 'user',
      'bounties': 'bounty',
      'courses': 'course',
      'academy': 'course',
      'ai academy': 'course',
      'ai-academy': 'course',
    };

    // ─── SMART SEMANTIC QUERY PROCESSING ────────────────────────────────────
    // Previously, we were stripping "free" and category keywords here.
    // However, the backend globalSearch is already capable of handling these.
    // By passing the original query, we ensure the backend correctly identifies
    // the price intent and category focus.
    const payloadQuery = query;

    // Identify the user to Payload with their token as an Authorization header. A forwarded
    // Cookie header is ignored by Payload 3.90 on server-side requests (no browser Origin /
    // Sec-Fetch-Site), so the search ran anonymously.
    const sessionToken = (req.headers.get('cookie') || '')
      .split(';')
      .map((part) => part.trim())
      .find((part) => part.startsWith('payload-token='))
      ?.slice('payload-token='.length);
    const authHeader: Record<string, string> = sessionToken ? { Authorization: `JWT ${sessionToken}` } : {};

    // Call Payload CMS global search endpoint (depth=1 populates nested images, depth=0 for agent speed)
    const payloadResponse = await fetch(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/globalSearch?query=${encodeURIComponent(payloadQuery)}&log=${log || 'false'}&depth=${isAgent ? 0 : 1}&page=${page}&limit=${limit}&isAgent=${isAgent}`,
      {
        method: 'GET',
        headers: authHeader,
      }
    );

    if (!payloadResponse.ok) {
      const errText = await payloadResponse.text();
      console.error('Payload search failed response:', errText);
      throw new Error(`Payload search failed: ${payloadResponse.statusText} - ${errText}`);
    }

    const { results: payloadResults, totalPages, hasNextPage } = await payloadResponse.json();

    // Transform results for frontend
    const transformedResults = payloadResults.map((doc: any) => {
      const collectionName = doc._collection;
      const config = COLLECTION_CONFIG[collectionName];

      if (!config) {
        console.warn(`No config found for collection: ${collectionName}`);
        return null;
      }

      // --- Image URL Extraction Logic ---
      let imageUrl: string | undefined = undefined;
      const imageFieldName = config.imageField;

      if (imageFieldName && doc[imageFieldName]) {
        imageUrl = extractImageUrl(doc[imageFieldName]);
      }

      // --- Description Extraction Logic ---
      let description: string | undefined = undefined;
      if (config.descriptionField) {
        const descriptionParts = config.descriptionField.split('.');
        let currentDesc: any = doc;
        for (const part of descriptionParts) {
          if (currentDesc && typeof currentDesc === 'object' && part in currentDesc) {
            currentDesc = currentDesc[part];
          } else {
            currentDesc = undefined;
            break;
          }
        }
        if (typeof currentDesc === 'string') {
          description = currentDesc;
        }
      }

      // --- Title Extraction Logic ---
      let title: string = 'Untitled';
      if (config.titleField) {
        const titleParts = config.titleField.split('.');
        let currentTitle: any = doc;
        for (const part of titleParts) {
          if (currentTitle && typeof currentTitle === 'object' && part in currentTitle) {
            currentTitle = currentTitle[part];
          } else {
            currentTitle = undefined;
            break;
          }
        }
        if (typeof currentTitle === 'string') {
          title = currentTitle;
        }
      }

      // --- Slug Logic for URL ---
      let slugForUrl: string;
      if (collectionName === 'users') {
        if (typeof doc.user_name === 'string' && doc.user_name.trim() !== '') {
          slugForUrl = doc.user_name.trim();
        } else if (typeof doc.slug === 'string' && doc.slug.trim() !== '') {
          slugForUrl = doc.slug.trim();
        } else {
          slugForUrl = doc.id;
          console.warn(`User (ID: ${doc.id}) missing user_name and slug for URL. Using ID.`);
        }
      } else {
        slugForUrl = (typeof doc.slug === 'string' && doc.slug.trim() !== '') ? doc.slug.trim() : doc.id;
      }

      // --- URL and Path Type Logic ---
      const pathTypeForUrl = config.type || collectionName;
      let url: string;
      const docModelSpecificTypeRaw = (collectionName === 'models' && typeof doc.type === 'string' && doc.type.trim() !== '') ? doc.type.trim() : undefined;

      // Modified URL logic for models
      if (collectionName === 'models' && docModelSpecificTypeRaw) {
        let modelTypePathSegment = docModelSpecificTypeRaw.toLowerCase();

        // If actual model type is 'vision', use 'text' for URL path
        if (modelTypePathSegment === 'vision') {
          modelTypePathSegment = 'text';
        }

        if (modelTypePathSegment === 'text') {
          // For 'text' and 'vision' (converted to text) models
          url = `/${pathTypeForUrl}/${modelTypePathSegment}`;
        } else {
          // For other models (audio, image, video, etc.)
          url = `/${pathTypeForUrl}/${modelTypePathSegment}/${slugForUrl}`;
        }
      } else {
        // For all other collections
        url = `/${pathTypeForUrl}/${slugForUrl}`;
      }

      // --- UI Display Type Logic ---
      let uiDisplayTypeForSuggestion: string;
      if (collectionName === 'models' && docModelSpecificTypeRaw) {
        uiDisplayTypeForSuggestion = `${pathTypeForUrl}-${docModelSpecificTypeRaw.toLowerCase()}`;
      } else {
        uiDisplayTypeForSuggestion = config.uiTypeLabel || pathTypeForUrl;
      }

      // --- Relevance Score (computed here, before removing _collection from doc) ---
      const relevanceScore = scoreResult({ ...doc, _collection: collectionName }, query);

      // --- Extra metadata for richer UI ---
      const rawPrice: number | undefined = typeof doc.price === 'number' ? doc.price : undefined;
      const rawDiscountedPrice: number | undefined = typeof doc.discountedPrice === 'number' ? doc.discountedPrice : undefined;
      // Show the discounted price (matches marketplace card logic) when it's a valid discount.
      const price: number | undefined = (rawDiscountedPrice !== undefined && rawDiscountedPrice > 0 && rawPrice !== undefined && rawDiscountedPrice < rawPrice)
        ? rawDiscountedPrice
        : rawPrice;
      const salesCount: number | undefined = typeof doc.salesCount === 'number' ? doc.salesCount
        : typeof doc.sales === 'number' ? doc.sales
          : Array.isArray(doc.purchases) ? doc.purchases.length : undefined;
      const coinsPerRun: number | undefined = typeof doc.totalCost === 'number' ? doc.totalCost + (typeof doc.price === 'number' ? doc.price : 0)
        : typeof doc.coinsPerRun === 'number' ? doc.coinsPerRun
          : typeof doc.cost === 'number' ? doc.cost : undefined;
      const usesCount: number | undefined = typeof doc.usesCount === 'number' ? doc.usesCount
        : typeof doc.uses === 'number' ? doc.uses
          : typeof doc.runCount === 'number' ? doc.runCount
            : Array.isArray(doc.purchases) ? doc.purchases.length : undefined;

      // Extract dynamic UI fields for Concepts and Guides
      const icon = doc.icon;
      const actionLink = doc.actionLink;
      const actionLinks = doc.actionLinks;
      const steps = doc.steps;

      return {
        id: doc.id,
        title: title,
        slug: slugForUrl,
        type: pathTypeForUrl,
        url: url,
        image: imageUrl,
        description: description,
        specificType: docModelSpecificTypeRaw,
        uiDisplayType: uiDisplayTypeForSuggestion,
        _score: relevanceScore,        // Used by SearchWrapper for ordering
        _collection: collectionName,   // Used by SearchWrapper for badge color logic
        price,
        salesCount,
        coinsPerRun,
        usesCount,
        icon,
        actionLink,
        actionLinks,
        steps,
        createdAt: doc.createdAt,
      };
    }).filter(Boolean); // Remove any null results

    // ─── SMART SORTING (Intent Aware) ────────────────────────────────────────
    // If the user's query has "latest" or "top" intent, we re-order results
    // so the Agent (which only sees the first few) can pick the right ones.
    const isLatestIntent = /\b(latest|newest|recent|recently|nayi|naye|nayaan|nayas)\b/i.test(qLower);
    const isTopIntent = /\b(top|best|popular|trending|hits|sabse achha|sabse badhiya)\b/i.test(qLower);

    if (isLatestIntent) {
      // Sort by date (descending)
      transformedResults.sort((a: any, b: any) => {
        const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return timeB - timeA;
      });
    } else if (isTopIntent) {
      // Sort by relevance first, then popularity, so "best text models" stays text-focused.
      transformedResults.sort((a: any, b: any) => {
        const relevanceA = a._score || 0;
        const relevanceB = b._score || 0;
        if (relevanceA !== relevanceB) return relevanceB - relevanceA;

        const popA = (a.salesCount || 0) + (a.usesCount || 0);
        const popB = (b.salesCount || 0) + (b.usesCount || 0);
        return popB - popA;
      });
    } else {
      // Default: Sort by relevance score (descending)
      transformedResults.sort((a: any, b: any) => (b._score || 0) - (a._score || 0));
    }

    // ─── PRICE INTENT FILTER ─────────────────────────────────────────────────
    // If the user's ORIGINAL query had price-intent words, filter results so only
    // items matching that price range are shown. We use `coinsPerRun` for AI Apps
    // (rapps) and `price` for products/courses. This runs AFTER the fetch since the
    // semantic query extractor strips price words before sending to globalSearch.
    let filteredByPrice = transformedResults as any[];
    const hasFreeIntent = /\b(free|zero|no cost|complimentary)\b/i.test(qLower);
    const hasCheapIntent = /\b(cheap|affordable|budget|low cost|inexpensive|under \d+)\b/i.test(qLower);
    const hasPremiumIntent = /\b(premium|expensive|high end|high-end)\b/i.test(qLower);

    if (hasFreeIntent) {
      filteredByPrice = filteredByPrice.filter((r: any) => {
        const runCost = r.coinsPerRun ?? null;
        const buyPrice = r.price ?? null;
        // AI Apps: free = 0 totalCost to run. Products/Courses: free = 0 price.
        if (runCost !== null) return runCost === 0;
        if (buyPrice !== null) return buyPrice === 0;
        return false; // If no price info, exclude from free filter
      });
    } else if (hasCheapIntent) {
      filteredByPrice = filteredByPrice.filter((r: any) => {
        const runCost = r.coinsPerRun ?? null;
        const buyPrice = r.price ?? null;
        if (runCost !== null) return runCost <= 10;
        if (buyPrice !== null) return buyPrice < 50;
        return true; // No price info → don't filter out
      });
    } else if (hasPremiumIntent) {
      filteredByPrice = filteredByPrice.filter((r: any) => {
        const runCost = r.coinsPerRun ?? null;
        const buyPrice = r.price ?? null;
        if (runCost !== null) return runCost >= 20;
        if (buyPrice !== null) return buyPrice >= 100;
        return true;
      });
    }

    // ─── FILTER WRONG-COLLECTION RESULTS ────────────────────────────────────
    // When query is an exact collection keyword (e.g. "blogs", "rapps"), remove
    // items from the wrong collection (they have score=0 from scoreResult).
    const qLowerTrimmed = query.toLowerCase().trim();
    let expectedCollectionForFilter: string | null = null;
    const sortedKeywordsForFilter = Object.keys(COLLECTION_KEYWORDS).sort((a, b) => b.length - a.length);
    for (const key of sortedKeywordsForFilter) {
      const regex = new RegExp(`\\b${key}\\b`, 'i');
      if (regex.test(qLowerTrimmed)) {
        expectedCollectionForFilter = COLLECTION_KEYWORDS[key];
        break;
      }
    }

    let finalResults = filteredByPrice;
    if (expectedCollectionForFilter) {
      // If a category was specifically requested, only show items with a positive score
      // for that category (scoreResult would have tanked irrelevant items to 0)
      finalResults = filteredByPrice.filter((r: any) => (r._score || 0) > 0);

      // --- FALLBACK SEARCH IF EMPTY ---
      // If we detected a category intent (e.g. "top courses") and got NO results that match the exact query
      // but are in that category, do a broader search using ONLY the category keyword itself.
      if (finalResults.length === 0) {
        const fallbackResponse = await fetch(
            `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/globalSearch?query=${encodeURIComponent(expectedCollectionForFilter)}&limit=5&depth=1`,
            {
              method: 'GET',
              headers: authHeader,
            }
          );
        if (fallbackResponse.ok) {
            const { results: fallbackResults } = await fallbackResponse.json();
            // Filter only the relevant collection from fallback results
            const relevantFallback = fallbackResults.filter((r: any) => r._collection === expectedCollectionForFilter);
            // Re-transform and manually boost scores for these items so they are shown
            if (relevantFallback.length > 0) {
               // Use the same transformation logic — ideally this should be a shared function
               // but we'll manually push them for now to fix the UX quickly
               const transformedFallback = relevantFallback.map((doc: any) => {
                   const config = COLLECTION_CONFIG[expectedCollectionForFilter!];
                   if (!config) return null;
                   
                   // Simplified title/url extraction for fallback fix
                   const titleField = config.titleField.split('.').reduce((obj, key) => obj?.[key], doc) || 'Untitled';
                   const slug = doc.slug || doc.id;
                   const url = `/${config.type}/${slug}`;

                   return {
                     id: doc.id,
                     title: titleField,
                     url: url,
                     image: config.imageField ? extractImageUrl(doc[config.imageField]) : undefined,
                     uiDisplayType: config.uiTypeLabel,
                     _score: 1000, // Force to the top
                     _collection: doc._collection,
                     price: (typeof doc.discountedPrice === 'number' && doc.discountedPrice > 0 && typeof doc.price === 'number' && doc.discountedPrice < doc.price)
                       ? doc.discountedPrice
                       : doc.price,
                     coinsPerRun: typeof doc.totalCost === 'number' ? doc.totalCost + (doc.price || 0) : (doc.coinsPerRun || doc.cost),
                     salesCount: doc.salesCount || doc.sales || (Array.isArray(doc.purchases) ? doc.purchases.length : 0),
                     usesCount: doc.usesCount || doc.uses || doc.runCount || (Array.isArray(doc.purchases) ? doc.purchases.length : 0),
                   };
               }).filter(Boolean);
               finalResults = transformedFallback as any[];
            }
        }
      }
    }

    return NextResponse.json({ results: finalResults, page, totalPages: totalPages || 1, hasNextPage: hasNextPage || false });

  } catch (err: any) {
    console.error('Global search error in GET /api/search:', err);
    return NextResponse.json(
      { error: 'Internal server error during search execution' },
      { status: 500 }
    );
  }
}

export const GET = withObservability(handler, 'GET')
