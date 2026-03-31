"use client";
import { globalSearch, SearchResult } from "@/app/utils/search";
import {
  detectIntent,
  suggestCorrection,
  SEARCH_GUIDE_SECTIONS,
  AGENTIC_TRIGGERS,
} from "@/app/utils/searchIntent";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { toast } from "sonner";
import { Copy, Check, ChevronRight, Mic, Volume2, Search } from "lucide-react";
import { useChat } from "@ai-sdk/react";
import { z } from "zod";
import { useUser } from "@/provider/User";
const PHRASES = [
  "How to earn joules?",
  "Find the best AI models...",
  "Show me my profile...",
  "How to sell prompts?",
  "Where can I see my purchases?",
  "Find trending AI-apps...",
  "How to recharge my wallet?",
  "Identify trending blogs...",
  "Tell me about Bounties...",
  "How to create a blog?",
  "Where are my joules?",
  "Compare LLM models in Text Arena",
  "Generate text in AI Chat",
  "Create a professional blog",
  "Generate images in Image Arena",
  "Explore marketplace for prompts",
  "How to mint and sell prompts?",
  "What are the top AI apps?",
  "How to use multi-gen chatbot?",
];

// ─── OVERVIEW CARD COMPONENT (DYNAMIC) ─────────────────────────────────────────
function ConceptOverviewCard({ item }: { item: SearchResult }) {
  if (!item || item._collection !== 'search-concepts') return null;
  const icon = item.icon || '✨';

  return (
    <div className="m-2 p-5 bg-white/5 rounded-[20px] border border-white/5 relative overflow-hidden backdrop-blur-md">
      <div className="absolute -top-3 -right-4 text-[90px] opacity-5 pointer-events-none">{icon}</div>
      <div className="flex items-center gap-2 mb-2">
        <span className="text-xl">{icon}</span>
        <div className="text-gray-300 font-bold text-sm tracking-widest uppercase">OVERVIEW</div>
      </div>
      <h3 className="text-white text-lg font-bold mb-1.5">{item.title}</h3>
      <p className={`text-gray-400 text-sm leading-relaxed ${item.actionLink ? 'mb-3' : 'mb-0'}`}>{item.description}</p>

      {item.actionLink && item.actionLink.href && (
        <Link href={item.actionLink.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center bg-white text-black py-2 px-4 rounded-full text-xs font-semibold hover:bg-gray-200 transition-colors">
          {item.actionLink.label} &rarr;
        </Link>
      )}
    </div>
  );
}

// ─── DEBOUNCE ─────────────────────────────────────────────────────────────────
function debounce<T extends (...args: any[]) => any>(fn: T, delay: number) {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => fn(...args), delay);
  };
}

// ─── BADGE COLOR MAP ──────────────────────────────────────────────────────────
const BADGE_COLORS: Record<string, { bg: string; text: string }> = {
  Blog: { bg: '#5627ff', text: '#fff' },
  'AI-App': { bg: '#5627ff', text: '#fff' },
  Product: { bg: '#5627ff', text: '#fff' },
  Model: { bg: '#5627ff', text: '#fff' },
  User: { bg: '#5627ff', text: '#fff' },
  Page: { bg: '#5627ff', text: '#fff' },
  Bounty: { bg: '#5627ff', text: '#fff' },
  Course: { bg: '#5627ff', text: '#fff' },
};

function getBadgeStyle(uiDisplayType?: string): { bg: string; text: string } {
  const fallback = { bg: 'rgba(99,102,241,0.15)', text: '#818cf8' };
  if (!uiDisplayType) return fallback;
  const key = Object.keys(BADGE_COLORS).find(k =>
    uiDisplayType.toLowerCase().includes(k.toLowerCase())
  );
  return key ? BADGE_COLORS[key] : fallback;
}

// ─── SVG ICONS ────────────────────────────────────────────────────────────────
function JouleLogo() {
  return (
    <Image
      src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
      alt="Joules"
      width={12}
      height={12}
      style={{ marginRight: '4px', objectFit: 'contain' }}
    />
  );
}

function SuggestedPhraseCard({ phrase, onClick }: { phrase: string; onClick: (p: string) => void }) {
  return (
    <button
      type="button"
      onClick={() => onClick(phrase)}
      className="flex items-center gap-3 mx-2 mb-1 px-4 py-3 bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 rounded-[16px] transition-colors text-left text-white group w-[calc(100%-16px)]"
    >
      <Search className="w-4 h-4 text-gray-400 group-hover:text-blue-400 transition-colors" />
      <span className="text-[14px] text-gray-300 group-hover:text-white transition-colors">{phrase}</span>
    </button>
  );
}

// ─── METADATA SUBTITLE (Joules · sales / Joules/run · uses) ─────────────────────
function getMetaSubtitle(item: SearchResult): React.ReactNode | null {
  // Products
  if (item._collection === 'products') {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <div style={{ display: 'flex', alignItems: 'center', color: '#fbbf24', fontWeight: 600 }}>
          {item.price === 0 ? 'Free' : <><JouleLogo />{item.price}</>}
        </div>
        {(typeof item.salesCount === 'number' && item.salesCount > 0) && (
          <>
            <span style={{ color: '#475569' }}>·</span>
            <span>{item.salesCount} sales</span>
          </>
        )}
      </div>
    );
  }
  // Rapps
  if (item._collection === 'rapps') {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        {(typeof item.coinsPerRun === 'number') && (
          <div style={{ display: 'flex', alignItems: 'center', color: '#fbbf24', fontWeight: 600 }}>
            <JouleLogo />{item.coinsPerRun} <span style={{ color: '#64748b', fontSize: '10px', marginLeft: '2px' }}>/run</span>
          </div>
        )}
        {(typeof item.usesCount === 'number' && item.usesCount > 0) && (
          <>
            {(typeof item.coinsPerRun === 'number') && <span style={{ color: '#475569' }}>·</span>}
            <span>{item.usesCount >= 1000 ? `${(item.usesCount / 1000).toFixed(1)}k uses` : `${item.usesCount} uses`}</span>
          </>
        )}
      </div>
    );
  }
  return null;
}

// ─── POPULAR SEARCH CHIPS ────────────────────────────────────────────────────
const POPULAR_CHIPS = ['blog', 'automation', 'rapps', 'bounty', 'courses', 'prompts'];

// ─── TRENDING HOOK ────────────────────────────────────────────────────────────
// Fetches top items across different collections to show a diverse "Popular" mix
async function fetchTrending(): Promise<SearchResult[]> {
  try {
    // Fetch top 1 item from each main category to create a curated mix
    const queries = ['ai apps', 'blogs', 'courses', 'products'];
    const promises = queries.map(q => fetch(`/api/search?q=${encodeURIComponent(q)}&limit=1`).then(r => r.json()));

    const resultsData = await Promise.all(promises);

    // Extract the first result from each query's response
    const mixedResults: SearchResult[] = [];
    resultsData.forEach(data => {
      if (data && data.results && data.results.length > 0) {
        mixedResults.push(data.results[0]);
      }
    });

    return mixedResults;
  } catch {
    return [];
  }
}



