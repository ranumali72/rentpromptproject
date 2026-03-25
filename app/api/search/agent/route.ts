import { streamText, toDataStreamResponse } from "ai";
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
  const GREETINGS = ["hi", "hello", "hey", "hola", "namaste", "gm", "gn", "good morning", "good evening"];
  const THANKS = ["thanks", "thank you", "dhanyawad", "shukriya", "obrigado", "nice", "cool", "wow"];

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

    // ── STEP 1: Zero-cost pre-filter ──────────
    const preFilterResponse = getPreFilterResponse(userQuery);
    if (preFilterResponse) {
      const encoder = new TextEncoder();
      const stream = new ReadableStream({
        start(controller) {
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
  "queryType": "how-to" | "general" | "generative" | "irrelevant",
  "promptSuggestion": "Only for generative queries"
}

CONTENT SAFETY RULES (STRICT):
- If the query is about NS FW / Adult content, Gambling, Illegal activities, or Hate speech:
  1. DO NOT generate promptSuggestion.
  2. Answer: "I'm sorry, but I cannot assist with that request as it violates our content safety or community policies."
  3. Set queryType to "irrelevant", actionButton: null.
- For ALL other queries (including general or vague ones): ALWAYS try to provide a helpful answer, search the platform, or guide the user to relevant sections (Marketplace, Generate, Blogs, etc.).

Formatting & Behavior:
- DEVICE: ${deviceType}
- LOGGED IN: ${isLoggedIn ? "Yes" : "No"}
- Language: Match user's input (Hindi/English/Hinglish).
- Format text buttons INSIDE the answer as [BTN:Label].
- For the "actionButton" field: Use it for the MOST IMPORTANT next step (e.g. "Create Logo" → "/generate/ai-chat").
- For "how to" queries: Follow the exact step-by-step formatting and sign-off described in the KNOWLEDGE BASE below.
- DO NOT use square brackets like "[Done]" or "[Step 1]" in the text. ONLY use brackets for [BTN:Label] tokens.
- If generative query (write/create/design), provide a high-quality "promptSuggestion".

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
