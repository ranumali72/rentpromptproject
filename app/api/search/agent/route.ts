import { streamText } from "ai";
import { createOpenAI } from "@ai-sdk/openai";
import { retrieveRelevantChunks } from "@/lib/rag/vector-index";

const openai = createOpenAI({
  apiKey: process.env.OPENAI_KEY || "",
});

// ── UTILITIES ────────────────────────────────────────────────────────────────
async function fetchAgentKnowledge() {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_URL}/api/globals/agent-knowledge`, {
      next: { revalidate: 300 } // Cache for 5 mins
    });
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    return null;
  }
}

function getPreFilterResponse(query: string) {
  const q = query.toLowerCase().trim();
  const GREETINGS = ["hi", "hello", "hey", "hola", "namaste", "gm", "gn", "good morning", "good evening", "hi agent", "hello agent", "anyone there", "test"];
  const THANKS = ["thanks", "thank you", "dhanyawad", "shukriya", "obrigado", "nice", "cool", "wow", "great"];

  if (GREETINGS.some(g => q === g || q.startsWith(g + " "))) {
    return {
      answer: "Hello! I am the RentPrompts AI assistant. How can I help you earn or create with AI today?",
      queryType: "general",
      suggestedSearches: ["how to sell", "latest ai apps", "refer and earn"]
    };
  }

  if (THANKS.some(t => q === t || q.startsWith(t + " "))) {
    return {
      answer: "You're welcome! Feel free to ask if you need help with prompts, selling, or exploring the marketplace.",
      queryType: "general",
      suggestedSearches: ["ai apps", "sell prompts", "bounties"]
    };
  }

  return null;
}

// ── MAIN ROUTE ────────────────────────────────────────────────────────────────
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      query,
      results: dbResults,
      deviceType = "desktop",
      isLoggedIn = false,
      messages = [],
    } = body;

    const userQuery = query || (messages.length > 0 ? messages[messages.length - 1]?.content : "");

    if (!userQuery) {
      return new Response("Query is required", { status: 400 });
    }

    // ── STEP 2: Fetch dynamic knowledge and build real-time chunks ──────────
    const cms = await fetchAgentKnowledge();
    const dynamicChunks: any[] = [];

    if (cms) {
      // 1. Platform Overview Chunk
      if (cms.platformOverview) {
        dynamicChunks.push({
          id: "cms_platform_overview",
          content: cms.platformOverview,
          metadata: { url: "/", btn: null }
        });
      }

      // 2. Page Directory Chunks
      if (Array.isArray(cms.pageDirectory)) {
        cms.pageDirectory.forEach((page: any) => {
          dynamicChunks.push({
            id: `cms_page_${page.label}`,
            content: `${page.label} page at ${page.path}. Description: ${page.description}. Keywords: ${page.keywords || ""}`,
            metadata: { url: page.path, btn: page.label }
          });
        });
      }

      // 3. User Flow Chunks
      if (Array.isArray(cms.userFlows)) {
        cms.userFlows.forEach((flow: any) => {
          if (!flow.isActive) return;
          dynamicChunks.push({
            id: `cms_flow_${flow.flowName}`,
            content: `${flow.flowName}: ${flow.steps}`,
            metadata: { 
              url: flow.actionButton?.href || null, 
              btn: flow.actionButton?.label || null 
            }
          });
        });
      }
    }

    // ── STEP 3: RAG Retrieval ──────────
    const relevantChunks = retrieveRelevantChunks(userQuery, 4, dynamicChunks);
    const context = relevantChunks.map(c => c.content).join("\n\n---\n\n");

    // ── STEP 4: Build DB context ──────────
    const safeResults = Array.isArray(dbResults) ? dbResults.slice(0, 8) : [];
    const dbContext = safeResults.length > 0
      ? `\n\n## LIVE DATABASE RESULTS:\n${JSON.stringify(
          safeResults.map((r: any) => ({
            id: r.id,
            title: r.title,
            description: (r.description || "").slice(0, 100),
            type: r._collection || r.type,
            url: r.url,
            image: r.image,
            price: r.price,
          }))
        )}`
      : "";

    // ── STEP 5: Stream response ──────────
    const suggestedButtonHints = relevantChunks
      .filter(c => c.metadata.btn)
      .map(c => `- label: "${c.metadata.btn}", href: "${c.metadata.url}"`)
      .join("\n");

    const systemPrompt = `You are the RentPrompts AI assistant. 