// ─── HOW-TO CARD (DYNAMIC) ───────────────────────────────────────────────────
function HowToCard({ item }: { item: SearchResult }) {
  if (!item || item._collection !== 'how-to-guides') return null;
  const steps = item.steps || [];

  return (
    <div className="m-2 p-[18px] bg-white/5 rounded-[20px] border border-white/5 backdrop-blur-md">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-base">💡</span>
        <div className="text-gray-300 font-bold text-xs uppercase tracking-widest">How-To Guide</div>
      </div>
      <div className="text-white font-bold text-[15px] mb-3">{item.title}</div>
      <div className="flex flex-col gap-2 mb-4">
        {steps.map((stepObj, i) => (
          <div key={i} className="flex gap-3 items-start">
            <div className="w-5 h-5 rounded bg-white/10 border border-white/10 flex items-center justify-center text-[11px] text-gray-300 font-bold flex-shrink-0 mt-0.5">{i + 1}</div>
            <div className="text-gray-400 text-[13px] leading-relaxed">{stepObj.stepText}</div>
          </div>
        ))}
      </div>

      {item.actionLinks && item.actionLinks.length > 0 && (
        <div className="flex gap-2 flex-wrap">
          {item.actionLinks.map((link, idx) => (
            <Link key={idx} href={link.href} target="_blank" rel="noopener noreferrer"
              className="px-4 py-1.5 bg-white text-black rounded-full text-xs font-semibold hover:bg-gray-200 transition-colors">
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── AGENTIC ANSWER CARD ─────────────────────────────────────────────────────
function AgentCard({ query, results, onChipClick, onLoadingChange, onResultsFound, navMap = [] }: { query: string; results: SearchResult[]; onChipClick: (q: string) => void; onLoadingChange?: (loading: boolean) => void; onResultsFound?: (found: boolean) => void; navMap?: any[] }) {
  const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
  const user = useUser();

  const { messages, isLoading, append, setMessages } = useChat({
    api: '/api/search/agent',
    body: { results, deviceType: 'desktop', isLoggedIn: !!user },
  });

  // Track previous query so we only re-run when query truly changes
  const prevQueryRef = React.useRef('');
  const debounceTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);

  const getDeviceType = (): 'mobile' | 'tablet' | 'desktop' => {
    if (typeof window === 'undefined') return 'desktop';
    const ua = navigator.userAgent.toLowerCase();
    const isMobileUA = /android|iphone|ipod|windows phone|blackberry|mobile/i.test(ua);
    const w = window.innerWidth;
    if (isMobileUA || w < 768) return 'mobile';
    if (/ipad|tablet/i.test(ua) || (w >= 768 && w < 1024)) return 'tablet';
    return 'desktop';
  };

  useEffect(() => {
    if (onLoadingChange) onLoadingChange(isLoading);
  }, [isLoading, onLoadingChange]);

  useEffect(() => {
    if (!query || query === prevQueryRef.current) return;

    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    debounceTimeoutRef.current = setTimeout(() => {
      prevQueryRef.current = query;
      // Clear old messages and send a new one
      setMessages([]);
      append(
        { role: 'user', content: query },
        { body: { query, results, deviceType: getDeviceType(), isLoggedIn: !!user } }
      );
    }, 2000);

    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
    };
  }, [query]);

  // Parse structured JSON from the last assistant message
  const lastAssistantMessage = [...messages].reverse().find(m => m.role === 'assistant');
  let parsed: { answer?: string; queryType?: string; actionButton?: { label: string; href: string }; topItems?: { id: string; title: string; reason: string; url?: string; image?: string; uiDisplayType?: string; price?: number; coinsPerRun?: number }[]; suggestedSearches?: string[]; promptSuggestion?: string | null; } = {};

  // Extract tool results from the message history to enrich topItems
  const toolResults = messages.flatMap(m =>
    m.toolInvocations?.flatMap(inv =>
      inv.state === 'result' && inv.result?.items ? inv.result.items : []
    ) || []
  );

  if (lastAssistantMessage?.content) {
    const content = lastAssistantMessage.content;
    try {
      // Extract the JSON block — handle cases where the model wraps it in markdown fences
      const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/) || content.match(/(\{[\s\S]*\})/);
      const raw = jsonMatch ? jsonMatch[1] : content;
      parsed = JSON.parse(raw.trim());

      // Enrich topItems with full ResultItem data from toolResults or fast-search results
      if (parsed.topItems) {
        parsed.topItems = parsed.topItems.map(item => {
          const matchedResult = toolResults.find((r: any) => r.id === item.id) || results.find(r => r.id === item.id);
          return {
            ...matchedResult, // Spread full data (image, tags, price)
            ...item,          // Spread original item to keep AI reason
            description: item.reason || matchedResult?.description, // Replace description with AI's reason context
            url: matchedResult?.url || item.url || '#',
          };
        });
      }

      // If we have a structured answer that isn't just "general", or if we found items,
      // tell the parent we found valid content so it can hide "No Results" card.
      if (onResultsFound) {
        const hasValidAnswer = parsed.answer && parsed.queryType !== 'general';
        const hasItems = parsed.topItems && parsed.topItems.length > 0;
        if (hasValidAnswer || hasItems) {
          onResultsFound(true);
        }
      }
    } catch {
      // Not yet a complete JSON — model is still streaming; show raw text
    }
  }

  let answer = typeof parsed.answer === 'string' ? parsed.answer : '';
  if (!answer && lastAssistantMessage) {
    const text = lastAssistantMessage.content;
    const partialMatch = text.match(/"answer"\s*:\s*"((?:[^"\\]|\\.)*)/);
    if (partialMatch) {
      answer = partialMatch[1].replace(/\\n/g, '\n').replace(/\\"/g, '"');
    } else if (!text.includes('{') && !text.includes('```')) {
      // If it doesn't look like JSON at all, fall back to raw text
      answer = text;
    }
  }

  let actionButton = parsed.actionButton;
  if (!actionButton && lastAssistantMessage) {
    const text = lastAssistantMessage.content;
    const btnMatch = text.match(/"actionButton"\s*:\s*{\s*"label"\s*:\s*"((?:[^"\\]|\\.)*)",\s*"href"\s*:\s*"((?:[^"\\]|\\.)*)"/);
    if (btnMatch) {
      actionButton = { label: btnMatch[1], href: btnMatch[2] };
    }
  }
  const items = parsed.topItems || [];
  const suggestions = parsed.suggestedSearches || [];

  return (
    <div className="bg-white/[0.03] backdrop-blur-md rounded-[20px] p-5 mb-2 border border-white/10 shadow-[0_4px_20px_rgba(0,0,0,0.3)] transition-all duration-300 ease-out overflow-hidden">
      <div className="flex items-center gap-2 mb-3">
        <div className="bg-gradient-to-r from-blue-500 to-violet-500 bg-clip-text text-transparent font-bold text-sm tracking-wide flex items-center gap-1.5">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500"><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" /><path d="M20 3v4" /><path d="M22 5h-4" /><path d="M4 17v2" /><path d="M5 18H3" /></svg>
          RENTPROMPTS AI
        </div>
        {isLoading && (
          <span className="ml-2 text-blue-400 text-xs animate-pulse opacity-70">Thinking...</span>
        )}
      </div>

      <div className="text-[15px] text-gray-300 leading-relaxed font-normal min-h-[44px] mb-4" style={{ willChange: isLoading ? 'contents' : 'auto' }}>
        {answer
          ? answer
            .replace(/\[ITEM:[^\]]*$/g, '')
            .replace(/\[BTN:[^\]]*$/g, '')
            .replace(/(\d+\.\s)/g, '\n$1').split('\n')
            .map(line => line.trim())
            .filter(line => line !== '')
            .map((line: string, lineIdx: number) => {
              const parts = line.split(/(\*\*.*?\*\*|\[BTN:.*?\]|\[ITEM:.*?\])/g);
              return (
                <div key={lineIdx} className={lineIdx > 0 ? "mt-2" : ""}>
                  {parts.map((part, i) => {
                    if (part.startsWith('**') && part.endsWith('**')) {
                      return <strong key={i} className="text-white font-semibold">{part.slice(2, -2)}</strong>;
                    }
                    if (part.startsWith('[BTN:') && part.endsWith(']')) {
                      const label = part.slice(5, -1);
                      const match = navMap.find((n: any) => n.label.toLowerCase() === label.toLowerCase());
                      const href = match?.href;

                      return (
                        <Link
                          key={i}
                          href={href || '#'}
                          target={href ? "_blank" : undefined}
                          rel={href ? "noopener noreferrer" : undefined}
                          className="inline-flex items-center text-[#818cf8] font-bold hover:text-indigo-300 transition-all border-b border-indigo-500/20 hover:border-indigo-500 mx-1 group"
                        >
                          {label}
                          {href && <ChevronRight size={14} className="ml-0.5 transition-transform group-hover:translate-x-0.5" />}
                        </Link>
                      );
                    }
                    if (part.startsWith('[ITEM:') && part.endsWith(']')) {
                      const id = part.slice(6, -1);
                      const matchedItem = toolResults.find((r: any) => r.id === id) || results.find(r => r.id === id);
                      if (!matchedItem) return null;

                      return (
                        <div key={i} className="my-3 px-1">
                          <ResultItem item={matchedItem as SearchResult} onClickItem={() => {}} />
                        </div>
                      );
                    }
                    return <span key={i}>{part}</span>;
                  })}
                </div>
              );
            })
          : <span className="text-gray-500">Processing platform knowledge...</span>}
        {isLoading && <span className="inline-block w-[2px] h-4 bg-blue-400 ml-0.5 rounded-full" style={{ animation: 'cursorBlink 1s ease-in-out infinite' }}></span>}
      </div>

      {/* Suggested Prompt Card */}
      {!isLoading && parsed.promptSuggestion && (
        <div className="mt-4 p-4 bg-white/5 border border-white/10 rounded-xl group relative">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest text-[#666]">Suggested Prompt</span>
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (typeof window !== 'undefined') {
                    navigator.clipboard.writeText(parsed.promptSuggestion || "");
                    toast.success("Prompt copied to clipboard!");
                }
              }}
              className="p-1 px-2 flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white rounded-md text-[10px] font-bold transition-all relative z-10"
            >
              <Copy size={12} />
              Copy
            </button>
          </div>
          <div className="text-[13px] text-blue-100/90 italic font-medium leading-relaxed bg-black/20 p-3 rounded-lg border border-blue-500/10">
            &quot;{parsed.promptSuggestion}&quot;
          </div>
          <div className="mt-3 py-2 px-3 bg-blue-500/10 rounded-lg border border-blue-500/20 flex flex-col gap-1">
            <span className="text-[9px] font-bold text-blue-400 uppercase tracking-tighter">Where to use?</span>
            <p className="text-[11px] text-gray-300 leading-snug">
              Go to <Link href={`/generate/ai-chat?prompt=${encodeURIComponent(parsed.promptSuggestion || '')}&type=text`} target="_blank" rel="noopener noreferrer" className="text-white font-bold underline decoration-blue-500/50 hover:decoration-blue-500 transition-all">AI Chat</Link> — prompt will be auto-filled instantly.
            </p>
          </div>
        </div>
      )}

      {/* Direct Action Button — shown after steps complete */}
      {!isLoading && actionButton?.href && actionButton?.label && (
        <div className="mt-4">
          <Link
            href={actionButton.href}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center !bg-white !text-black py-2.5 px-5 rounded-full text-sm font-semibold w-full hover:!bg-gray-200 transition-colors"
          >
            {actionButton.label}
          </Link>
        </div>
      )}



    </div>
  );
}

// ─── TYPO CORRECTION CARD ────────────────────────────────────────────────────
function TypoCard({ original, correction, onAccept }: { original: string; correction: string; onAccept: (c: string) => void }) {
  return (
    <div className="mx-2 mt-2 px-4 py-3 bg-white/5 border border-white/5 rounded-[16px] backdrop-blur-md">
      <div className="text-[12px] text-gray-400 mb-2">
        No exact match for <strong className="text-white">"{original}"</strong>. Showing results for:
      </div>
      <div className="flex gap-2 flex-wrap">
        <button onClick={() => onAccept(correction)}
          className="bg-blue-500 text-white text-[12px] font-bold px-4 py-1.5 rounded-full hover:bg-blue-400 transition-colors">
          ✓ {correction}
        </button>
      </div>
    </div>
  );
}

// ─── NO RESULTS CARD ─────────────────────────────────────────────────────────
function NoResultsCard({ query, trending, onChipClick }: { query: string; trending: SearchResult[]; onChipClick: (q: string) => void }) {
  return (
    <div className="p-0">
      {trending.length > 0 && (
        <div className="mt-4">
          <SectionLabel label="Popular Items" />
          {trending.map(item => (
            <ResultItem key={item.id} item={item} onClickItem={() => { }} />
          ))}
        </div>
      )}
      <div className="flex gap-2 flex-wrap justify-center mt-6 mb-2 sugg-grid">
        {POPULAR_CHIPS.map(chip => (
          <button key={chip} onClick={() => onChipClick(chip)}
            className="px-4 py-1.5 bg-white/5 border border-white/5 rounded-full text-gray-300 text-xs font-medium cursor-pointer hover:bg-white/10 hover:text-white transition-colors sugg-pill">
            {chip}
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── SEARCH GUIDE (for "help") ────────────────────────────────────────────────
function SearchGuideCard() {
  const user = useUser();
  const router = useRouter();

  const handleLinkClick = (e: React.MouseEvent, sec: any) => {
    if (sec.requiresLogin && !user) {
      e.preventDefault();
      router.push(`/sign-in?from=${encodeURIComponent(sec.href)}`);
    }
  };

  return (
    <div className="m-2 p-[18px] bg-white/5 rounded-[20px] border border-white/5 backdrop-blur-md">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-base text-gray-400">💡</span>
        <div className="text-gray-300 font-bold text-[13px] tracking-wide">Search Tips</div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        {SEARCH_GUIDE_SECTIONS.map((sec, i) => (
          <Link key={sec.href} href={sec.href}
            onClick={(e) => handleLinkClick(e, sec)}
            target="_blank" rel="noopener noreferrer"
            className="flex items-center md:items-start gap-3 p-3 bg-white/[0.03] md:bg-black/20 hover:bg-white/[0.08] md:hover:bg-black/40 border border-white/5 rounded-xl text-decoration-none transition-all group">
            <span className="text-[18px] md:text-[16px] flex-shrink-0 opacity-90 md:opacity-80 group-hover:scale-110 md:group-hover:scale-100 transition-transform">{sec.emoji}</span>
            <div className="flex-1 min-w-0">
              <div className="text-[11px] font-bold text-gray-300 mb-0.5 md:mb-1 tracking-wider uppercase">{sec.label}</div>
              <div className="text-[11px] md:text-[12px] text-gray-500 leading-snug md:leading-relaxed truncate md:whitespace-normal">
                Search: <span className="text-gray-400 md:text-gray-300 font-medium">{sec.keywords}</span>
              </div>
            </div>
            <ChevronRight className="w-3 h-3 text-gray-700 md:hidden group-hover:text-gray-500 transition-colors" />
          </Link>
        ))}
      </div>
    </div>
  );
}

// ─── SECTION LABEL ────────────────────────────────────────────────────────────
function SectionLabel({ label }: { label: string }) {
  return (
    <div className="px-4 py-3 text-[13px] font-semibold text-gray-500">
      {label}
    </div>
  );
}

// ─── RESULT ITEM ─────────────────────────────────────────────────────────────
function ResultItem({ item, onClickItem }: { item: SearchResult; onClickItem: (item: SearchResult) => void }) {
  const badgeStyle = getBadgeStyle(item.uiDisplayType);
  const meta = getMetaSubtitle(item);
  const subtitle = meta || (item.description ? item.description.slice(0, 80) : null);

  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex px-4 py-3 rounded-[16px] hover:bg-white/5 cursor-pointer items-center transition-colors mb-1 result-row"
      onClick={() => onClickItem(item)}
    >
      {item.image ? (
        <Image src={item.image} alt={item.title || ''} width={40} height={40}
          className="w-10 h-10 rounded-xl object-cover mr-4 opacity-80 flex-shrink-0"
          onError={e => { (e.currentTarget as HTMLElement).style.display = 'none'; }}
          loading="lazy"
        />
      ) : (
        <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-lg mr-4 opacity-80 flex-shrink-0">
          {item._collection === 'blogs' ? '📝' : item._collection === 'rapps' ? '🤖' : item._collection === 'products' ? '📄' : item._collection === 'users' ? '👤' : '⚡'}
        </div>
      )}
      <div className="flex-1 min-w-0 pr-4">
        <span className="text-white font-medium text-[15px] block truncate result-title">{item.title}</span>
        {subtitle && (
          <span className="text-gray-500 text-[13px] block truncate result-sub">{subtitle}</span>
        )}
      </div>
      <div className="flex items-center gap-3 flex-shrink-0">
        {item.uiDisplayType && (
          <span className="result-badge" style={{ padding: '2px 8px', borderRadius: '4px', fontSize: '10px', fontWeight: 700, background: badgeStyle.bg, color: badgeStyle.text, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {item.uiDisplayType}
          </span>
        )}
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-600 result-arrow">
          <path d="m9 18 6-6-6-6" />
        </svg>
      </div>
    </a>
  );
}

// ─── USER PROFILE CARD ───────────────────────────────────────────────────────
function UserProfileCard({ item }: { item: SearchResult }) {
  return (
    <Link href={item.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 mx-2 mb-1 px-4 py-3 bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 rounded-[16px] transition-colors decoration-transparent text-white group">
      {item.image ? (
        <Image src={item.image} alt={item.title} width={40} height={40} className="rounded-full flex-shrink-0" />
      ) : (
        <div className="w-10 h-10 rounded-full bg-[#5627ff]/10 flex items-center justify-center text-lg flex-shrink-0 text-[#5627ff] font-bold border border-[#5627ff]/20">
          {item.title.slice(0, 1).toUpperCase()}
        </div>
      )}
      <div className="flex-1 min-w-0 pr-4">
        <div className="font-medium text-[15px] block truncate group-hover:text-[#5627ff] transition-colors">@{item.title}</div>
        {item.description && <div className="text-gray-500 text-[13px] block truncate mt-0.5">{item.description}</div>}
      </div>
      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#5627ff] text-[#ffffff] uppercase tracking-wider flex-shrink-0">User</span>
    </Link>
  );
}

// ─── PLACEHOLDER TEXTS ────────────────────────────────────────────────────────
const PLACEHOLDER_TEXTS = [
  'Search ai-apps, blogs, products...',
  'Find how-to guides...',
  'Discover creators...',
  'Ask me anything about RentPrompts...',
];

const Autocomplete = ({ onClose }: { onClose?: () => void }) => {
  const user = useUser();
  const router = useRouter();

  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(true);
  const [trending, setTrending] = useState<SearchResult[]>([]);
  const [placeholder, setPlaceholder] = useState(PLACEHOLDER_TEXTS[0]);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const [ghostSuggestion, setGhostSuggestion] = useState("");
  const [navMap, setNavMap] = useState<any[]>(() => SEARCH_GUIDE_SECTIONS.map(s => ({
    keywords: s.keywords.replace(/"/g, '').split(',').map(k => k.trim().toLowerCase()),
    href: s.href,
    url: s.href,
    label: s.label,
    emoji: s.emoji,
    description: `Quick link to ${s.label}`,
    requiresLogin: s.requiresLogin
  })));
  const [isAgentLoading, setIsAgentLoading] = useState(false);
  const [agentFoundResults, setAgentFoundResults] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Pagination State
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const observerTarget = useRef<HTMLDivElement>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const loggedQueryRef = useRef<string | null>(null);
  const lastSearchedQueryRef = useRef<string | null>(null);
  const searchAbortRef = useRef<AbortController | null>(null);
  const searchTimerRef = useRef<NodeJS.Timeout | null>(null);
  const agentTimerRef = useRef<NodeJS.Timeout | null>(null);

  const randomizedPhrases = React.useMemo(() => {
    return [...PHRASES].sort(() => Math.random() - 0.5).slice(0, 7);
  }, []);

  const randomizedQuickLinks = React.useMemo(() => {
    if (!navMap || navMap.length === 0) return [];
    return [...navMap].sort(() => Math.random() - 0.5).slice(0, 8);
  }, [navMap]);

  const loadNavMap = useCallback(async () => {
    try {
      const r = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/globals/agent-knowledge?t=${Date.now()}`, {
        cache: 'no-store'
      });
      if (!r.ok) throw new Error(`Fetch failed: ${r.status}`);
      const data = await r.json();
      if (data && data.pageDirectory) {
        const mapped = data.pageDirectory.map((p: any) => ({
          keywords: (p.keywords || '').split(',')
            .map((k: string) => k.trim().toLowerCase())
            .filter((k: string) => k.length > 0),
          href: p.path,
          url: p.path === '/bounty' ? 'https://rentprompts.ai/bounties' : p.path,
          label: p.label || 'Link',
          emoji: p.emoji || '🔗',
          description: p.description,
          requiresLogin: !!p.requiresLogin
        }));
        setNavMap(mapped);
        return mapped;
      }
    } catch (err) {
      console.error('Failed to fetch dynamic navigation, using fallback.', err);
    }
    return [];
  }, []);

  const handleNavClick = (e: React.MouseEvent, item: any) => {
    const href = item.url || item.href || item.slug;
    if (item.requiresLogin && !user) {
      e.preventDefault();
      router.push(`/sign-in?from=${encodeURIComponent(href)}`);
    }
  };

  // Load trending items and dynamic navigation once on mount
  useEffect(() => {
    fetchTrending().then(setTrending);
    loadNavMap();
  }, [loadNavMap]);

  // --- ANALYTICS HELPERS (unchanged from original) ---
  const isGibberish = (text: string) => {
    const lower = text.toLowerCase();
    if (/(.)\\1{3,}/.test(lower)) return true;
    const alphabet = "abcdefghijklmnopqrstuvwxyz";
    if (lower.length > 4 && (alphabet.includes(lower) || alphabet.split('').reverse().join('').includes(lower))) return true;
    if (lower.length > 4 && !/[aeiouy]/.test(lower)) return true;
    const mashing = ['qwerty', 'asdfg', 'zxcvb'];
    if (mashing.some(m => lower.includes(m))) return true;
    return false;
  };

  const debouncedZeroResults = useCallback(
    debounce(async (q: string) => {
      if (q.trim().length > 5 && !isGibberish(q)) {
        if (loggedQueryRef.current !== q) {
          console.log("Analytics: Zero Results Logged for:", q);
          globalSearch(q, true).catch(e => console.error("Analytics log failed", e));
          loggedQueryRef.current = q;
        }
      }
    }, 2000), []
  );

  // --- REF-BASED DEBOUNCED SEARCH (prevents double API calls) ---
  // The actual search logic is defined inline and called via a stable ref,
  // so React never sees a new function reference and never re-fires the effect.
  const performSearch = useCallback(async (q: string) => {
    const normalizedQ = q.trim();
    if (!normalizedQ || normalizedQ.length < 2) {
      setResults([]);
      setHasNextPage(false);
      setPage(1);
      setIsLoading(false);
      setIsDropdownOpen(false);
      lastSearchedQueryRef.current = null;
      return;
    }

    // Skip if query hasn't changed and we already have results
    if (normalizedQ === lastSearchedQueryRef.current) {
      setIsLoading(false);
      return;
    }

    // Cancel any in-flight search request
    if (searchAbortRef.current) {
      searchAbortRef.current.abort();
    }
    searchAbortRef.current = new AbortController();

    setIsLoading(true);
    setIsDropdownOpen(true);
    setPage(1); // Reset page on new query

    try {
      // 1. Check for Navigation Items (dynamic navMap) first
      // If navMap is empty, try to load it now (e.g. if the initial fetch failed)
      let currentNavMap = navMap;
      if (currentNavMap.length === 0) {
        currentNavMap = await loadNavMap();
      }

      // Normalize whitespace in query
      const vLower = q.toLowerCase().replace(/\s+/g, ' ').trim();
      const navResults: SearchResult[] = [];
      
      for (const section of currentNavMap) {
        // Check if any keyword matches as a whole word in the query
        const keywordMatch = section.keywords.some((k: string) => {
          const escaped = k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const regex = new RegExp(`${escaped}`, 'i');
          return regex.test(vLower);
        });

        const labelEscaped = section.label.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const labelRegex = new RegExp(`${labelEscaped}`, 'i');
        const labelMatch = labelRegex.test(vLower);

        if (keywordMatch || labelMatch) {
          navResults.push({
            id: `nav-${section.href}`,
            title: section.label,
            slug: section.href,
            type: 'navigation',
            url: section.href === '/bounty' ? 'https://rentprompts.ai/bounties' : section.href,
            description: section.description || `Quick link to ${section.label} page.`,
            uiDisplayType: 'Navigation',
            icon: section.emoji,
            requiresLogin: section.requiresLogin,
            _score: 2000,
          });
        }
      }

      // Show navigation results immediately while global search loads
      if (navResults.length > 0) {
        setResults(navResults);
      }

      const { results: newResults, hasNextPage: next } = await globalSearch(q, false, 1, 15);
      
      // Check if this search was aborted (a newer search started)
      if (searchAbortRef.current?.signal.aborted) return;

      // Mark as searched
      lastSearchedQueryRef.current = q.trim();

      // Combine and filter duplicates
      const combinedResults = [...navResults, ...newResults];
      const uniqueResults = combinedResults.filter((v, i, a) => a.findIndex(t => t.url === v.url) === i);

      setResults(uniqueResults);
      setHasNextPage(next);
      if (uniqueResults.length === 0) debouncedZeroResults(q);
    } catch (err: any) {
      // Ignore abort errors
      if (err?.name === 'AbortError') return;
      toast.error(err.message || "Search failed");
      setResults([]);
      setHasNextPage(false);
    } finally {
      setIsLoading(false);
    }
  }, [navMap, loadNavMap, debouncedZeroResults]);

  // Stable debounced wrapper using refs — never changes identity
  const debouncedUI = useCallback((q: string) => {
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
    }
    searchTimerRef.current = setTimeout(() => {
      performSearch(q);
      setDebouncedQuery(q);
    }, 500); // Increased to 500ms for better cost efficiency
  }, [performSearch]);

  const loadMore = async () => {
    if (isLoadingMore || !hasNextPage || !query.trim()) return;
    setIsLoadingMore(true);
    const nextPage = page + 1;

    try {
      const { results: moreResults, hasNextPage: next } = await globalSearch(query, false, nextPage, 15);
      setResults(prev => {
        // Filter out any duplicates just in case
        const existingIds = new Set(prev.map(r => r.id));
        const uniqueNew = moreResults.filter(r => !existingIds.has(r.id));
        return [...prev, ...uniqueNew];
      });
      setHasNextPage(next);
      setPage(nextPage);
    } catch (err) {
      console.error("Failed to load more results", err);
    } finally {
      setIsLoadingMore(false);
    }
  };

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && hasNextPage && !isLoading && !isLoadingMore) {
          loadMore();
        }
      },
      { root: dropdownRef.current, rootMargin: '100px' }
    );

    if (observerTarget.current) {
      observer.observe(observerTarget.current);
    }

    return () => observer.disconnect();
  }, [hasNextPage, isLoading, isLoadingMore, query, page]);

  // Trigger search when query changes — cleanup cancels pending debounce timer
  useEffect(() => {
    if (query.trim().length > 0) {
      debouncedUI(query);
    } else if (query.trim().length === 0) {
      // Clear everything when query is empty
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
      if (searchAbortRef.current) searchAbortRef.current.abort();
      setResults([]);
      setIsLoading(false);
      setIsDropdownOpen(false);
      loggedQueryRef.current = null;
      lastSearchedQueryRef.current = null;
    }
    return () => {
      // Cleanup: cancel pending debounce on unmount or query change
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
      if (agentTimerRef.current) clearTimeout(agentTimerRef.current);
    };
  }, [query, debouncedUI]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;

    // Trigger BOTH immediate search and AI Agent on Enter pressing
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    if (agentTimerRef.current) clearTimeout(agentTimerRef.current);
    performSearch(trimmed);
    setDebouncedQuery(trimmed);

    if (!isGibberish(trimmed)) {
      if (loggedQueryRef.current !== trimmed) {
        globalSearch(trimmed, true).catch(e => console.error("Manual log failed", e));
        loggedQueryRef.current = trimmed;
      }
    }
    if (results.length > 0 && results[0]?.url) {
      window.location.href = results[0].url;
    } else if (!isLoading) {
      toast.error(`No results found for "${query}"`);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);

    if (val.trim().length >= 2) {
      // Find a suggestion from navMap or current results
      const match = navMap.find(n => n.label.toLowerCase().startsWith(val.toLowerCase()));
      if (match) {
        // Only suggest if the match is longer than the query
        setGhostSuggestion(val + match.label.slice(val.length));
      } else {
        const resultMatch = results.find(r => r.title.toLowerCase().startsWith(val.toLowerCase()));
        if (resultMatch) {
          setGhostSuggestion(val + resultMatch.title.slice(val.length));
        } else {
          setGhostSuggestion("");
        }
      }
    } else {
      setGhostSuggestion("");
    }
  };

  const handleClearQuery = () => {
    setQuery("");
    setDebouncedQuery("");
    setResults([]);
    setIsDropdownOpen(false);
    inputRef.current?.focus();
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    if (agentTimerRef.current) clearTimeout(agentTimerRef.current);
    loggedQueryRef.current = null;
    lastSearchedQueryRef.current = null;
  };

  const handleVoiceInput = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast.error("Voice input is not supported in this browser.");
      return;
    }

    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
        recognitionRef.current = null;
      }
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;

    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onstart = () => {
      setIsListening(true);
      toast.info("Listening... Speak now!");
    };

    recognition.onresult = (event: any) => {
      let finalTranscript = "";
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        }
      }
      if (finalTranscript) {
        setIsDropdownOpen(true);
        setQuery(prev => {
          const next = prev + (prev.trim().length > 0 ? " " : "") + finalTranscript;
          if (next.trim().length >= 2) debouncedUI(next);
          return next;
        });
      }
    };

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error:", event.error);
      setIsListening(false);
      if (event.error !== 'no-speech') {
        toast.error("Voice input failed. Please try again.");
      }
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  const handleChipClick = (chip: string) => {
    setQuery(chip);
  };

  const handleItemClick = (item: SearchResult) => {
    globalSearch(item.title, true).catch(e => console.error("Click log failed", e));
    loggedQueryRef.current = query;
    setIsDropdownOpen(false);
  };

  useEffect(() => { inputRef.current?.focus(); }, []);

  // ─── ANIMATED PLACEHOLDER CYCLING ─────────────────────────────────────────
  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      i = (i + 1) % PLACEHOLDER_TEXTS.length;
      setPlaceholder(PLACEHOLDER_TEXTS[i]);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  // Reset focused index when results change
  useEffect(() => { setFocusedIndex(-1); }, [results]);

  // ─── KEYBOARD NAVIGATION ────────────────────────────────────────────────────
  const navigableResults = results.filter(r => r._collection !== 'search-concepts' && r._collection !== 'how-to-guides');
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // 1. Handle Tab or ArrowRight for ghostSuggestion
    if ((e.key === 'Tab' || e.key === 'ArrowRight') && ghostSuggestion) {
      e.preventDefault();
      setQuery(ghostSuggestion);
      setGhostSuggestion("");
      return;
    }

    if (!isDropdownOpen) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setFocusedIndex(prev => Math.min(prev + 1, navigableResults.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setFocusedIndex(prev => Math.max(prev - 1, -1));
    } else if (e.key === 'Enter' && focusedIndex >= 0) {
      e.preventDefault();
      const target = navigableResults[focusedIndex];
      if (target?.url) window.location.href = target.url;
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (inputRef.current && !inputRef.current.contains(event.target as Node) &&
        dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') setIsDropdownOpen(false); };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    setAgentFoundResults(false);
  }, [query]);

  // ─── MOBILE RESPONSIVE HOOKS ────────────────────────────────────────────────
  useEffect(() => {
    if (isDropdownOpen) {
      const isMobile = typeof window !== 'undefined' && window.innerWidth <= 768;
      if (isMobile) {
        setTimeout(() => {
          inputRef.current?.focus();
        }, 100);
      }
    }
  }, [isDropdownOpen]);

  useEffect(() => {
    if (isDropdownOpen && typeof window !== 'undefined' && window.innerWidth <= 768) {
      document.body.style.overflow = 'hidden';
      document.body.style.position = 'fixed';
      document.body.style.width = '100%';
    } else {
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.width = '';
    }
    return () => {
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.width = '';
    };
  }, [isDropdownOpen]);

  // ─── INTENT LOGIC ──────────────────────────────────────────────────────────
  const trimmedQuery = query.trim().toLowerCase();
  const intent = trimmedQuery.length >= 2 ? detectIntent(trimmedQuery) : 'specific';

  // Typo correction (query >= 3 chars)
  // Show typo chip even if there are *some* weak results, prioritizing exact path finding
  const typoSuggestion = trimmedQuery.length >= 3
    ? suggestCorrection(trimmedQuery) : null;

  // Also try to detect if corrected word is a category (for "blogg" → show blog section card)
  const correctedIntent = typoSuggestion ? detectIntent(typoSuggestion) : null;

  const userResults = results.filter(r => r._collection === 'users' || r.type === 'users');
  const nonUserResults = results.filter(r => r._collection !== 'users' && r.type !== 'users');

  // ─── DROPDOWN RENDERER ─────────────────────────────────────────────────────
  const renderDropdown = () => {
    if (isLoading) {
      return (
        <div style={{ padding: '20px', textAlign: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center', color: '#64748b' }}>
            <div style={{ width: 14, height: 14, border: '2px solid rgba(99,102,241,0.3)', borderTopColor: '#6366f1', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
            <span style={{ fontSize: '13px' }}>Searching…</span>
          </div>
        </div>
      );
    }

    // "help" → Search guide immediately
    if (intent === 'help') return <SearchGuideCard />;

    // Agentic intent → results (if any) + agent answer card
    if (intent === 'agentic') {
      const navItems = results.filter(r => r.type === 'navigation');
      const regularResults = results.filter(r => r._collection !== 'search-concepts' && r._collection !== 'how-to-guides' && r.type !== 'navigation' && r._collection !== 'users' && r.type !== 'users');

      return (
        <>
          {navItems.length > 0 && (
            <div className="mb-4">
              <SectionLabel label="Navigation" />
              {navItems.map(item => (
                <Link key={item.id} href={item.url} onClick={(e) => handleNavClick(e, item)} target="_blank" rel="noopener noreferrer" 
                  className="flex items-center gap-3 mx-2 mb-1 px-4 py-3 bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 rounded-[16px] transition-colors decoration-transparent text-white group">
                  <div className="w-10 h-10 flex items-center justify-center bg-white/10 rounded-full text-xl">
                    {item.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-[15px] font-medium truncate group-hover:text-blue-400 transition-colors">{item.title}</h3>
                    <p className="text-xs text-gray-400 truncate">{item.description}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-500 group-hover:translate-x-1 transition-transform" />
                </Link>
              ))}
            </div>
          )}

          <div className={results.length > 0 ? "mb-4" : ""}>
            <AgentCard query={debouncedQuery} results={results} onChipClick={handleChipClick} onLoadingChange={setIsAgentLoading} onResultsFound={setAgentFoundResults} navMap={navMap} />
          </div>

          {regularResults.length > 0 && (
            <>
              <SectionLabel label="Relevant Results" />
              {regularResults.slice(0, 4).map(item => (
                <ResultItem key={`${item.type}-${item.id}`} item={item} onClickItem={handleItemClick} />
              ))}
            </>
          )}
          {results.length === 0 && !isLoading && !isAgentLoading && !agentFoundResults && (
            <NoResultsCard query={query} trending={trending} onChipClick={handleChipClick} />
          )}
        </>
      );
    }

    // User intent → user profile card at top
    if (intent === 'user' && userResults.length > 0) {
      return (
        <>
          <SectionLabel label="👤 User" />
          {userResults.slice(0, 2).map(item => (
            <UserProfileCard key={item.id} item={item} />
          ))}
          {nonUserResults.length > 0 && (
            <>
              <SectionLabel label="📦 Their Products" />
              {nonUserResults.slice(0, 3).map(item => (
                <ResultItem key={`${item.type}-${item.id}`} item={item} onClickItem={handleItemClick} />
              ))}
            </>
          )}
        </>
      );
    }

    // Has results AND/OR typo suggestion
    if (results.length > 0 || typoSuggestion) {
      // Find dynamic intent cards from Payload backend
      const navItems = results.filter(r => r.type === 'navigation');
      const concepts = results.filter(r => r._collection === 'search-concepts');
      const guides = results.filter(r => r._collection === 'how-to-guides');
      const regularResults = nonUserResults.filter(r => r._collection !== 'search-concepts' && r._collection !== 'how-to-guides' && r.type !== 'navigation');

      const isPlatformFeature = navItems.length > 0 || concepts.length > 0 || guides.length > 0;

      return (
        <>
          {typoSuggestion && (
            <TypoCard original={trimmedQuery} correction={typoSuggestion} onAccept={handleChipClick} />
          )}

          {navItems.length > 0 && (
            <div className="mb-4">
              <SectionLabel label="Navigation" />
              {navItems.map(item => (
                <Link key={item.id} href={item.url} onClick={(e) => handleNavClick(e, item)} target="_blank" rel="noopener noreferrer" 
                  className="flex items-center gap-3 mx-2 mb-1 px-4 py-3 bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 rounded-[16px] transition-colors decoration-transparent text-white group">
                  <div className="w-10 h-10 flex items-center justify-center bg-white/10 rounded-full text-xl">
                    {item.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-[15px] font-medium truncate group-hover:text-blue-400 transition-colors">{item.title}</h3>
                    <p className="text-xs text-gray-400 truncate">{item.description}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-500 group-hover:translate-x-1 transition-transform" />
                </Link>
              ))}
            </div>
          )}

              <div className="mb-4">
                <AgentCard query={debouncedQuery} results={results} onChipClick={handleChipClick} onLoadingChange={setIsAgentLoading} onResultsFound={setAgentFoundResults} navMap={navMap} />
              </div>

          {regularResults.length > 0 && (
            <>
              <SectionLabel label="Results" />
              {regularResults.map(item => (
                <ResultItem key={`${item.type}-${item.id}`} item={item} onClickItem={handleItemClick} />
              ))}
            </>
          )}

          {userResults.length > 0 && (
            <>
              <SectionLabel label="👤 User" />
              {userResults.map(item => <UserProfileCard key={item.id} item={item} />)}
            </>
          )}

          {/* Loader at the bottom */}
          {hasNextPage && (
            <div ref={observerTarget} style={{ padding: '12px', textAlign: 'center', color: '#64748b', fontSize: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
              <div style={{ width: 12, height: 12, border: '2px solid rgba(99,102,241,0.3)', borderTopColor: '#6366f1', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
              Loading more...
            </div>
          )}
        </>
      );
    }

    // No results at all (for non-agentic intent)
    if (trimmedQuery && !isLoading) {
      return (
        <>
          <AgentCard query={debouncedQuery} results={results} onChipClick={handleChipClick} onLoadingChange={setIsAgentLoading} onResultsFound={setAgentFoundResults} navMap={navMap} />
          {!isAgentLoading && !agentFoundResults && (
            <NoResultsCard query={debouncedQuery} trending={trending} onChipClick={handleChipClick} />
          )}
        </>
      );
    }

    // Initial state (empty or short query)
    if (trimmedQuery.length < 2) {
      return (
        <div className="min-h-[410px]">
          {randomizedQuickLinks.length > 0 && (
            <div className="mb-4">
              <SectionLabel label="Quick Links" />
              <div className="grid grid-cols-2 gap-2 px-2">
                {randomizedQuickLinks.map(item => (
                  <Link key={item.href} href={item.url || item.href} 
                    onClick={(e) => handleNavClick(e, item)}
                    target="_blank" rel="noopener noreferrer" 
                    className="flex items-center gap-3 p-3 bg-white/[0.03] hover:bg-white/[0.08] border border-white/5 rounded-xl transition-all group overflow-hidden">
                    <div className="w-8 h-8 flex items-center justify-center bg-white/5 rounded-lg text-lg flex-shrink-0">
                      {item.emoji}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-[13px] font-medium truncate group-hover:text-blue-400 transition-colors">{item.label}</h3>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
          <SectionLabel label="Recommended for you" />
          <div className="mt-1">
            {randomizedPhrases.map((phrase, i) => (
              <SuggestedPhraseCard key={i} phrase={phrase} onClick={handleChipClick} />
            ))}
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.6; } }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes tokenPulse {
          0% { box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.4); }
          70% { box-shadow: 0 0 0 6px rgba(59, 130, 246, 0); }
          100% { box-shadow: 0 0 0 0 rgba(59, 130, 246, 0); }
        }
        .animate-token-pulse {
          animation: tokenPulse 2s infinite;
        }
        @keyframes cursorBlink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }

        /* MOBILE CSS */
        @media (max-width: 768px) {
          .search-popup {
            position: fixed !important;
            top: 75px !important;
            left: 12px !important;
            right: 12px !important;
            width: auto !important;
            max-width: none !important;
            border-radius: 28px !important;
            border: 1px solid #3f3f46 !important;
            margin: 0 !important;
            z-index: 1000 !important;
            display: flex !important;
            flex-direction: column !important;
            overflow: hidden !important;
            background: #0d0d0f !important;
            box-shadow: 0 12px 60px rgba(0,0,0,0.8) !important;
          }
          .search-popup input,
          .search-typed {
            font-size: 16px !important;
          }
          .search-input-row {
            padding: 10px 16px !important;
            min-height: 52px !important;
          }
          .sugg-grid {
            flex-wrap: nowrap !important;
            overflow-x: auto !important;
            -webkit-overflow-scrolling: touch !important;
            scrollbar-width: none !important;
            padding-bottom: 4px !important;
            justify-content: flex-start !important;
          }
          .sugg-grid::-webkit-scrollbar { display: none !important; }
          .sugg-pill {
            flex-shrink: 0 !important;
            white-space: nowrap !important;
            min-height: 34px !important;
          }
          .search-results {
            max-height: 70vh !important;
            overflow-y: auto !important;
            -webkit-overflow-scrolling: touch !important;
            padding: 0 4px !important;
          }
          .result-row {
            padding: 10px 16px !important;
            min-height: 52px !important;
          }
          .search-footer { display: none !important; }
        @media (max-width: 1024px) {
          .search-close-mobile {
            display: flex !important;
            position: fixed !important;
            bottom: 24px !important;
            left: 50% !important;
            transform: translateX(-50%) !important;
            z-index: 1000 !important;
          }
        }
        .search-close-mobile { display: none; }
      `}</style>
      <form onSubmit={handleSubmit} className="relative w-full max-w-[763px] h-14 z-50">
        <div
          className="absolute top-0 left-0 right-0 bg-black text-white overflow-hidden lg:border transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] search-popup lg:rounded-[32px] rounded-b-[24px] lg:pt-2 pt-0 lg:pb-4 pb-4 lg:min-h-[460px] min-h-[450px] lg:border-white/10 border-transparent shadow-[0_0_50px_rgba(255,255,255,0.05)]"
        >
          <div className="relative flex items-center px-6 h-14 border-b border-white/5 mb-2 transition-colors duration-400 search-input-row">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-3 text-gray-400 search-icon-btn"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
            <div className="relative flex-1">
              {/* Ghost Suggestion Layer */}
              {ghostSuggestion && (
                <div className="absolute inset-0 pointer-events-none text-[17px] font-medium text-white/20 flex items-center search-typed">
                  {ghostSuggestion}
                </div>
              )}
              <input
                ref={inputRef}
                type="text"
                placeholder={placeholder}
                value={query}
                onChange={handleInputChange}
                onFocus={() => {
                  setIsDropdownOpen(true);
                  if (results.length === 0 && !isLoading && query.trim().length >= 2) debouncedUI(query);
                }}
                onKeyDown={handleKeyDown}
                className={`text-white bg-transparent w-full focus:outline-none text-[17px] font-medium placeholder-gray-500 transition-colors relative z-10 search-input ${query.trim() && !isLoading ? 'pr-24' : 'pr-12'}`}
                aria-autocomplete="list"
                aria-expanded={isDropdownOpen}
                aria-controls="search-results-dropdown"
              />
            </div>
            {query.trim() && !isLoading && (
              <button type="button" onClick={handleClearQuery}
                className="absolute inset-y-0 right-14 flex items-center focus:outline-none transition-colors z-20"
                aria-label="Clear search query">
                <div className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center text-gray-400 hover:text-white transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                </div>
              </button>
            )}
            <button
              type="button"
              onClick={handleVoiceInput}
              className={`absolute inset-y-0 right-4 flex items-center focus:outline-none transition-all z-20 ${isListening ? 'text-blue-500 scale-110' : 'text-gray-400 hover:text-white'}`}
              aria-label="Voice search"
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${isListening ? 'bg-blue-500/20 animate-pulse' : 'bg-white/10'}`}>
                {isListening ? <Volume2 size={18} /> : <Mic size={18} />}
              </div>
            </button>
          </div>

          <div
            id="search-results-dropdown"
            ref={dropdownRef}
            className="px-3 md:px-4 max-h-[75vh] min-h-[100px] overflow-y-auto no-scrollbar relative search-results"
          >
            {renderDropdown()}
            <div className="search-close-mobile lg:hidden">
              <button type="button" className="search-close-btn" onClick={() => {
                setIsDropdownOpen(false);
                onClose?.();
              }}>
                Close
              </button>
            </div>
          </div>
        </div>
      </form>
    </>
  );
};

export default Autocomplete;