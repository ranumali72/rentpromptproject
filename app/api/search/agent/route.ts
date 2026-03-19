// app/api/search/agent/route.ts
// RAG-powered search agent — pure JS TF-IDF retrieval + streamText for useChat compatibility.
// Pre-filter handles greetings/thanks at ZERO cost.
// Response is streamed using the AI SDK so the frontend useChat hook works correctly.

import { retrieveRelevantChunks } from "@/lib/rag/vector-index";
import { createOpenAI } from "@ai-sdk/openai";
import { streamText } from "ai";

export const maxDuration = 30;

const customOpenAI = createOpenAI({
  apiKey: process.env.OPENAI_KEY || process.env.OPENAI_API_KEY || "",
});

// ── ZERO-COST PRE-FILTER ──────────────────────────────────────────────────────
const GREETINGS = [
  "hi", "hii", "hiii", "hiiii", "hello", "hey", "helo", "hlo",
  "namaste", "yo", "sup", "good morning", "gm", "good evening",
  "heya", "howdy", "hai", "whats up", "what's up"
];
const THANKS = [
  "thanks", "thank you", "thankyou", "thx", "ty",
  "great", "perfect", "awesome", "cool", "nice", "ok", "okay",
  "done", "bye", "goodbye", "cya", "got it", "understood"
];
const GIBBERISH = [
  "test", "testing", "1", "123", "abc", "?", "??", "???", "...", "asd", "qwerty"
];