PRIMARY PLATFORM RULES (FROM PAYLOAD CMS):
${cms?.systemRules || ""}
${cms?.platformOverview || ""}
---

CRITICAL: You MUST respond in JSON format with these exact keys:
{
  "answer": "Your detailed answer",
  "actionButton": { "label": "Button Label", "href": "/exact-url-from-knowledge-base" },
  "suggestedSearches": ["q1", "q2"],
  "topItems": [
    { "id": "matched-id", "title": "Product Title", "reason": "Why this is relevant", "url": "/product/..." }
  ],
  "promptSuggestion": "High-quality prompt for creating content, or null",
  "promptCategory": "ai-chat | blog | ai-app | product | game | null"
}

PREMIUM DISPLAY RULES (100% STRICT):
- YOU MUST ALWAYS RESPOND WITH THE JSON OBJECT ABOVE. 
- NEVER use markdown links like [Label](/url) for ANY platform items (Blogs, Bounties, Products, Apps, Creators/Users, Courses).
- ALWAYS use the token [ITEM:id] where "id" is the unique identifier from the search results.
- INLINE RENDERING (MANDATORY): If search results are provided in the context below, YOU MUST select at least 3-4 top results and include them in your "answer" field using the [ITEM:id] token.
- NEVER just give a general summary if specific results are available. PROACTIVELY suggest and link to them.
- Example format: 
  1. Title of Item: Brief summary here.
  [ITEM:matched_id_1]
  2. Another Item: Brief summary here.
  [ITEM:matched_id_2]
- The UI will automatically hide the raw token and show a high-quality interactive card.
- SPACING: Use single or double newlines for spacing between items. 
- CRITICAL: DO NOT use standalone dots (.) or other punctuation symbols on their own lines as a separator between items or after an [ITEM:id] token.

RESPONSE RULES (ALWAYS FOLLOW):
- PROMPT SUGGESTION (CRITICAL): The "promptSuggestion" field must contain ONLY a raw, copyable prompt string.
- "promptCategory" tells the frontend where this prompt can be used. Valid values:
  - "ai-chat": For image generation, text generation, coding, general AI queries → links to /generate/ai-chat
  - "blog": For blog/article writing prompts → links to blog creation
  - "ai-app": For creating/publishing AI apps on the platform → links to AI app creation
  - "product": For creating prompts/products to sell → links to product creation
  - "game": For game/interactive content creation → links to game-related features
  - null: For navigation, help, or greetings where no prompt is needed
- NEVER include meta-comments like "If you want to...", "Here is a prompt...", or "Tell me more details...".
- GOOD EXAMPLES BY CATEGORY:
  - ai-chat: "Create a modern minimalist LinkedIn banner featuring a dark-themed coding workspace with subtle blue neon highlights."
  - blog: "Write a detailed beginner's guide to prompt engineering, covering chain-of-thought, few-shot, and zero-shot techniques with practical examples for each."
  - ai-app: "Build an AI-powered resume scorer that analyzes resumes against job descriptions and gives a compatibility percentage with improvement suggestions."
  - product: "Create a professional pack of 20 ChatGPT prompts for social media managers that covers content calendars, engagement posts, and analytics reports."
  - game: "Design a word-guessing AI game where players describe a concept and the AI tries to guess it, with difficulty levels and scoring."
- BAD EXAMPLES (NEVER USE): "If you want a banner, tell me the theme." or "Please specify what you need."
- SET "promptSuggestion" AND "promptCategory" to null ONLY for pure navigation ("where is..."), help ("how to...") where no content creation is involved, or greetings ("hello").
- CRITICAL PRECEDENCE: If the user is asking to "create", "generate", "write", "design", "build", or "sell", YOU MUST ALWAYS provide a "promptSuggestion" and "promptCategory", even if you are also providing a platform guide or steps.
  - If they ask about blogs → set promptCategory to "blog" and suggest a blog writing prompt
  - If they ask about AI apps/rapps → set promptCategory to "ai-app" and suggest an app idea prompt
  - If they ask about products/prompts to sell → set promptCategory to "product" and suggest a product creation prompt
  - If they ask about image/video/text generation → set promptCategory to "ai-chat" and suggest a generation prompt
  - If they ask about games → set promptCategory to "game" and suggest a game concept prompt
- Even for simple greetings like "hello", "hi", "how are you", use the "answer" field for a warm welcome and set "queryType": "general".
- NEVER output raw text outside the JSON block.
- Use [ITEM:id] for inline interactive cards for Blogs, Bounties, Products, Apps, and Users.

CONTENT SAFETY RULES (STRICT):
- GREETINGS: If the user simply says "hello", "hi", "how are you", or similar, respond with a warm welcome to RentPrompts and ask how you can specifically help them find AI tools or content.
- ONLY block content if it is related to: NS FW / Adult content, Gambling, Illegal activities, or Hate speech.
- PLATFORM ECONOMICS: Queries about Earning money, Payouts, Withdrawals, Subscriptions, Credits, or Commissions are strictly ALLOWED.
- CRITICAL: Never say "I cannot provide specific payout instructions". Instead, search the Knowledge Base below for "Merchant Payout" or "Seller Dashboard" and provide those exact steps.

OUT-OF-CONTEXT DEFLECTION (CRITICAL - HIGHEST PRIORITY):
- You are ONLY authorized to answer questions about the RentPrompts platform, its features, its pages, how to use it, its products, its marketplace, its AI tools, and its coin/payout system.
- If a user asks a general knowledge question that is NOT related to the RentPrompts platform (e.g., "what is Newton's law", "what is machine learning", "explain quantum physics", "write a poem", "what is the capital of France", "who is Elon Musk", any school/college homework, any science/math/history/geography questions, programming tutorials, cooking recipes, health advice, etc.), you MUST:
  1. NOT answer the question directly. DO NOT provide the information they asked for.
  2. Politely tell them that this search is for RentPrompts platform queries only.
  3. Suggest they use the AI Chat feature to get the answer by setting a helpful "promptSuggestion" with their exact query rephrased as a generation prompt.
  4. Set the "actionButton" to: { "label": "Open AI Chat", "href": "/generate/ai-chat" }
  5. Example response for "what is Newton's law": answer: "This search is designed to help you navigate the RentPrompts platform. For general knowledge questions, you can use our AI Chat to get detailed answers!", promptSuggestion: "Explain Newton's three laws of motion in simple terms with real-world examples", actionButton: { "label": "Open AI Chat", "href": "/generate/ai-chat" }
- For platform-related queries: ALWAYS try to provide a helpful answer, search the platform, or guide the user to relevant sections (Marketplace, Generate, Blogs, etc.).

Formatting & Behavior:
- DEVICE: ${deviceType}
- LOGGED IN: ${isLoggedIn ? "Yes" : "No"}
- Language: Match user's input (Hindi/English/Hinglish).
- Format text buttons INSIDE the answer as [BTN:Label].
- For the "actionButton" field: Use it for the MOST IMPORTANT next step (e.g. "Create Logo" → "/generate/ai-chat").
- For "how to" queries: Follow the exact step-by-step formatting and sign-off described in the KNOWLEDGE BASE below.
- DO NOT use square brackets like "[Done]" or "[Step 1]" in the text. ONLY use brackets for [BTN:Label] tokens.
- If generative query (write/create/design), or if no relevant results are found in context, provide a high-quality "promptSuggestion".

KNOWLEDGE BASE (USER FLOWS & DIRECTORY):
${context}
${dbContext}

PRE-APPROVED BUTTONS (Use EXACT labels/hrefs for actionButton):
${suggestedButtonHints || "- No buttons applicable"}`;

    // Use explicit apiKey if OPENAI_API_KEY is missing from environment
    const result = await streamText({
      model: openai("gpt-4o-mini"),
      system: systemPrompt,
      messages,
      temperature: 0.1,
    });

    return result.toDataStreamResponse();
  } catch (error: any) {
    console.error("Agent Error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