function getPreFilterResponse(query: string): string | null {
  const q = query.toLowerCase().trim().replace(/[!.]+$/, "");

  if (GREETINGS.some(g => q === g)) {
    return JSON.stringify({
      answer: "Hi! I'm the RentPrompts AI assistant. 👋\n\nWhat are you looking for today?\n• Create content → [BTN:Open AI Chat]\n• Browse products → [BTN:Marketplace]\n• Start earning → [BTN:Dashboard]",
      queryType: "general",
      actionButton: null,
      topItems: [],
      suggestedSearches: ["ai apps", "sell prompts", "earn joules"]
    });
  }

  if (THANKS.some(t => q === t || q.startsWith(t + " "))) {
    return JSON.stringify({
      answer: "Happy to help! Is there anything else you need on RentPrompts?",
      queryType: "general",
      actionButton: null,
      topItems: [],
      suggestedSearches: ["marketplace", "dashboard", "generate"]
    });
  }

  if (GIBBERISH.some(g => q === g)) {
    return JSON.stringify({
      answer: "I'm here! Ask me anything about RentPrompts — how to sell, earn, generate AI content, or find products.",
      queryType: "general",
      actionButton: { label: "Browse Marketplace", url: "/marketplace" },
      topItems: [],
      suggestedSearches: ["ai apps", "sell prompts", "bounties"]
    });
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

    // Get the actual query from messages array (useChat sends it this way)
    const userQuery = query || (messages.length > 0 ? messages[messages.length - 1]?.content : "");

    if (!userQuery) {
      return new Response("Query is required", { status: 400 });
    }

    // ── STEP 1: Zero-cost pre-filter (stream the static JSON as text) ──────────
    const preFilterResponse = getPreFilterResponse(userQuery);
    if (preFilterResponse) {
      const encoder = new TextEncoder();
      const stream = new ReadableStream({
        start(controller) {
          // Stream in AI SDK text format: "0:" prefix for text chunks
          controller.enqueue(encoder.encode(`0:${JSON.stringify(preFilterResponse)}\n`));
          controller.close();
        },
      });
      return new Response(stream, {
        headers: {
          "Content-Type": "text/event-stream",
          "X-Vercel-AI-Data-Stream": "v1",
        },
      });
    }

    // ── STEP 2: RAG — pure JS TF-IDF (synchronous, zero cost) ─────────────────
    const relevantChunks = retrieveRelevantChunks(userQuery, 4);
    const context = relevantChunks.map(c => c.content).join("\n\n---\n\n");

    // ── STEP 3: Build DB context for discovery queries ─────────────────────────
    const safeResults = Array.isArray(dbResults) ? dbResults.slice(0, 8) : [];
    const dbContext = safeResults.length > 0
      ? `\n\n## LIVE DATABASE RESULTS (real items — use IDs and titles for topItems):\n${JSON.stringify(
          safeResults.map((r: any) => ({
            id: r.id,
            title: r.title,
            description: (r.description || "").slice(0, 100),
            type: r._collection || r.type,
            url: r.url,
            price: r.price,
            coinsPerRun: r.coinsPerRun,
          }))
        )}`
      : "";

    // ── STEP 4: Stream response using AI SDK (required for useChat) ────────────
    // Build suggested actionButton from the best matching KB chunk
    const bestChunk = relevantChunks.find(c => c.metadata.btn);
    const suggestedButtonHints = relevantChunks
      .filter(c => c.metadata.btn)
      .map(c => `- label: "${c.metadata.btn}", href: "${c.metadata.url}"`)
      .join("\n");

    const systemPrompt = `You are the RentPrompts AI assistant embedded in the search bar.
Answer ONLY using the CONTEXT FROM KNOWLEDGE BASE below. Do not invent information.

DEVICE TYPE: ${deviceType} — give navigation instructions for this device ONLY.
IS LOGGED IN: ${isLoggedIn ? "Yes" : "No"} — If Yes and user asks how to login/signup, say they are already logged in.

RULES:
- Answer in the SAME LANGUAGE the user typed in (Hindi/English/Hinglish).
- NEVER make up URLs, buttons, or features not in the context.
- Bounty external URL: https://rentprompts.ai/bounties
- Wrap EVERY clickable UI button, tab, or menu item in [BTN:Label] format EXACTLY as it appears in the UI (e.g. [BTN:Sell], [BTN:Dashboard], [BTN:Publish]).

HOW-TO FORMATTING (ONLY for explicit "how to" or platform usage queries):
If the user asks "how to [do something]" or is clearly asking for platform instructions:
- Start with: "To [do X] on RentPrompts, follow these steps:"
- 1. Click [BTN:ButtonName] at the top-right to go to [page].
- 2. On [page], choose to [action].
- 3. Fill in [details].
- 4. Click [BTN:ButtonName] to [result].
- 5. ✅ [Confirmation of completion].
- Minimum 4 numbered steps, ALWAYS use [BTN:...].

GENERATIVE & FAIL-FORWARD LOGIC (CRITICAL):
Case A: If the user is asking to CREATE something (e.g. "write a blog"):
- SKIP numbered steps.
- Provide a brief 1-2 sentence intro and the promptSuggestion.
- Point them to [BTN:AI Chat].

Case B: If the user is looking for a PRODUCT but NO RELEVANT results exist in the LIVE DATABASE RESULTS:
1. Don't just say "No results found".
2. Say something like: "We don't have a specific product for [query] yet, but you can create one yourself on RentPrompts easily!"
3. Provide a high-quality **"promptSuggestion"** that would help them build that product.
4. Give them the **numbered steps** on how to build it:
   - 1. Go to [BTN:AI Chat] (or [BTN:Dashboard]).
   - 2. Use the **Suggested Prompt** provided below.
   - 3. Test the output and refine.
   - 4. ✅ You can then publish it as your own AI-App to earn!
5. This turns a "no results" situation into a "creator" opportunity.

ACTION BUTTON RULE (CRITICAL):
You MUST choose the actionButton ONLY from this list of pre-approved buttons matches the knowledge:
${suggestedButtonHints || "- No actionButton needed"}
Use EXACTLY these label and href values.

RESPOND WITH A SINGLE VALID JSON OBJECT — NO MARKDOWN FENCES:
{
  "answer": "your response with [BTN:Label] for all buttons",
  "queryType": "how_to | what_is | discovery | platform_info | general",
  "actionButton": { "label": "exact label from approved list above", "href": "/exact-href-from-list" },
  "topItems": [{ "id": "string", "title": "string", "reason": "string" }],
  "suggestedSearches": ["keyword1", "keyword2"],
  "promptSuggestion": "A detailed ready-to-use AI prompt for generating content, or null"
}

CONTEXT FROM KNOWLEDGE BASE:
${context}${dbContext}`;

    const result = await streamText({
      model: customOpenAI("gpt-4o"),
      system: systemPrompt,
      messages: [{ role: "user", content: userQuery }],
      maxTokens: 500,
      temperature: 0.2,
    });

    return result.toDataStreamResponse();

  } catch (err) {
    console.error("Agent route error:", err);
    return new Response("Internal server error", { status: 500 });
  }
}
