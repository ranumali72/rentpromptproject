"use client";
import { globalSearch, SearchResult } from "@/app/utils/search";
import {
  detectIntent,
  suggestCorrection,
  SEARCH_GUIDE_SECTIONS,
  initializeSearchIntent,
} from "@/app/utils/searchIntent";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { toast } from "sonner";
import { Copy, ChevronRight, Mic, Volume2, Search, Pencil, ShoppingBag, Zap, DollarSign, Upload, BookOpen, Bot, Star, ShoppingCart, Sparkles, GraduationCap, Users, Trophy, Info, Home, BarChart3, FolderOpen, Gamepad2, User as UserIcon, CreditCard, Banknote, Wallet, Receipt } from "lucide-react";
import { useChat } from "@ai-sdk/react";
import { useUser } from "@/provider/User";
const PHRASES = [
  "How do developers earn from Bounties?",
  "Where should creators start selling?",
  "How do I learn with AI Academy?",
  "Which section is best for prompt packs?",
  "How can businesses use AI Apps?",
  "Where can I find automation apps?",
  "How do I publish an AI app?",
  "Where do I manage payouts and assets?",
  "What is the best beginner path here?",
  "How do creators grow with blogs?",
  "Where can I find project work?",
  "How do I compare models here?",
];

const PROFESSIONAL_PHRASE_KEYWORDS = [
  'rentprompts',
  'academy',
  'bounties',
  'bounty',
  'creator',
  'creators',
  'marketplace',
  'ai app',
  'ai apps',
  'workflow',
  'workflows',
  'payout',
  'earnings',
  'business',
  'automation',
  'project',
  'projects',
  'sell',
  'publish',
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
        <div className="text-gray-300 font-medium text-sm tracking-widest uppercase">OVERVIEW</div>
      </div>
      <h3 className="text-white text-lg font-medium mb-1.5">{item.title}</h3>
      <p className={`text-gray-400 text-sm leading-relaxed ${item.actionLink ? 'mb-3' : 'mb-0'}`}>{item.description}</p>

      {item.actionLink && item.actionLink.href && (
        <Link href={item.actionLink.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center bg-white text-black py-2 px-4 rounded-full text-xs font-medium hover:bg-gray-200 transition-colors">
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

function shuffleArray<T>(items: T[]) {
  const shuffled = [...items];

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]];
  }

  return shuffled;
}

function cleanFeatureLabel(label: string) {
  return label
    .replace(/\([^)]*\)/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildFeatureQuestion(feature: { label?: string; description?: string; keywords?: string[]; requiresLogin?: boolean }) {
  const label = cleanFeatureLabel(feature.label || 'this feature');
  const featureText = [label, feature.description || '', ...(feature.keywords || [])]
    .join(' ')
    .toLowerCase();

  if (!label) return null;
  if (/\b(home|about us|about)\b/.test(featureText)) return null;

  if (/\b(bounties|bounty|earn|earning|payout|withdraw|refer|referral|joules|coins)\b/.test(featureText)) {
    return `How do I earn with ${label}?`;
  }

  if (/\b(academy|course|courses|learn|learning|tutorial)\b/.test(featureText)) {
    return `How do I start with ${label}?`;
  }

  if (/\b(blog|blogs|article|articles|write|publish)\b/.test(featureText)) {
    return `How do I publish with ${label}?`;
  }

  if (/\b(marketplace|product|products|prompt|prompts|asset|assets|sell|listing)\b/.test(featureText)) {
    return `How do I sell through ${label}?`;
  }

  if (/\b(ai app|ai apps|rapp|rapps|automation|tool|tools)\b/.test(featureText)) {
    return `Which ${label} tools fit my work?`;
  }

  if (/\b(generate|generation|chat|image|video|text|audio|arena|model|compare)\b/.test(featureText)) {
    return `How do I use ${label} effectively?`;
  }

  if (/\b(community|project|projects|hire|hiring|collaboration|collaborate|forum)\b/.test(featureText)) {
    return `How do I use ${label} for collaboration?`;
  }

  if (/\b(dashboard|profile|account|assets|purchases)\b/.test(featureText)) {
    return `Where do I manage ${label}?`;
  }

  if (/\b(pricing|plan|plans|subscription|recharge)\b/.test(featureText)) {
    return `How do I use ${label}?`;
  }

  if (/\b(game|games|ai game|ai games|challenge|battle|play|remix|leaderboard)\b/.test(featureText)) {
    return `How do I play ${label}?`;
  }

  return `How can I use ${label} on RentPrompts?`;
}

function buildFeatureDrivenQuestions(features: Array<{ label?: string; description?: string; keywords?: string[]; requiresLogin?: boolean }>) {
  const questions = features
    .map(buildFeatureQuestion)
    .filter((question): question is string => Boolean(question));

  return Array.from(
    new Map(questions.map((question) => [question.toLowerCase(), question])).values()
  );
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

function AgentSearchLogo({
  size = 34,
  iconWidth = 17,
  iconHeight = 19,
}: {
  size?: number;
  iconWidth?: number;
  iconHeight?: number;
}) {
  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <div style={{ position: 'absolute', inset: -3, borderRadius: '50%', background: 'conic-gradient(from 0deg, #5627ff, #818cf8, #a78bfa, #5627ff)', animation: 'logoSpin 3s linear infinite', opacity: 0.7 }} />
      <div style={{ position: 'absolute', inset: -1, borderRadius: '50%', background: '#0d0d0f' }} />
      <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: 'radial-gradient(circle, rgba(86,39,255,0.6) 0%, transparent 70%)', animation: 'logoGlow 2s ease-in-out infinite' }} />
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.18) 50%, transparent 60%)', animation: 'logoShimmer 2.5s ease-in-out infinite', borderRadius: '50%' }} />
        <svg width={iconWidth} height={iconHeight} viewBox="0 0 227 260" xmlns="http://www.w3.org/2000/svg" fill="white" style={{ position: 'relative', zIndex: 1 }}>
          <path d="M154.9 1.59C194.83 6.36 227.25 28.95 226.21 73.03C226.203 73.3433 226.043 73.5 225.73 73.5H53.5299C53.2566 73.5 53.0399 73.39 52.8799 73.17L0.179936 1.34C0.140728 1.28605 0.116803 1.22225 0.110844 1.15575C0.104885 1.08925 0.117128 1.02269 0.146199 0.963506C0.17527 0.904326 0.220026 0.854875 0.275441 0.820699C0.330855 0.786523 0.394751 0.768969 0.45995 0.770009C45.2599 0.723343 90.0866 0.729998 134.94 0.789998C143.92 0.803332 150.573 1.07 154.9 1.59Z" />
          <path d="M52.65 83.04L225.5 83.09C225.807 83.09 225.927 83.2767 225.86 83.65C219.12 122.27 193.44 148.6 154.62 154.64C150.06 155.353 143.417 155.713 134.69 155.72C93.47 155.767 52.5666 155.773 11.98 155.74C10.8066 155.733 10.5133 155.22 11.1 154.2L51.42 83.75C51.5446 83.5341 51.7239 83.3548 51.9398 83.2302C52.1557 83.1056 52.4007 83.04 52.65 83.04Z" />
          <path d="M34.3699 258.91C5.65994 236.34 -5.12005 200.38 6.77995 165.86C6.86661 165.62 7.03661 165.5 7.28994 165.5H87.7099C87.7626 165.5 87.8144 165.514 87.86 165.54C87.9057 165.566 87.9435 165.604 87.9699 165.65C87.9962 165.696 88.0101 165.747 88.0101 165.8C88.0101 165.853 87.9963 165.904 87.9699 165.95L35.2 258.75C34.9866 259.123 34.7099 259.177 34.3699 258.91Z" />
        </svg>
      </div>
    </div>
  );
}

function SuggestedPhraseCard({ phrase, onClick, isMobile = false }: { phrase: string; onClick: (p: string) => void; isMobile?: boolean }) {
  return (
    <button
      type="button"
      onClick={() => onClick(phrase)}
      className={`group relative ${isMobile ? 'min-w-[145px] px-3 py-3' : 'min-w-[235px] px-4 py-4'} flex-shrink-0 rounded-[20px] border border-white/5 bg-[linear-gradient(180deg,rgba(255,255,255,0.05)_0%,rgba(255,255,255,0.02)_100%)] text-left text-white transition-all hover:border-[#818cf8]/30 hover:bg-white/[0.08]`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className={`mb-1 ${isMobile ? 'text-[8px]' : 'text-[10px]'} font-medium uppercase tracking-[0.18em] text-[#818cf8]`}>
            Try asking
          </div>
          <p className={`${isMobile ? 'text-[11px] leading-5' : 'text-[13px] leading-6'} text-zinc-200 transition-colors group-hover:text-white line-clamp-2`}>
            {phrase}
          </p>
        </div>
        <div className={`${isMobile ? 'h-7 w-7' : 'h-9 w-9'} flex shrink-0 items-center justify-center rounded-2xl border border-white/8 bg-white/5 text-zinc-300 transition-colors group-hover:border-[#818cf8]/30 group-hover:text-white`}>
          <Search className={`${isMobile ? 'h-3 w-3' : 'h-4 w-4'}`} />
        </div>
      </div>
    </button>
  );
}

type OnboardingRoleKey = 'developer' | 'creator' | 'learner' | 'buyer' | 'explorer';

type OnboardingRoleConfig = {
  emoji: string;
  label: string;
  userReply: string;
  title: string;
  description: string;
  steps: string[];
  questionPrompt: string;
  placeholder: string;
  searchPrefix: string;
  queries: string[];
};

type InlineChatSession = {
  id: number;
  userMessage: string;
  agentQuery: string;
  results: SearchResult[];
};

const ONBOARDING_ROLE_CONFIG: Record<OnboardingRoleKey, OnboardingRoleConfig> = {
  developer: {
    emoji: '💻',
    label: 'Developer',
    userReply: 'I am a developer.',
    title: 'Developer path unlocked.',
    description: 'AI Studio, bounties, paid AI work, and Rapps are the fastest routes to earning here.',
    steps: [
      'Explore open bounties and AI projects in AI Studio.',
      'Build useful Rapps or AI tools and earn per run.',
      'Use community and paid work flows to find long-term clients.',
    ],
    questionPrompt: 'What do you want to build or develop?',
    placeholder: 'Example: an AI code review tool, a chatbot, or an automation app',
    searchPrefix: 'I am a developer. Help me with this project:',
    queries: [
      'How can a developer earn on RentPrompts?',
      'Show me developer bounties on RentPrompts.',
      'How do I build and publish a Rapp?',
    ],
  },
  creator: {
    emoji: '🎨',
    label: 'Creator',
    userReply: 'I am a creator.',
    title: 'Creator path is ready.',
    description: 'List prompts, assets, blogs, courses, and AI apps to earn up to 70% royalty.',
    steps: [
      'Use the dashboard to create your first listing or content draft.',
      'Publish prompts, assets, blogs, or courses to the marketplace.',
      'Use referral and remix flows to earn extra Joules.',
    ],
    questionPrompt: 'What do you want to create or sell?',
    placeholder: 'Example: a prompt pack, a blog series, a course, or a digital asset',
    searchPrefix: 'I am a creator. Help me with this idea:',
    queries: [
      'How do I sell prompts on RentPrompts?',
      'How do I create and publish a blog on RentPrompts?',
      'How do creators earn Joules on RentPrompts?',
    ],
  },
  learner: {
    emoji: '🎓',
    label: 'Learner',
    userReply: 'I am a beginner / learner.',
    title: 'Here is the beginner-friendly path.',
    description: 'AI Academy, blogs, AI Chat, and community are the easiest way to get started step by step.',
    steps: [
      'Learn the basics through AI Academy and blogs.',
      'Start practicing with simple prompts in AI Chat.',
      'Study real creator workflows through the community.',
    ],
    questionPrompt: 'What do you want to learn first?',
    placeholder: 'Example: AI prompting, building apps, or using AI Chat',
    searchPrefix: 'I am a beginner. Help me learn this:',
    queries: [
      'Where should a beginner start on RentPrompts?',
      'Show me the best learning path on RentPrompts.',
      'How do I use AI Chat on RentPrompts?',
    ],
  },
  buyer: {
    emoji: '🛍️',
    label: 'Buyer',
    userReply: 'I am a buyer / business user.',
    title: 'Your business-ready path is here.',
    description: 'Browse ready-made assets, run AI apps, and use community or AI projects when you need custom help.',
    steps: [
      'Browse prompts, assets, courses, or AI apps in the marketplace.',
      'Shortlist the best AI app or model workflow and run it.',
      'Use community or paid AI projects for custom work.',
    ],
    questionPrompt: 'What do you want to find or buy?',
    placeholder: 'Example: an AI app for support, a prompt pack, or a creator to hire',
    searchPrefix: 'I am a buyer. Help me find this:',
    queries: [
      'How can I use RentPrompts for my business?',
      'Help me find AI apps on RentPrompts.',
      'Where can I hire AI talent on RentPrompts?',
    ],
  },
  explorer: {
    emoji: '✨',
    label: 'Just Exploring',
    userReply: 'I am just exploring.',
    title: 'Your quick platform tour is ready.',
    description: 'I can guide you straight to the best sections for earning, building, learning, and buying.',
    steps: [
      'Start with the marketplace to see what people buy and sell.',
      'Try AI tools and chat workflows in the Generate section.',
      'Explore deeper opportunities through Community, Academy, and AI Studio.',
    ],
    questionPrompt: 'What would you like help with?',
    placeholder: 'Ask about earning, apps, marketplace, blogs, academy, or community',
    searchPrefix: 'Guide me on RentPrompts for this:',
    queries: [
      'What is RentPrompts and how can you help me?',
      'Show me the best features on RentPrompts.',
      'How do I start earning on RentPrompts?',
    ],
  },
};

type RoleRecommendation = {
  id: string;
  title: string;
  href: string;
  badge: string;
  reason: string;
  emoji?: string;
  icon?: string;
  collection?: string;
  matchers: string[];
};

type PlatformCard = {
  id: string;
  title: string;
  url: string;
  image?: string;
  badge: string;
  reason: string;
  emoji?: string;
  icon?: string;
  meta: string;
};

type SearchRecommendation = {
  id: string;
  title: string;
  href: string;
  badge: string;
  reason: string;
  emoji?: string; // fallback if icon not found
  icon?: string;
  matchers: string[];
  collections?: string[];
  priority?: number;
};

// Includes all actual sidebar icons from the platform
const ICON_MAP: Record<string, React.ComponentType<any>> = {
  // Sidebar nav icons (match platform sidebar exactly)
  ShoppingCart, Sparkles, GraduationCap, Users, Trophy, Info, Home, BarChart3, FolderOpen, Gamepad2, Search,
  // Generic action icons
  Pencil, Upload, BookOpen, Bot, Star, Zap,
  // Payment & Payout specific icons
  CreditCard, Banknote, Wallet, Receipt, DollarSign,
  // Kept for backward compat — Joule & Profile handled specially in renderStepIcon
  ShoppingBag,
};

const renderPlatformIcon = (iconName?: string, emoji?: string, size = 18) => {
  if (iconName === 'Joule') {
    return (
      <Image
        src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
        alt="Joules"
        width={size}
        height={size}
        style={{ objectFit: 'contain' }}
      />
    );
  }
  const Icon = iconName ? ICON_MAP[iconName as string] : null;
  if (Icon) return <Icon size={size} strokeWidth={2} color="#818cf8" />;
  return emoji ? <span style={{ fontSize: size }}>{emoji}</span> : <Search size={size} strokeWidth={2} color="#818cf8" />;
};

const getCollectionIcon = (col: string) => {
  if (/blog/i.test(col)) return { icon: 'BookOpen' };
  if (/rapp/i.test(col)) return { icon: 'Zap' };
  if (/course/i.test(col)) return { icon: 'GraduationCap' };
  if (/bounty/i.test(col)) return { icon: 'Trophy' };
  if (/user/i.test(col)) return { icon: 'Users' };
  if (/product/i.test(col)) return { icon: 'ShoppingCart' };
  if (/game/i.test(col)) return { icon: 'Gamepad2' };
  return { icon: 'Search' };
};

const getDeviceType = (): 'mobile' | 'tablet' | 'desktop' => {
  if (typeof window === 'undefined') return 'desktop';
  const ua = navigator.userAgent.toLowerCase();
  const isMobileUA = /android|iphone|ipod|windows phone|blackberry|mobile/i.test(ua);
  const w = window.innerWidth;
  if (isMobileUA || w < 768) return 'mobile';
  if (/ipad|tablet/i.test(ua) || (w >= 768 && w < 1024)) return 'tablet';
  return 'desktop';
};

const ROLE_BASED_PLATFORM_RECOMMENDATIONS: Record<OnboardingRoleKey, RoleRecommendation[]> = {
  developer: [
    {
      id: 'bounties',
      title: 'Browse Bounties',
      href: 'https://rentprompts.ai/bounties',
      badge: 'Bounty',
      reason: 'Start here to earn by solving paid AI challenges and developer tasks.',
      icon: 'Trophy',
      collection: 'bounties',
      matchers: ['bounty', 'bounties', 'rentprompts.ai/bounties'],
    },
    {
      id: 'projects',
      title: 'AI Projects',
      href: 'https://rentprompts.ai/dashboard/projects',
      badge: 'Project',
      reason: 'Find AI work, collaborations, and client-style opportunities.',
      icon: 'Users',
      matchers: ['project', 'projects', 'rentprompts.ai/dashboard/projects', 'community'],
    },
    {
      id: 'rapps',
      title: 'AI Apps (Rapps)',
      href: '/ai-apps',
      badge: 'AI App',
      reason: 'Build or study AI apps that can grow into repeat usage and earnings.',
      icon: 'Zap',
      collection: 'rapps',
      matchers: ['rapp', 'rapps', 'ai app', '/ai-apps'],
    },
    {
      id: 'community',
      title: 'Community',
      href: '/community',
      badge: 'Community',
      reason: 'Use the community to connect with builders and discover paid work flows.',
      icon: 'Users',
      matchers: ['community', '/community'],
    },
  ],
  learner: [
    {
      id: 'academy',
      title: 'AI Academy',
      href: '/ai-academy',
      badge: 'Course',
      reason: 'Learn AI skills, platform workflows, and how creators grow here.',
      icon: 'GraduationCap',
      collection: 'courses',
      matchers: ['academy', 'course', 'courses', '/ai-academy'],
    },
    {
      id: 'blogs',
      title: 'Blogs',
      href: '/blog',
      badge: 'Guide',
      reason: 'Read tutorials, ideas, and platform examples before you build.',
      icon: 'BookOpen',
      collection: 'blogs',
      matchers: ['blog', 'blogs', '/blog'],
    },
    {
      id: 'ai-chat',
      title: 'AI Chat',
      href: '/generate/ai-chat',
      badge: 'Tool',
      reason: 'Practice prompting and try hands-on workflows as you learn.',
      icon: 'Sparkles',
      matchers: ['generate', 'ai chat', '/generate/ai-chat'],
    },
    {
      id: 'community',
      title: 'Community',
      href: '/community',
      badge: 'Community',
      reason: 'See what other creators build and learn from real platform examples.',
      icon: 'Users',
      matchers: ['community', '/community'],
    },
  ],
  creator: [
    {
      id: 'products',
      title: 'Products',
      href: '/marketplace?displayProducts=true',
      badge: 'Product',
      reason: 'List prompts and digital assets first to start earning royalties.',
      emoji: '🛍️',
      collection: 'products',
      matchers: ['product', 'products', 'prompt', 'prompts', 'asset', 'assets', '/marketplace'],
    },
    {
      id: 'rapps',
      title: 'AI Apps',
      href: '/ai-apps',
      badge: 'AI App',
      reason: 'Publish AI apps that users can run again and again on the platform.',
      emoji: '🤖',
      collection: 'rapps',
      matchers: ['rapp', 'rapps', 'ai app', '/ai-apps'],
    },
    {
      id: 'blogs',
      title: 'Blogs',
      href: '/blog',
      badge: 'Blog',
      reason: 'Grow your audience and authority by publishing platform-native blogs.',
      emoji: '📝',
      collection: 'blogs',
      matchers: ['blog', 'blogs', '/blog'],
    },
    {
      id: 'dashboard',
      title: 'Creator Dashboard',
      href: '/dashboard',
      badge: 'Dashboard',
      reason: 'Manage listings, earnings, assets, and creator workflows from one place.',
      emoji: '📊',
      matchers: ['dashboard', '/dashboard'],
    },
  ],
  buyer: [
    {
      id: 'ai-apps',
      title: 'AI Apps',
      href: '/ai-apps',
      badge: 'AI App',
      reason: 'Start with ready-to-use AI apps if you want quick business value.',
      emoji: '🤖',
      collection: 'rapps',
      matchers: ['rapp', 'rapps', 'ai app', '/ai-apps'],
    },
    {
      id: 'marketplace',
      title: 'Marketplace',
      href: '/marketplace',
      badge: 'Marketplace',
      reason: 'Browse prompts, assets, courses, and creator-made tools in one place.',
      emoji: '🛍️',
      matchers: ['marketplace', '/marketplace', 'product', 'prompt', 'asset'],
    },
    {
      id: 'community',
      title: 'Community',
      href: '/community',
      badge: 'Community',
      reason: 'Use the community to find people, projects, and platform expertise.',
      emoji: '👥',
      matchers: ['community', '/community'],
    },
    {
      id: 'projects',
      title: 'AI Projects',
      href: 'https://rentprompts.ai/dashboard/projects',
      badge: 'Project',
      reason: 'Need custom help? Explore AI project flows and expert collaboration.',
      emoji: '💼',
      matchers: ['project', 'projects', 'rentprompts.ai/dashboard/projects'],
    },
  ],
  explorer: [
    {
      id: 'marketplace',
      title: 'Marketplace',
      href: '/marketplace',
      badge: 'Marketplace',
      reason: 'See the biggest mix of prompts, apps, products, and creator content first.',
      emoji: '🛍️',
      matchers: ['marketplace', '/marketplace', 'product', 'prompt', 'asset'],
    },
    {
      id: 'ai-chat',
      title: 'AI Chat',
      href: '/generate/ai-chat',
      badge: 'Tool',
      reason: 'Try the core AI generation experience and understand the platform quickly.',
      emoji: '✨',
      matchers: ['generate', 'ai chat', '/generate/ai-chat'],
    },
    {
      id: 'academy',
      title: 'AI Academy',
      href: '/ai-academy',
      badge: 'Course',
      reason: 'Use Academy to understand how people learn and grow on RentPrompts.',
      emoji: '🎓',
      collection: 'courses',
      matchers: ['academy', 'course', 'courses', '/ai-academy'],
    },
    {
      id: 'community',
      title: 'Community',
      href: '/community',
      badge: 'Community',
      reason: 'Explore creators, projects, and collaboration opportunities across the platform.',
      emoji: '👥',
      matchers: ['community', '/community'],
    },
  ],
};

const SEARCH_AGENT_PLATFORM_RECOMMENDATIONS: SearchRecommendation[] = [
  // ── BOUNTIES ──────────────────────────────────────────────────────────────
  {
    id: 'bounties',
    title: 'Browse Bounties',
    href: 'https://rentprompts.ai/bounties',
    badge: 'Bounty',
    reason: 'Earn real money solving AI challenges — browse active, high-paying bounties matched to your skills.',
    icon: 'Trophy',
    collections: ['bounties'],
    matchers: ['bounty', 'bounties', 'paid challenge', 'earn money', 'ai challenge', 'win reward', 'competition', 'contest', 'prize', 'developer earn', 'earn as developer', 'high paying'],
    priority: 4,
  },
  {
    id: 'bounties-projects',
    title: 'AI Projects',
    href: 'https://rentprompts.ai/dashboard/projects',
    badge: 'Project',
    reason: 'Find client-style AI project work alongside bounties — collaborate and get paid for custom tasks.',
    icon: 'Users',
    matchers: ['bounty', 'bounties', 'freelance', 'hire', 'hiring', 'client work', 'project work', 'collaborate', 'collaboration', 'paid work'],
    priority: 2,
  },
  {
    id: 'bounties-community',
    title: 'Community',
    href: '/community',
    badge: 'Community',
    reason: 'Connect with other bounty hunters, find teammates, and discuss strategies in the community.',
    icon: 'Users',
    matchers: ['bounty', 'bounties', 'team up', 'find partner', 'collaborate on bounty'],
    priority: 1,
  },

  // ── MARKETPLACE / PRODUCTS ─────────────────────────────────────────────────
  {
    id: 'marketplace',
    title: 'Marketplace',
    href: '/marketplace',
    badge: 'Marketplace',
    reason: 'The go-to destination for AI prompts, digital assets, and creator tools — browse thousands of listings.',
    icon: 'ShoppingCart',
    collections: ['products'],
    matchers: ['marketplace', 'buy', 'purchase', 'shop', 'product', 'products', 'digital product', 'prompt pack', 'asset', 'assets', 'listing', 'listings', 'browse'],
    priority: 3,
  },
  {
    id: 'marketplace-sell',
    title: 'Sell on Marketplace',
    href: '/dashboard',
    badge: 'Dashboard',
    reason: 'List your prompts, assets, and tools — earn up to 70% royalty on every sale.',
    icon: 'BarChart3',
    matchers: ['sell', 'selling', 'list product', 'publish product', 'earn royalty', 'make money selling', 'creator earn', 'monetize'],
    priority: 3,
  },
  {
    id: 'marketplace-chat',
    title: 'AI Chat',
    href: '/generate/ai-chat',
    badge: 'Tool',
    reason: 'Create premium prompt packs with AI Chat — then sell them on Marketplace for passive income.',
    icon: 'Sparkles',
    matchers: ['sell prompt', 'create prompt', 'make prompt pack', 'write prompt', 'generate prompt to sell', 'prompt marketplace'],
    priority: 2,
  },

  // ── AI APPS (RAPPS) ────────────────────────────────────────────────────────
  {
    id: 'ai-apps',
    title: 'AI Apps',
    href: '/ai-apps',
    badge: 'AI App',
    reason: 'Run powerful, ready-to-use AI apps built by the community — no setup, instant results.',
    icon: 'Zap',
    collections: ['rapps'],
    matchers: ['ai app', 'ai apps', 'rapp', 'rapps', 'automation', 'automated tool', 'run app', 'use app', 'workflow', 'tool'],
    priority: 3,
  },
  {
    id: 'ai-apps-build',
    title: 'Build & Publish a Rapp',
    href: '/dashboard',
    badge: 'Dashboard',
    reason: 'Publish your own AI app and earn Joules every time someone runs it — passive earning at scale.',
    icon: 'BarChart3',
    matchers: ['build app', 'create app', 'publish app', 'make rapp', 'build rapp', 'ai app developer', 'earn per run', 'publish rapp'],
    priority: 3,
  },
  {
    id: 'ai-apps-community',
    title: 'Community',
    href: '/community',
    badge: 'Community',
    reason: 'See what AI apps other builders are creating and get inspiration for your next Rapp.',
    icon: 'Users',
    matchers: ['ai app', 'rapp', 'rapps', 'build app', 'ai tool builder'],
    priority: 1,
  },

  // ── AI GAMES ──────────────────────────────────────────────────────────────
  {
    id: 'ai-games',
    title: 'AI Games',
    href: '/ai-games',
    badge: 'Game',
    reason: 'Play Say What You See, Prompt Battle & Remix — earn Joules, build streaks, and climb the leaderboard.',
    icon: 'Gamepad2',
    matchers: ['game', 'games', 'ai game', 'ai games', 'play', 'say what you see', 'prompt battle', 'battle mode', 'remix', 'challenge', 'compete', 'earn joules playing', 'fun earn', 'game earn', 'streak', 'rank'],
    priority: 4,
  },
  {
    id: 'ai-games-leaderboard',
    title: 'Leaderboard',
    href: '/community#leaderboard',
    badge: 'Community',
    reason: 'See where you rank globally — top Joule earners from all game modes compete here.',
    icon: 'Trophy',
    matchers: ['leaderboard', 'ranking', 'top players', 'global rank', 'who is best', 'game ranking', 'prompt battle rank', 'compete'],
    priority: 2,
  },
  {
    id: 'ai-games-stats',
    title: 'My Game Stats',
    href: '/ai-games/stats',
    badge: 'Stats',
    reason: 'Track your total Joules, daily streak, best scores per difficulty, and recent round history.',
    icon: 'BarChart3',
    matchers: ['game stats', 'my stats', 'streak', 'my rank', 'my joules', 'game history', 'best score', 'performance'],
    priority: 2,
  },
  {
    id: 'ai-games-pricing',
    title: 'Pricing & Joules',
    href: '/pricing',
    badge: 'Pricing',
    reason: 'Joules you earn from games can be used across the platform — see what you can unlock.',
    icon: 'Zap',
    matchers: ['earn joules', 'joules game', 'spend joules', 'joules value', 'game reward', 'what joules do'],
    priority: 1,
  },

  // ── AI CHAT / GENERATE ────────────────────────────────────────────────────
  {
    id: 'ai-chat',
    title: 'AI Chat',
    href: '/generate/ai-chat',
    badge: 'Tool',
    reason: 'Generate images, text, video, and audio using the best AI models — all in one creative hub.',
    icon: 'Sparkles',
    matchers: ['generate', 'ai chat', 'create image', 'write text', 'create video', 'make audio', 'use ai', 'ai model', 'image generation', 'text generation', 'generate content', 'creative', 'idea'],
    priority: 2,
  },
  {
    id: 'ai-chat-arena',
    title: 'Text / Image Arena',
    href: '/generate/ai-chat',
    badge: 'Tool',
    reason: 'Compare AI models side-by-side and find the best one for your specific use case.',
    icon: 'Swords',
    matchers: ['compare model', 'best model', 'which model', 'model comparison', 'arena', 'text arena', 'image arena', 'gpt vs', 'model vs'],
    priority: 2,
  },

  // ── ACADEMY ────────────────────────────────────────────────────────────────
  {
    id: 'academy',
    title: 'AI Academy',
    href: '/ai-academy',
    badge: 'Course',
    reason: 'Level up your AI skills with structured courses built for creators, developers, and beginners.',
    icon: 'GraduationCap',
    collections: ['courses'],
    matchers: ['learn', 'learning', 'academy', 'course', 'courses', 'tutorial', 'ai skill', 'education', 'study', 'beginner', 'new to ai', 'how to use ai', 'ai basics'],
    priority: 2,
  },
  {
    id: 'academy-blog',
    title: 'Blogs & Guides',
    href: '/blog',
    badge: 'Guide',
    reason: 'Bite-sized creator guides, platform walkthroughs, and AI workflow ideas — read before you build.',
    icon: 'BookOpen',
    collections: ['blogs'],
    matchers: ['learn', 'guide', 'tutorial', 'how to', 'tips', 'beginner', 'read', 'article'],
    priority: 1,
  },

  // ── BLOGS ─────────────────────────────────────────────────────────────────
  {
    id: 'blogs',
    title: 'Blogs',
    href: '/blog',
    badge: 'Blog',
    reason: 'Publish platform-native blogs to grow your audience and earn through content creation.',
    icon: 'BookOpen',
    collections: ['blogs'],
    matchers: ['blog', 'blogs', 'article', 'articles', 'write blog', 'publish blog', 'content creator', 'blogging', 'story'],
    priority: 2,
  },
  {
    id: 'blogs-dashboard',
    title: 'Creator Dashboard',
    href: '/dashboard',
    badge: 'Dashboard',
    reason: 'Manage all your published blogs, drafts, and content performance from the creator dashboard.',
    icon: 'BarChart3',
    matchers: ['write blog', 'publish blog', 'manage blog', 'blog draft', 'my blogs', 'content manage'],
    priority: 1,
  },

  // ── COMMUNITY ─────────────────────────────────────────────────────────────
  {
    id: 'community',
    title: 'Community',
    href: '/community',
    badge: 'Community',
    reason: 'Join discussions, find collaborators, post questions, and grow your network of AI creators.',
    icon: 'Users',
    matchers: ['community', 'forum', 'discussion', 'connect', 'network', 'creators', 'people', 'question', 'help', 'feedback', 'collab'],
    priority: 2,
  },
  {
    id: 'community-projects',
    title: 'AI Projects',
    href: 'https://rentprompts.ai/dashboard/projects',
    badge: 'Project',
    reason: 'Find AI project collaborations and team opportunities directly through the community.',
    icon: 'Users',
    matchers: ['community', 'find work', 'team', 'collaboration', 'project community', 'hire from community'],
    priority: 1,
  },

  // ── DASHBOARD / CREATOR ───────────────────────────────────────────────────
  {
    id: 'dashboard',
    title: 'Creator Dashboard',
    href: '/dashboard',
    badge: 'Dashboard',
    reason: 'Your creator HQ — manage listings, track earnings, publish content, and handle assets.',
    emoji: '📊',
    matchers: ['dashboard', 'creator dashboard', 'my dashboard', 'manage listings', 'publish', 'creator tools', 'creator account'],
    priority: 2,
  },
  {
    id: 'dashboard-assets',
    title: 'My Assets',
    href: '/dashboard/my-assets',
    badge: 'Assets',
    reason: 'Access all your uploaded files, generated content, and purchased assets in one place.',
    emoji: '🗂️',
    matchers: ['my assets', 'my files', 'my content', 'uploaded files', 'asset library', 'my purchases', 'purchased content'],
    priority: 2,
  },

  // ── PAYOUT / EARNINGS ────────────────────────────────────────────────────
  {
    id: 'payout',
    title: 'Payout',
    href: '/payout',
    badge: 'Payout',
    reason: 'Convert your Joules to real money — fast, transparent withdrawals with clear payout steps.',
    emoji: '💰',
    matchers: ['payout', 'withdraw', 'withdrawal', 'cash out', 'money out', 'nikalna', 'real money', 'bank transfer', 'upi', 'payme'],
    priority: 3,
  },
  {
    id: 'payout-refer',
    title: 'Refer & Earn',
    href: '/dashboard/refer-and-earn',
    badge: 'Referral',
    reason: 'Earn extra Joules by inviting friends — stack referral income on top of your creator earnings.',
    emoji: '🔗',
    matchers: ['payout', 'earn more', 'extra income', 'passive income', 'refer', 'invite friend'],
    priority: 1,
  },

  // ── JOULES / PRICING ──────────────────────────────────────────────────────
  {
    id: 'pricing',
    title: 'Pricing & Plans',
    href: '/pricing',
    badge: 'Pricing',
    reason: 'Recharge Joules, explore subscription plans, and unlock premium AI model access.',
    emoji: '⚡',
    matchers: ['pricing', 'price', 'plan', 'plans', 'recharge', 'joules', 'buy joules', 'subscription', 'premium', 'cost', 'how much', 'wallet'],
    priority: 2,
  },
  {
    id: 'pricing-games',
    title: 'Earn Free Joules via AI Games',
    href: '/ai-games',
    badge: 'Game',
    reason: 'Play AI Games to earn Joules for free — no purchase needed, just your prompt skills.',
    emoji: '🎮',
    matchers: ['free joules', 'earn joules', 'get joules', 'joules free', 'how to get joules', 'joule kaise milenge'],
    priority: 3,
  },
  {
    id: 'pricing-refer',
    title: 'Refer & Earn',
    href: '/dashboard/refer-and-earn',
    badge: 'Referral',
    reason: 'Invite friends and earn Joules for every sign-up — a free alternative to recharging.',
    emoji: '🔗',
    matchers: ['free joules', 'earn joules', 'recharge free', 'joules without paying', 'invite earn'],
    priority: 2,
  },

  // ── REFER & EARN ──────────────────────────────────────────────────────────
  {
    id: 'refer-earn',
    title: 'Refer & Earn',
    href: '/dashboard/refer-and-earn',
    badge: 'Referral',
    reason: 'Share your unique link and earn Joules for every friend who joins RentPrompts.',
    emoji: '🔗',
    matchers: ['refer', 'referral', 'refer and earn', 'invite', 'share link', 'friend invite', 'referral bonus', 'earn by inviting'],
    priority: 3,
  },

  // ── AI PROJECTS ───────────────────────────────────────────────────────────
  {
    id: 'ai-projects',
    title: 'AI Projects',
    href: 'https://rentprompts.ai/dashboard/projects',
    badge: 'Project',
    reason: 'Post or find custom AI work — hire talent or get hired for real AI projects.',
    emoji: '💼',
    matchers: ['project', 'projects', 'ai project', 'hire', 'hiring', 'custom work', 'client', 'freelance', 'contract', 'work together', 'find talent'],
    priority: 2,
  },
];


function getAgentLiveResults(results: SearchResult[]) {
  return results.filter(
    (item) =>
      item.type !== 'navigation' &&
      item._collection !== 'search-concepts' &&
      item._collection !== 'how-to-guides' &&
      item._collection !== 'users' &&
      item.type !== 'users'
  );
}

function normalizeSearchText(value: string | undefined | null) {
  return (value || '')
    .toLowerCase()
    .replace(/[^a-z0-9/ ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function textMatchesPhrase(text: string, phrase: string) {
  const normalizedText = normalizeSearchText(text);
  const normalizedPhrase = normalizeSearchText(phrase);

  if (!normalizedText || !normalizedPhrase) return false;

  const pattern = normalizedPhrase
    .split(' ')
    .filter(Boolean)
    .map(escapeRegex)
    .join('\\s+');

  return new RegExp(`\\b${pattern}\\b`, 'i').test(normalizedText);
}

function buildSearchAwarePlatformCards(query: string, results: SearchResult[]): PlatformCard[] {
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) return [];

  const liveResults = getAgentLiveResults(results);

  const rankedCards = SEARCH_AGENT_PLATFORM_RECOMMENDATIONS.map((recommendation) => {
    const queryScore = recommendation.matchers.reduce((score, matcher) => (
      textMatchesPhrase(normalizedQuery, matcher)
        ? score + (matcher.includes(' ') ? 4 : 3)
        : score
    ), 0);

    const matchingResults = liveResults.filter((item) => {
      const haystack = normalizeSearchText([
        item.title,
        item.description,
        item.url,
        item.type,
        item._collection,
        item.uiDisplayType,
      ].filter(Boolean).join(' '));

      const collectionMatch = recommendation.collections?.includes(item._collection || '');
      const keywordMatch = recommendation.matchers.some((matcher) => textMatchesPhrase(haystack, matcher));

      return !!collectionMatch || keywordMatch;
    });

    const resultScore = matchingResults.reduce((score, item, index) => (
      score + Math.max(4 - index, 1) + Math.min(Math.max(item._score || 0, 0), 3)
    ), 0);

    const score = queryScore * 3 + resultScore + (recommendation.priority || 0);

    // Filter: Hide generic links if searching for specific intent
    const isGeneric = ['community', 'dashboard', 'bounties-community', 'ai-apps-community'].includes(recommendation.id);
    const hasSpecificIntent = /\b(buy|sell|earn|rapp|bounty|course|product|game|play|listing|price)\b/i.test(normalizedQuery);
    let finalScore = score;
    if (isGeneric && hasSpecificIntent && queryScore < 10) finalScore = -100;

    return {
      recommendation,
      score: finalScore,
      bestMatch: matchingResults[0],
      matchingResults,
    };
  })
    .filter((entry) => entry.score > 0)
    .sort((left, right) => right.score - left.score)
    .slice(0, 4);

  if (rankedCards.length > 0) {
    return rankedCards.map(({ recommendation, bestMatch, matchingResults }) => ({
      id: `search-${recommendation.id}`,
      title: recommendation.title,
      url: recommendation.href,
      image: bestMatch?.image,
      badge: recommendation.badge,
      reason: recommendation.reason,
      icon: recommendation.icon,
      emoji: recommendation.emoji,
      meta: matchingResults.length > 1
        ? `${matchingResults.length} related results`
        : bestMatch?.uiDisplayType || recommendation.badge,
    }));
  }

  return liveResults.slice(0, 4).map((item) => ({
    id: `search-fallback-${item.id}`,
    title: item.title,
    url: item.url,
    image: item.image,
    badge: item.uiDisplayType || item._collection || 'Result',
    reason: item.description || 'Relevant result found for this search.',
    icon: getCollectionIcon(item._collection || '').icon,
    meta: item.uiDisplayType || item._collection || 'Result',
  }));
}

function buildRoleAwarePlatformCards(roleContext: OnboardingRoleKey | null | undefined, results: SearchResult[]): PlatformCard[] {
  if (!roleContext) return [];

  const recommendations = ROLE_BASED_PLATFORM_RECOMMENDATIONS[roleContext] || [];
  const liveResults = getAgentLiveResults(results);

  return recommendations.map((recommendation) => {
    const match = liveResults.find((item) => {
      const haystack = [
        item.title,
        item.description,
        item.url,
        item.type,
        item._collection,
        item.uiDisplayType,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      if (recommendation.collection && item._collection === recommendation.collection) return true;
      return recommendation.matchers.some((matcher) => haystack.includes(matcher));
    });

    return {
      id: match ? `${roleContext}-${recommendation.id}-${match.id}` : `${roleContext}-${recommendation.id}`,
      title: match?.title || recommendation.title,
      url: match?.url || recommendation.href,
      image: match?.image,
      badge: match?.uiDisplayType || recommendation.badge,
      reason: recommendation.reason,
      icon: recommendation.icon,
      emoji: recommendation.emoji,
      meta: match?.uiDisplayType || recommendation.badge,
    };
  });
}

// ─── PLATFORM ONBOARDING CARD ────────────────────────────────────────────────
function PlatformOnboardingCard() {
  const [selectedRole, setSelectedRole] = useState<OnboardingRoleKey | null>(null);
  const [draft, setDraft] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [chatSessions, setChatSessions] = useState<InlineChatSession[]>([]);
  const [pendingUserMessage, setPendingUserMessage] = useState<string | null>(null);
  const [isPreparingResponse, setIsPreparingResponse] = useState(false);
  const recognitionRef = useRef<any>(null);
  const sessionIdRef = useRef(0);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const activeRole = selectedRole ? ONBOARDING_ROLE_CONFIG[selectedRole] : null;
  const visibleQueries = activeRole?.queries ?? [];
  const inputPlaceholder = activeRole?.placeholder || 'Ask a question here or use voice input';

  useEffect(() => {
    setDraft('');
    setChatSessions([]);
    setPendingUserMessage(null);
    setIsPreparingResponse(false);
  }, [selectedRole]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop?.();
    };
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [chatSessions, pendingUserMessage]);

  const submitQuestion = useCallback(async (value?: string) => {
    const rawQuestion = (value ?? draft).trim();
    if (!rawQuestion || isPreparingResponse) return;

    const agentQuery = activeRole
      ? `${activeRole.searchPrefix} ${rawQuestion}`
      : rawQuestion;

    setPendingUserMessage(rawQuestion);
    setIsPreparingResponse(true);
    setDraft('');

    try {
      const { results } = await globalSearch(rawQuestion, false, 1, 40, true);
      sessionIdRef.current += 1;
      setChatSessions(prev => [
        ...prev,
        {
          id: sessionIdRef.current,
          userMessage: rawQuestion,
          agentQuery,
          results,
        },
      ]);
    } finally {
      setPendingUserMessage(null);
      setIsPreparingResponse(false);
    }
  }, [activeRole, draft, isPreparingResponse]);

  const handleInlineChipClick = useCallback((question: string) => {
    void submitQuestion(question);
  }, [submitQuestion]);

  const handleVoicePrompt = useCallback(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      toast.error("Voice input is not supported in this browser.");
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop?.();
      recognitionRef.current = null;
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
      toast.info("Listening...");
    };

    recognition.onresult = (event: any) => {
      let finalTranscript = "";
      let liveTranscript = "";

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          liveTranscript += transcript;
        }
      }

      const nextTranscript = (finalTranscript || liveTranscript).trim();
      if (nextTranscript) setDraft(nextTranscript);
      if (finalTranscript.trim()) void submitQuestion(finalTranscript);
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
      recognitionRef.current = null;
    };

    recognition.start();
  }, [isListening, submitQuestion]);

  return (
    <div
      className="mx-1 mb-3 p-3 sm:mx-2 sm:mb-4 sm:p-4 rounded-[24px] border border-[#5627ff]/20 relative overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, rgba(12,12,16,0.98) 0%, rgba(19,14,32,0.96) 100%)',
        boxShadow: '0 20px 60px rgba(0,0,0,0.35)',
      }}
    >
      <div
        className="absolute inset-x-10 top-0 h-[1px]"
        style={{ background: 'linear-gradient(90deg, transparent 0%, rgba(129,140,248,0.7) 50%, transparent 100%)' }}
      />

      <div className="space-y-3">
        <div
          className="max-w-full sm:max-w-[94%] rounded-[22px] px-3 py-3 sm:px-4 sm:py-3.5 border"
          style={{ background: 'rgba(255,255,255,0.04)', borderColor: 'rgba(255,255,255,0.08)' }}
        >
          <div className="flex items-start gap-1 sm:gap-3">
            <div className="shrink-0 mt-0.5 scale-[0.8] sm:scale-100 origin-top-left">
              <AgentSearchLogo size={28} iconWidth={13} iconHeight={15} />
            </div>
            <div className="-ml-0.5 sm:ml-0">
              <p className="text-white text-[15px] sm:text-[14px] font-medium leading-5 sm:leading-6 mb-1">
                Tell me how I can help you.
              </p>
              <p className="text-[13px] sm:text-[12px] leading-5 sm:leading-6 text-zinc-400">
                I can guide you through the best path to earn, build, learn, buy, or explore on RentPrompts.
                Choose your role or tap one of the ready questions below, and I will guide you from there.
              </p>
            </div>
          </div>
        </div>

        {activeRole && (
          <div className="flex justify-end">
            <div
              className="max-w-[82%] rounded-[20px] px-4 py-2.5 border text-[13px] text-white"
              style={{
                background: 'linear-gradient(135deg, rgba(86,39,255,0.3) 0%, rgba(99,102,241,0.16) 100%)',
                borderColor: 'rgba(129,140,248,0.28)',
              }}
            >
              {activeRole.userReply}
            </div>
          </div>
        )}

        <div>
          <div className="text-[10px] font-medium tracking-[0.18em] uppercase text-[#818cf8] mb-2">
            Choose your role
          </div>
          <div className="flex flex-wrap gap-2">
            {(Object.entries(ONBOARDING_ROLE_CONFIG) as [OnboardingRoleKey, OnboardingRoleConfig][]).map(([key, role]) => {
              const isActive = selectedRole === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedRole(key)}
                  aria-pressed={isActive}
                  className="px-3 py-2 rounded-full text-[11px] font-medium transition-colors cursor-pointer"
                  style={{
                    background: isActive ? 'rgba(86,39,255,0.22)' : 'rgba(255,255,255,0.04)',
                    border: isActive ? '1px solid rgba(129,140,248,0.35)' : '1px solid rgba(255,255,255,0.08)',
                    color: isActive ? '#ddd6fe' : '#d4d4d8',
                  }}
                >
                  <span className="mr-1.5">{role.emoji}</span>
                  {role.label}
                </button>
              );
            })}
          </div>
        </div>

        {activeRole ? (
          <>
            <div>
              <div className="text-[10px] font-medium tracking-[0.18em] uppercase text-[#818cf8] mb-2">
                {activeRole.label} quick asks
              </div>
              <div className="flex gap-2 flex-wrap">
                {visibleQueries.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => { void submitQuestion(q); }}
                    className="px-3 py-1.5 rounded-full text-[11px] font-medium transition-colors cursor-pointer text-left"
                    style={{ background: 'rgba(86,39,255,0.12)', border: '1px solid rgba(86,39,255,0.22)', color: '#c4b5fd' }}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            <div
              className="max-w-[96%] rounded-[22px] px-4 py-4 border"
              style={{ background: 'rgba(255,255,255,0.03)', borderColor: 'rgba(255,255,255,0.07)' }}
            >
              <p className="text-white text-[14px] font-medium leading-6 mb-1">
                {activeRole.title}
              </p>
              <p className="text-[12px] leading-6 text-zinc-400 mb-3.5">
                {activeRole.description}
              </p>

              <div className="grid gap-2 sm:grid-cols-3">
                {activeRole.steps.map((step, index) => (
                  <div
                    key={`${selectedRole}-${index}`}
                    className="rounded-[18px] px-3 py-3 border"
                    style={{ background: 'rgba(255,255,255,0.03)', borderColor: 'rgba(255,255,255,0.06)' }}
                  >
                    <div className="text-[10px] font-medium tracking-[0.18em] uppercase text-[#818cf8] mb-1.5">
                      Step {index + 1}
                    </div>
                    <p className="text-[12px] leading-5 text-zinc-300">{step}</p>
                  </div>
                ))}
              </div>
            </div>
            <p className="text-[12px] leading-5 text-[#818cf8] px-1 pt-1">
              If you want to ask anything else, ask regarding this below.
            </p>

            {(chatSessions.length > 0 || pendingUserMessage) && (
              <div className="space-y-3 pt-1">
                {chatSessions.map((session) => (
                  <React.Fragment key={session.id}>
                    <div className="flex justify-end">
                      <div
                        className="max-w-[82%] rounded-[20px] px-4 py-2.5 border text-[13px] text-white"
                        style={{
                          background: 'linear-gradient(135deg, rgba(86,39,255,0.3) 0%, rgba(99,102,241,0.16) 100%)',
                          borderColor: 'rgba(129,140,248,0.28)',
                        }}
                      >
                        {session.userMessage}
                      </div>
                    </div>
                    <div className="pr-4">
                      <AgentCard
                        key={`inline-agent-${session.id}`}
                        query={session.agentQuery}
                        results={session.results}
                        onChipClick={handleInlineChipClick}
                        debounceMs={350}
                        showFilters={false}
                        roleContext={selectedRole}
                      />
                    </div>
                  </React.Fragment>
                ))}

                {pendingUserMessage && (
                  <>
                    <div className="flex justify-end">
                      <div
                        className="max-w-[82%] rounded-[20px] px-4 py-2.5 border text-[13px] text-white"
                        style={{
                          background: 'linear-gradient(135deg, rgba(86,39,255,0.3) 0%, rgba(99,102,241,0.16) 100%)',
                          borderColor: 'rgba(129,140,248,0.28)',
                        }}
                      >
                        {pendingUserMessage}
                      </div>
                    </div>
                    <div
                      className="max-w-[94%] rounded-[22px] px-4 py-3.5 border"
                      style={{ background: 'rgba(255,255,255,0.04)', borderColor: 'rgba(255,255,255,0.08)' }}
                    >
                      <div className="flex items-center gap-2">
                        <AgentSearchLogo size={24} iconWidth={11} iconHeight={13} />
                        <div className="flex gap-1.5">
                          {[0, 1, 2].map((dot) => (
                            <span
                              key={dot}
                              className="w-2 h-2 rounded-full bg-[#818cf8]"
                              style={{ animation: `agentDot 1.2s ${dot * 0.15}s infinite` }}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </>
                )}
                <div ref={chatEndRef} />
              </div>
            )}

            <div
              className="pt-1"
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  event.stopPropagation();
                  void submitQuestion();
                }
              }}
            >
              <div
                className="flex items-center gap-2 rounded-[16px] px-3 py-2.5 border"
                style={{ background: 'rgba(255,255,255,0.03)', borderColor: 'rgba(255,255,255,0.08)' }}
              >
                <Search size={16} className="text-zinc-500 shrink-0" />
                <input
                  type="text"
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  placeholder={inputPlaceholder}
                  className="flex-1 bg-transparent text-[13px] text-white placeholder:text-zinc-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleVoicePrompt}
                  className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${isListening ? 'text-blue-400 border-blue-400/40 bg-blue-500/10' : 'text-zinc-400 border-white/10 bg-white/5 hover:text-white'}`}
                  aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
                >
                  {isListening ? <Volume2 size={15} /> : <Mic size={15} />}
                </button>
                <button
                  type="button"
                  onClick={() => { void submitQuestion(); }}
                  disabled={isPreparingResponse || draft.trim().length === 0}
                  className="px-3 py-2 rounded-full text-[12px] font-medium whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ background: 'rgba(86,39,255,0.2)', border: '1px solid rgba(129,140,248,0.24)', color: '#e9d5ff' }}
                >
                  Ask
                </button>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}

// ─── METADATA SUBTITLE (Joules · sales / Joules/run · uses) ─────────────────────
function getMetaSubtitle(item: SearchResult): React.ReactNode | null {
  // Products
  if (item._collection === 'products') {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <div style={{ display: 'flex', alignItems: 'center', color: '#fbbf24', fontWeight: 500 }}>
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
          <div style={{ display: 'flex', alignItems: 'center', color: '#fbbf24', fontWeight: 500 }}>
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
        <div className="text-gray-300 font-medium text-xs uppercase tracking-widest">How-To Guide</div>
      </div>
      <div className="text-white font-medium text-[15px] mb-3">{item.title}</div>
      <div className="flex flex-col gap-2 mb-4">
        {steps.map((stepObj, i) => (
          <div key={i} className="flex gap-3 items-start">
            <div className="w-5 h-5 rounded bg-white/10 border border-white/10 flex items-center justify-center text-[11px] text-gray-300 font-medium flex-shrink-0 mt-0.5">{i + 1}</div>
            <div className="text-gray-400 text-[13px] leading-relaxed">{stepObj.stepText}</div>
          </div>
        ))}
      </div>

      {item.actionLinks && item.actionLinks.length > 0 && (
        <div className="flex gap-2 flex-wrap">
          {item.actionLinks.map((link, idx) => (
            <Link key={idx} href={link.href} target="_blank" rel="noopener noreferrer"
              className="px-4 py-1.5 bg-white text-black rounded-full text-xs font-medium hover:bg-gray-200 transition-colors">
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── AGENT STEP TYPE ────────────────────────────────────────────────────────
type AgentStep = {
  number: number;
  icon: string;
  iconColor: string;
  iconBg: string;
  title: string;
  desc: string;
  primaryBtn: { label: string; href: string };
  secondaryBtn: { label: string; href: string } | null;
};

// ─── AGENTIC ANSWER CARD ─────────────────────────────────────────────────────
function AgentCard({ query, results, onChipClick, onLoadingChange, onResultsFound, navMap, debounceMs = 80, showFilters = true, roleContext = null }: { query: string; results: SearchResult[]; onChipClick: (q: string) => void; onLoadingChange?: (loading: boolean) => void; onResultsFound?: (found: boolean) => void; navMap?: any[]; debounceMs?: number; showFilters?: boolean; roleContext?: OnboardingRoleKey | null }) {
  const user = useUser();
  const isMobileView = getDeviceType() === 'mobile';
  const isSimpleSearchView = showFilters && !roleContext;
  const useCompactMobileFonts = isMobileView && isSimpleSearchView;

  const { messages, isLoading, append, setMessages } = useChat({
    api: '/api/search/agent',
    body: { results, deviceType: 'desktop', isLoggedIn: !!user },
  });

  // Track previous query so we only re-run when query truly changes
  const prevQueryRef = React.useRef('');
  const debounceTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);

  // ── STEP ICON RENDERER (platform-accurate icons) ──────────────────────────
  const renderStepIcon = (step: AgentStep) => {
    // Special: Joule → actual coin logo
    if (step.icon === 'Joule') {
      return (
        <div style={{ 
          width: 34, 
          height: 34, 
          borderRadius: 10, 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          flexShrink: 0, 
          marginTop: 2, 
          background: step.iconBg || 'rgba(251,191,36,0.1)',
        }}>
          <Image
            src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
            alt="Joules"
            width={20}
            height={20}
            style={{ objectFit: 'contain' }}
          />
        </div>
      );
    }
    // Special: Profile → user's actual profile image if available
    if (step.icon === 'Profile') {
      const profileUrl = (user as any)?.profileImage?.url;
      return (
        <div style={{ width: 34, height: 34, borderRadius: 10, flexShrink: 0, marginTop: 2, overflow: 'hidden', background: step.iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {profileUrl ? (
            <Image src={profileUrl} alt="Profile" width={34} height={34} style={{ objectFit: 'cover', width: '100%', height: '100%' }} />
          ) : (
            <UserIcon size={18} color={step.iconColor} strokeWidth={2} />
          )}
        </div>
      );
    }
    // All other icons: look up in ICON_MAP (sidebar + generic icons)
    const IconComponent = ICON_MAP[step.icon] || Zap;
    return (
      <div style={{ width: 34, height: 34, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2, background: step.iconBg }}>
        <IconComponent size={18} color={step.iconColor} strokeWidth={2} />
      </div>
    );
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
      const pageDirectory = Array.isArray(navMap) ? navMap.map(n => ({
        path: n.href,
        label: n.label,
        emoji: n.emoji,
        keywords: Array.isArray(n.keywords) ? n.keywords.join(', ') : '',
        description: n.description,
        requiresLogin: !!n.requiresLogin
      })) : [];

      append(
        { role: 'user', content: query },
        { body: { query, results, deviceType: getDeviceType(), isLoggedIn: !!user, pageDirectory } }
      );
    }, debounceMs);

    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
    };
  }, [query, debounceMs]);

  // Parse structured JSON from the last assistant message
  const lastAssistantMessage = [...messages].reverse().find(m => m.role === 'assistant');
  let parsed: {
    answer?: string;
    responseMode?: string;
    steps?: AgentStep[];
    actionButton?: { label: string; href: string };
    topItems?: { id: string; title: string; reason: string; url?: string; image?: string; uiDisplayType?: string; price?: number; coinsPerRun?: number }[];
    suggestedSearches?: string[];
    suggestedFilters?: string[];
    promptSuggestion?: string | null;
  } = {};

  // Extract tool results from the message history to enrich topItems
  const toolResults = messages.flatMap(m =>
    (m as any).toolInvocations?.flatMap((inv: any) =>
      inv.state === 'result' && inv.result?.items ? inv.result.items : []
    ) || []
  );

  if (lastAssistantMessage?.content) {
    const content = lastAssistantMessage.content;
    try {
      // Efficient JSON extraction without greedy backtracking
      let raw = content;
      const codeBlockStart = content.indexOf('```json');
      const codeBlockEnd = content.lastIndexOf('```');
      
      if (codeBlockStart !== -1 && codeBlockEnd > codeBlockStart) {
        raw = content.substring(codeBlockStart + 7, codeBlockEnd);
      } else {
        const firstBrace = content.indexOf('{');
        const lastBrace = content.lastIndexOf('}');
        if (firstBrace !== -1 && lastBrace > firstBrace) {
          raw = content.substring(firstBrace, lastBrace + 1);
        }
      }

      parsed = JSON.parse(raw.trim());

      if (parsed.topItems) {
        parsed.topItems = parsed.topItems.map(item => {
          const matchedResult = toolResults.find((r: any) => r.id === item.id) || results.find(r => r.id === item.id);
          return {
            ...matchedResult,
            ...item,
            description: item.reason || matchedResult?.description,
            url: matchedResult?.url || item.url || '#',
          };
        });
      }

      if (onResultsFound) {
        const hasValidAnswer = !!(parsed.answer && parsed.answer.length > 10);
        const hasItems = parsed.topItems && parsed.topItems.length > 0;
        if (hasValidAnswer || hasItems) onResultsFound(true);
      }
    } catch {
      // still streaming
    }
  }

  let answer = typeof parsed.answer === 'string' ? parsed.answer : '';
  if (!answer && lastAssistantMessage) {
    const text = lastAssistantMessage.content;
    const partialMatch = text.match(/"answer"\s*:\s*"((?:[^"\\]|\\.)*)/);
    if (partialMatch) {
      answer = partialMatch[1].replace(/\\n/g, '\n').replace(/\\"/g, '"');
    } else if (!text.includes('{') && !text.includes('```')) {
      answer = text;
    }
  }

  let actionButton = parsed.actionButton;
  if (!actionButton && lastAssistantMessage) {
    const text = lastAssistantMessage.content;
    const btnMatch = text.match(/"actionButton"\s*:\s*{\s*"label"\s*:\s*"((?:[^"\\]|\\.)*)",\s*"href"\s*:\s*"((?:[^"\\]|\\.)*)"/);
    if (btnMatch) actionButton = { label: btnMatch[1], href: btnMatch[2] };
  }

  // If prompt is suggested, override the main action button to avoid duplication of "Open AI Chat"
  if (parsed.promptSuggestion && actionButton && actionButton.label.toLowerCase().includes('open ai chat')) {
    actionButton = {
      label: "Explore Generate Section",
      href: "/generate/ai-chat"
    };
  }

  const items = parsed.topItems || [];
  const suggestions = parsed.suggestedSearches || [];
  const roleAwarePlatformCards = useMemo(() => buildRoleAwarePlatformCards(roleContext, results), [roleContext, results]);
  const searchAwarePlatformCards = useMemo(() => roleContext ? [] : buildSearchAwarePlatformCards(query, results), [roleContext, query, results]);
  const contextualPlatformCards = useMemo(() => roleContext ? roleAwarePlatformCards : searchAwarePlatformCards, [roleContext, roleAwarePlatformCards, searchAwarePlatformCards]);
  const availableSectionTitle = roleContext
    ? `Best for ${ONBOARDING_ROLE_CONFIG[roleContext].label}`
    : 'Available on RentPrompts';
  
  // ─── CONTEXT-AWARE FILTERS ───
  const lowQuery = query.toLowerCase();
  let contextFilters: string[] = [];
  const isBounty = lowQuery.includes('bounty') || lowQuery.includes('hire');
  const isProduct = lowQuery.includes('product') || lowQuery.includes('prompt') || lowQuery.includes('asset');
  const isCourse = lowQuery.includes('course') || lowQuery.includes('learn') || lowQuery.includes('academy');
  const isBlog = lowQuery.includes('blog') || lowQuery.includes('article');
  const isApp = lowQuery.includes('rapp') || lowQuery.includes('ai app') || lowQuery.includes('app');

  if (isApp) contextFilters.push('AI Apps only', 'Rapps only', 'Free only');
  if (isProduct) contextFilters.push('Digital assets only', 'Prompts only', 'Free only');
  if (isCourse) contextFilters.push('Courses only', 'Academy only', 'Free only');
  if (isBlog) contextFilters.push('Blogs only', 'Articles only');
  if (isBounty) contextFilters.push('Bounties only', 'Hire only');

  // Merge and deduplicate, ensuring bounty-related queries never show "Free only"
  const baseFilters = parsed.suggestedFilters || [];
  const mergedFilters = Array.from(new Set([...baseFilters, ...contextFilters]));
  const suggestedFilters = isBounty ? mergedFilters.filter(f => !/free/i.test(f)) : mergedFilters;

  const agentSteps: AgentStep[] = parsed.steps || [];
  const responseMode = parsed.responseMode || (agentSteps.length > 0 ? 'guide' : items.length > 0 ? 'results' : 'noResults');

  return (
    <div
      style={{
        background: 'rgba(255,255,255,0.02)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: 22,
        overflow: 'hidden',
        marginBottom: 8,
        WebkitTextSizeAdjust: useCompactMobileFonts ? 'none' : undefined,
        textSizeAdjust: useCompactMobileFonts ? 'none' : undefined,
      }}
    >

      {/* ── HEADER ── */}
      <div style={{ padding: '16px 18px 14px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: answer ? 9 : 0 }}>
          <AgentSearchLogo
            size={useCompactMobileFonts ? 24 : 34}
            iconWidth={useCompactMobileFonts ? 12 : 17}
            iconHeight={useCompactMobileFonts ? 14 : 19}
          />
          {isLoading && (
            <div style={{ display: 'flex', gap: 3, alignItems: 'center' }}>
              {[0, 0.2, 0.4].map((delay, i) => (
                <span key={i} style={{ width: 4, height: 4, borderRadius: '50%', background: '#5627ff', display: 'inline-block', animation: `agentDot 1.2s ${delay}s infinite` }} />
              ))}
            </div>
          )}
        </div>

        {answer ? (
          <div style={{ fontSize: useCompactMobileFonts ? 15 : isMobileView ? 11 : 15, fontWeight: 500, color: '#f4f4f5', lineHeight: useCompactMobileFonts ? 1.45 : isMobileView ? 1.5 : 1.4, marginBottom: 5, fontFamily: 'inherit', display: 'block' }}>
            {answer}
            {isLoading && agentSteps.length === 0 && (
              <span style={{ display: 'inline-block', width: 2, height: '1em', background: '#818cf8', marginLeft: 2, borderRadius: 2, verticalAlign: 'text-bottom', animation: 'cursorBlink 1s ease-in-out infinite' }} />
            )}
          </div>
        ) : null}

        {answer && responseMode !== 'noResults' && (
          <div style={{ fontSize: useCompactMobileFonts ? 10 : isMobileView ? 10 : 13, color: '#52525b', lineHeight: 1.45, fontFamily: 'inherit' }}>
            {agentSteps.length > 0
              ? `${agentSteps.length} steps · follow the guide below.`
              : responseMode === 'results'
              ? `${items.length} result${items.length !== 1 ? 's' : ''} found for your search.`
              : "Here's what you need to know."}
          </div>
        )}
      </div>

      {/* ── STEP CARDS ── */}
      {agentSteps.length > 0 && (
        <div style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 8 }}>
          {agentSteps.map((step, idx) => {
            const isLast = idx === agentSteps.length - 1;
            return (
              <div key={step.number}
                style={{ display: 'flex', gap: 12, padding: '13px 14px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, alignItems: 'flex-start', animation: `stepSlideUp 0.35s ease ${idx * 0.08}s both` }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, flexShrink: 0 }}>
                  <div style={{ width: 24, height: 24, borderRadius: '50%', background: '#1c1c1f', border: '1px solid #3f3f46', color: '#71717a', fontSize: 11, fontWeight: 500, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {step.number}
                  </div>
                  {!isLast && <div style={{ width: 1, background: '#1f1f22', flex: 1, minHeight: 14 }} />}
                </div>
                {renderStepIcon(step)}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: useCompactMobileFonts ? 12 : isMobileView ? 12 : 13, fontWeight: 400, color: '#e4e4e7', marginBottom: 3, lineHeight: 1.35, fontFamily: 'inherit' }}>{step.title}</div>
                  <p style={{ fontSize: useCompactMobileFonts ? 12 : isMobileView ? 10 : 12, color: '#52525b', lineHeight: 1.55, marginBottom: (step.primaryBtn || step.secondaryBtn) ? 10 : 0 }}>{step.desc}</p>
                  {(step.primaryBtn || step.secondaryBtn) && (
                    <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
                      {step.primaryBtn && (
                        <Link href={step.primaryBtn.href} target="_blank" rel="noopener noreferrer"
                          style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: isMobileView ? '6px 12px' : '7px 15px', background: '#fff', color: '#000', fontSize: isMobileView ? 11 : 12, fontWeight: 500, borderRadius: 99, textDecoration: 'none', boxShadow: '0 2px 10px rgba(255,255,255,0.1)' }}>
                          {step.primaryBtn.label}
                        </Link>
                      )}
                      {step.secondaryBtn && (
                        <Link href={step.secondaryBtn.href} target="_blank" rel="noopener noreferrer"
                          style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: isMobileView ? '6px 12px' : '7px 14px', background: 'rgba(255,255,255,0.07)', color: '#a1a1aa', fontSize: isMobileView ? 11 : 12, fontWeight: 500, borderRadius: 99, border: '1px solid rgba(255,255,255,0.1)', textDecoration: 'none' }}>
                          {step.secondaryBtn.label}
                        </Link>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── NO RESULTS BANNER ── */}
      {!isLoading && parsed.responseMode === 'noResults' && agentSteps.length === 0 && items.length === 0 && (
        <div style={{ margin: '14px 16px 14px', padding: 14, background: 'rgba(251,191,36,.06)', border: '1px solid rgba(251,191,36,.16)', borderRadius: 14, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: 1 }}>
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          <div>
            <div style={{ fontSize: isMobileView ? 12 : 13, fontWeight: 400, color: '#fbbf24', marginBottom: 3 }}>Start creating this right now</div>
            <div style={{ fontSize: isMobileView ? 11 : 12, color: '#52525b', lineHeight: 1.5 }}>Use AI Chat + the ready prompt below — generate → list on Marketplace → earn 70%.</div>
          </div>
        </div>
      )}

      {/* ── PROMPT SUGGESTION ── */}
      {!isLoading && parsed.promptSuggestion && (
        <div style={{ margin: '0 16px 14px', padding: '13px 14px', background: 'rgba(129,140,248,.07)', border: '1px solid rgba(129,140,248,.2)', borderRadius: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: 10, fontWeight: 500, color: '#818cf8', letterSpacing: '0.07em', textTransform: 'uppercase' as const }}>Suggested Prompt</span>
            <button
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); navigator.clipboard.writeText(parsed.promptSuggestion || ''); toast.success('Prompt copied!'); }}
              style={{ display: 'flex', alignItems: 'center', gap: 4, padding: isMobileView ? '0' : '4px 10px', background: isMobileView ? 'transparent' : 'rgba(129,140,248,.15)', border: isMobileView ? 'none' : '1px solid rgba(129,140,248,.25)', borderRadius: isMobileView ? 0 : 7, color: '#818cf8', fontSize: 10, fontWeight: 500, cursor: 'pointer', boxShadow: 'none' }}>
              <Copy size={10} /> Copy
            </button>
          </div>
          <p style={{ fontSize: isMobileView ? 11 : 13, color: '#c7d2fe', fontStyle: 'italic', lineHeight: 1.6, margin: '0 0 10px' }}>
            &quot;{parsed.promptSuggestion}&quot;
          </p>
          <div style={{ marginTop: 12 }}>
            <Link href={`/generate/ai-chat?prompt=${encodeURIComponent(parsed.promptSuggestion || '')}&type=text`} target="_blank" rel="noopener noreferrer"
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, background: '#fff', color: '#000', padding: isMobileView ? '9px 16px' : '10px 20px', borderRadius: 12, fontSize: isMobileView ? 12 : 13, fontWeight: 500, textDecoration: 'none', boxShadow: '0 4px 12px rgba(255,255,255,0.1)', transition: 'transform 0.2s ease' }}>
              Open AI Chat <ChevronRight size={14} color="#000" />
            </Link>
            <div style={{ marginTop: 8, fontSize: 10.5, color: '#818cf8', textAlign: 'center', opacity: 0.8 }}>
              Generate → List on Marketplace → Earn 70%
            </div>
          </div>
        </div>
      )}

      {/* ── MARKETPLACE CHIPS — guide mode: from search results ── */}
      {!isLoading && agentSteps.length > 0 && (() => {
        if (contextualPlatformCards.length > 0) {
          return (
            <>
              <div style={{ height: 1, background: 'rgba(255,255,255,0.05)' }} />
              <div style={{ padding: '12px 16px 14px' }}>
                <div style={{ fontSize: 11, fontWeight: 400, color: '#fff', letterSpacing: '0.06em', textTransform: 'uppercase' as const, marginBottom: 8, opacity: 0.9 }}>{availableSectionTitle}</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 7 }}>
                  {contextualPlatformCards.slice(0, 20).map((item) => (
                    <a
                      key={item.id}
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ padding: '10px 12px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 13, textDecoration: 'none', display: 'block', minWidth: 0, overflow: 'hidden' }}
                    >
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.title || ''}
                          width={28}
                          height={28}
                          style={{ borderRadius: 6, objectFit: 'cover', display: 'block', marginBottom: 6 }}
                          onError={(e) => { (e.currentTarget as HTMLElement).style.display = 'none'; }}
                        />
                      ) : (
                        <div style={{ marginBottom: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', width: 28, height: 28, background: 'rgba(129,140,248,0.1)', borderRadius: 8 }}>
                          {renderPlatformIcon(item.icon, item.emoji, 16)}
                        </div>
                      )}
                      <div style={{ fontSize: 12, fontWeight: 400, color: '#d4d4d8', marginBottom: 4, lineHeight: 1.4, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', wordBreak: 'break-word' }}>{item.title}</div>
                      <div style={{ fontSize: 11, color: '#71717a', lineHeight: 1.5, marginBottom: 6, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', wordBreak: 'break-word' }}>{item.reason}</div>
                      <div style={{ fontSize: 10, color: '#52525b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.meta}</div>
                    </a>
                  ))}
                </div>
              </div>
            </>
          );
        }

        const chips = results.filter(r => r.type !== 'navigation' && r._collection !== 'search-concepts' && r._collection !== 'how-to-guides');
        if (chips.length === 0) return null;
        return (
          <>
            <div style={{ height: 1, background: 'rgba(255,255,255,0.05)' }} />
            <div style={{ padding: '12px 16px 14px' }}>
              <div style={{ fontSize: 11, fontWeight: 400, color: '#fff', letterSpacing: '0.06em', textTransform: 'uppercase' as const, marginBottom: 8, opacity: 0.9 }}>Available on RentPrompts</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 7 }}>
                {chips.slice(0, 20).map((item) => {
                  const col = item._collection || '';
                  const emoji = /blog/i.test(col) ? '📝' : /rapp/i.test(col) ? '🤖' : /course/i.test(col) ? '🎓' : /bounty/i.test(col) ? '🎯' : /user/i.test(col) ? '👤' : '📄';
                  const metaParts: string[] = [];
                  if (col === 'products') {
                    metaParts.push(item.price === 0 ? 'Free' : `${item.price} Joules`);
                    if (item.salesCount) metaParts.push(`${item.salesCount} sales`);
                  } else if (col === 'rapps') {
                    if (item.coinsPerRun) metaParts.push(`${item.coinsPerRun} Joules/run`);
                    if (item.usesCount) metaParts.push(`${item.usesCount >= 1000 ? `${(item.usesCount / 1000).toFixed(1)}k` : item.usesCount} uses`);
                  } else if (item.uiDisplayType) {
                    metaParts.push(item.uiDisplayType);
                  }
                  return (
                    <a key={item.id} href={item.url} target="_blank" rel="noopener noreferrer"
                      style={{ padding: '10px 12px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 13, textDecoration: 'none', display: 'block', minWidth: 0, overflow: 'hidden' }}>
                      {item.image ? (
                        <Image src={item.image} alt={item.title || ''} width={28} height={28}
                          style={{ borderRadius: 6, objectFit: 'cover', display: 'block', marginBottom: 6 }}
                          onError={(e) => { (e.currentTarget as HTMLElement).style.display = 'none'; }}
                        />
                      ) : (
                        <div style={{ marginBottom: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', width: 28, height: 28, background: 'rgba(129,140,248,0.1)', borderRadius: 8 }}>
                          {renderPlatformIcon(getCollectionIcon(item._collection || '').icon, undefined, 16)}
                        </div>
                      )}
                      <div style={{ fontSize: 12, fontWeight: 400, color: '#d4d4d8', marginBottom: 3, lineHeight: 1.4, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', wordBreak: 'break-word' }}>{item.title}</div>
                      <div style={{ fontSize: 11, color: '#3f3f46' }}>{metaParts.join(' · ')}</div>
                    </a>
                  );
                })}
              </div>
            </div>
          </>
        );
      })()}

      {/* ── ITEMS LIST — results mode: AI-selected with thumbnails ── */}
      {!isLoading && agentSteps.length === 0 && (items.length > 0 || roleAwarePlatformCards.length > 0) && (
        <>
          <div style={{ height: 1, background: 'rgba(255,255,255,0.05)' }} />
          <div style={{ padding: '12px 16px 14px' }}>
            <div style={{ fontSize: 11, fontWeight: 400, color: '#fff', letterSpacing: '0.06em', textTransform: 'uppercase' as const, marginBottom: 8, opacity: 0.9 }}>{availableSectionTitle}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {(roleAwarePlatformCards.length > 0 ? roleAwarePlatformCards : items.slice(0, 20)).map((item: any) => {
                if (roleAwarePlatformCards.length > 0) {
                  return (
                    <a
                      key={item.id}
                      href={item.url || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ display: 'flex', gap: 10, padding: '10px 12px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 13, textDecoration: 'none', alignItems: 'center' }}
                    >
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.title || ''}
                          width={38}
                          height={38}
                          style={{ borderRadius: 8, objectFit: 'cover', flexShrink: 0 }}
                          onError={(e) => { (e.currentTarget as HTMLElement).style.display = 'none'; }}
                        />
                      ) : (
                        <div style={{ width: 38, height: 38, borderRadius: 8, background: 'rgba(129,140,248,0.08)', border: '1px solid rgba(129,140,248,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          {renderPlatformIcon(item.icon || (item._collection ? getCollectionIcon(item._collection).icon : undefined), item.emoji, 20)}
                        </div>
                      )}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 12, fontWeight: 400, color: '#d4d4d8', marginBottom: 2 }}>{item.title}</div>
                        <div style={{ fontSize: 11, color: '#52525b', lineHeight: 1.5 }}>{item.reason}</div>
                      </div>
                      {item.badge && (
                        <span style={{ fontSize: 9, fontWeight: 500, padding: '2px 7px', borderRadius: 4, background: 'rgba(86,39,255,.2)', color: '#818cf8', border: '1px solid rgba(86,39,255,.2)', textTransform: 'uppercase' as const, letterSpacing: '0.04em', flexShrink: 0 }}>
                          {item.badge}
                        </span>
                      )}
                    </a>
                  );
                }

                const fullItem = results.find(r => r.id === item.id) || item;
                const img = (fullItem as SearchResult).image || item.image;
                const type = (fullItem as SearchResult).uiDisplayType || item.type || '';
                const col = (fullItem as SearchResult)._collection || '';
                const fallbackEmoji = /blog/i.test(col) ? '📝' : /rapp/i.test(col) ? '🤖' : /course/i.test(col) ? '🎓' : /bounty/i.test(col) ? '🎯' : /user/i.test(col) ? '👤' : '📄';
                return (
                  <a key={item.id} href={(fullItem as SearchResult).url || item.url || '#'} target="_blank" rel="noopener noreferrer"
                    style={{ display: 'flex', gap: 10, padding: '10px 12px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 13, textDecoration: 'none', alignItems: 'center' }}>
                    {img ? (
                      <Image src={img} alt={item.title || ''} width={38} height={38}
                        style={{ borderRadius: 8, objectFit: 'cover', flexShrink: 0 }}
                        onError={(e) => { (e.currentTarget as HTMLElement).style.display = 'none'; }}
                      />
                    ) : (
                      <div style={{ width: 38, height: 38, borderRadius: 8, background: '#1c1c1f', border: '1px solid #27272a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>
                        {fallbackEmoji}
                      </div>
                    )}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 12, fontWeight: 400, color: '#d4d4d8', marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.title}</div>
                      <div style={{ fontSize: 11, color: '#52525b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.reason || type}</div>
                    </div>
                    {type && (
                      <span style={{ fontSize: 9, fontWeight: 500, padding: '2px 7px', borderRadius: 4, background: 'rgba(86,39,255,.2)', color: '#818cf8', border: '1px solid rgba(86,39,255,.2)', textTransform: 'uppercase' as const, letterSpacing: '0.04em', flexShrink: 0 }}>
                        {type}
                      </span>
                    )}
                  </a>
                );
              })}
            </div>
          </div>
        </>
      )}

      {/* ── MAIN ACTION BUTTON ── */}
      {!isLoading && actionButton?.href && actionButton?.label && (
        <>
          <div style={{ height: 1, background: 'rgba(255,255,255,0.05)' }} />
          <div style={{ padding: '12px 16px' }}>
            <Link href={actionButton.href} target="_blank" rel="noopener noreferrer"
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, background: '#fff', color: '#000', padding: '10px 20px', borderRadius: 99, fontSize: 13, fontWeight: 500, textDecoration: 'none', boxShadow: '0 2px 12px rgba(255,255,255,0.15)' }}>
              {actionButton.label} <ChevronRight size={13} color="#000" />
            </Link>
          </div>
        </>
      )}

      {/* ── SUGGESTED FILTERS ── */}
      {!isLoading && answer.trim().length > 0 && showFilters && suggestedFilters.length > 0 && (
        <>
          <div style={{ height: 1, background: 'rgba(255,255,255,0.05)' }} />
          <div style={{ padding: '10px 16px', display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: 11, color: '#fff' }}>Filter:</span>
            {suggestedFilters.map((f, fi) => (
              <button key={fi} type="button" onClick={() => onChipClick(f)}
                style={{ padding: isMobileView ? '3px 9px' : '5px 12px', minHeight: isMobileView ? 24 : undefined, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 99, color: '#71717a', fontSize: isMobileView ? 10 : 12, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit' }}>
                {f}
              </button>
            ))}
          </div>
        </>
      )}

      {/* ── SUGGESTED SEARCHES ── */}
      {!isLoading && suggestions.length > 0 && (
        <>
          <div style={{ height: 1, background: 'rgba(255,255,255,0.05)' }} />
          <div style={{ padding: '12px 16px', display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: 11, color: '#fff' }}>Try also:</span>
            {suggestions.map((s, si) => (
              <button key={si} type="button" onClick={() => onChipClick(s)}
                style={{ padding: isMobileView ? '3px 9px' : '5px 12px', minHeight: isMobileView ? 24 : undefined, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 99, color: '#71717a', fontSize: isMobileView ? 10 : 12, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit' }}>
                {s}
              </button>
            ))}
          </div>
        </>
      )}

    </div>
  );
}

// ─── TYPO CORRECTION CARD ────────────────────────────────────────────────────
function TypoCard({ original, correction, onAccept }: { original: string; correction: string; onAccept: (c: string) => void }) {
  return (
    <div className="mx-2 mt-2 px-4 py-3 bg-white/5 border border-white/5 rounded-[16px] backdrop-blur-md">
      <div className="text-[12px] text-gray-400 mb-2">
        No exact match for <strong className="text-white">&quot;{original}&quot;</strong>. Showing results for:
      </div>
      <div className="flex gap-2 flex-wrap">
        <button onClick={() => onAccept(correction)}
          className="bg-blue-500 text-white text-[12px] font-medium px-4 py-1.5 rounded-full hover:bg-blue-400 transition-colors">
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
        <div className="text-gray-300 font-medium text-[13px] tracking-wide">Search Tips</div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        {SEARCH_GUIDE_SECTIONS.map((sec, i) => (
          <Link key={sec.href} href={sec.href}
            onClick={(e) => handleLinkClick(e, sec)}
            target="_blank" rel="noopener noreferrer"
            className="flex items-center md:items-start gap-3 p-3 bg-white/[0.03] md:bg-black/20 hover:bg-white/[0.08] md:hover:bg-black/40 border border-white/5 rounded-xl text-decoration-none transition-all group">
            <span className="text-[18px] md:text-[16px] flex-shrink-0 opacity-90 md:opacity-80 group-hover:scale-110 md:group-hover:scale-100 transition-transform">{sec.emoji}</span>
            <div className="flex-1 min-w-0">
              <div className="text-[11px] font-medium text-gray-300 mb-0.5 md:mb-1 tracking-wider uppercase">{sec.label}</div>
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
  const isWhite = label === 'Navigation' || label === 'Quick Links' || label === 'Available on RentPrompts';
  return (
    <div className={`px-4 py-3 text-[13px] font-medium ${isWhite ? 'text-white opacity-80' : 'text-gray-500'}`}>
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
      style={{ animation: 'filterFadeIn 0.25s ease both' }}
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
        <span className="text-white font-medium text-[13px] sm:text-[15px] block truncate result-title">{item.title}</span>
        {subtitle && (
          <span className="text-gray-500 text-[11px] sm:text-[13px] block truncate result-sub">{subtitle}</span>
        )}
      </div>
      <div className="flex items-center gap-3 flex-shrink-0">
        {item.uiDisplayType && (
          <span className="result-badge" style={{ padding: '2px 8px', borderRadius: '4px', fontSize: '10px', fontWeight: 500, background: badgeStyle.bg, color: badgeStyle.text, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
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
        <div className="w-10 h-10 rounded-full bg-[#5627ff]/10 flex items-center justify-center text-lg flex-shrink-0 text-[#5627ff] font-medium border border-[#5627ff]/20">
          {item.title.slice(0, 1).toUpperCase()}
        </div>
      )}
      <div className="flex-1 min-w-0 pr-4">
        <div className="font-medium text-[15px] block truncate group-hover:text-[#5627ff] transition-colors">@{item.title}</div>
        {item.description && <div className="text-gray-500 text-[13px] block truncate mt-0.5">{item.description}</div>}
      </div>
      <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-[#5627ff] text-[#ffffff] uppercase tracking-wider flex-shrink-0">User</span>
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
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlQuery = searchParams.get('agent-search');

  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  // Handle URL-driven search query
  useEffect(() => {
    if (urlQuery && urlQuery !== query) {
      setQuery(urlQuery);
      setDebouncedQuery(urlQuery);
      setIsDropdownOpen(true);
      
      // Clear the URL parameter after triggering
      const params = new URLSearchParams(searchParams.toString());
      params.delete('agent-search');
      router.replace(`${pathname}${params.toString() ? `?${params.toString()}` : ''}`, { scroll: false });
    }
  }, [urlQuery, pathname, router, searchParams]);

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
  const [cmsPhrases, setCmsPhrases] = useState<string[]>([]);
  const [recommendedOffset, setRecommendedOffset] = useState(0);
  const [recommendedShuffleSeed, setRecommendedShuffleSeed] = useState(0);
  const [quickLinksShuffleSeed, setQuickLinksShuffleSeed] = useState(0);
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
  
  const [deviceType, setDeviceType] = useState<'mobile' | 'tablet' | 'desktop'>('mobile');

  useEffect(() => {
    const updateDevice = () => setDeviceType(getDeviceType());
    updateDevice();
    window.addEventListener('resize', updateDevice);
    return () => window.removeEventListener('resize', updateDevice);
  }, []);

  const [cmsKnowledge, setCmsKnowledge] = useState<any>(null);

  // ─── FETCH CMS KNOWLEDGE ON MOUNT ──────────────────────────────────────────
  useEffect(() => {
    async function loadCms() {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_URL}/api/globals/agent-knowledge`);
        if (res.ok) {
          const data = await res.json();
          setCmsKnowledge(data);
          initializeSearchIntent(data);
          
          if (Array.isArray(data.searchSuggestions)) {
             const activeSuggs = data.searchSuggestions
               .filter((s: any) => s.isActive)
               .map((s: any) => s.phrase);
             if (activeSuggs.length > 0) {
                setTrending(activeSuggs as any);
                setCmsPhrases(activeSuggs);
             }
          }

          if (Array.isArray(data.pageDirectory)) {
            setNavMap(data.pageDirectory.map((page: any) => ({
              keywords: (page.keywords || '').split(',').map((k: string) => k.trim().toLowerCase()),
              href: page.path,
              url: page.path,
              label: page.label,
              emoji: page.emoji || '✨',
              description: page.description || `Quick link to ${page.label}`,
              requiresLogin: !!page.requiresLogin
            })));
          }
        }
      } catch (err) {
        console.error("Failed to fetch search agent CMS knowledge", err);
      }
    }
    loadCms();
  }, []);

  const featureDrivenQuestions = React.useMemo(() => (
    buildFeatureDrivenQuestions(navMap)
  ), [navMap]);

  const randomizedPhrases = React.useMemo(() => {
    const filteredCmsPhrases = cmsPhrases.filter((phrase) => {
      const normalizedPhrase = phrase.toLowerCase();
      return phrase.length <= 58 && PROFESSIONAL_PHRASE_KEYWORDS.some((keyword) => normalizedPhrase.includes(keyword));
    });

    const source =
      featureDrivenQuestions.length >= 6
        ? featureDrivenQuestions
        : [...featureDrivenQuestions, ...filteredCmsPhrases, ...PHRASES];
    const uniqueSource = Array.from(
      new Map(source.map((phrase) => [phrase.trim().toLowerCase(), phrase.trim()])).values()
    );

    const shouldShuffle = recommendedShuffleSeed >= 0;
    return shouldShuffle ? shuffleArray(uniqueSource) : uniqueSource;
  }, [cmsPhrases, featureDrivenQuestions, recommendedShuffleSeed]);

  const randomizedQuickLinks = React.useMemo(() => {
    if (!navMap || navMap.length === 0) return [];
    const uniqueLinks = Array.from(
      new Map(navMap.map((item) => [item.href || item.url, item])).values()
    );
    const shuffled = quickLinksShuffleSeed >= 0 ? shuffleArray(uniqueLinks) : uniqueLinks;
    return deviceType === 'mobile' ? shuffled : shuffled.slice(0, 8);
  }, [navMap, deviceType, quickLinksShuffleSeed]);

  const visibleQuickLinks = React.useMemo(() => {
    return randomizedQuickLinks;
  }, [randomizedQuickLinks]);

  const visibleRecommendedPhrases = React.useMemo(() => {
    if (randomizedPhrases.length === 0) return [];
    const visibleCount = Math.min(5, randomizedPhrases.length);
    const startIndex = recommendedOffset * visibleCount;
    return randomizedPhrases.slice(startIndex, startIndex + visibleCount);
  }, [randomizedPhrases, recommendedOffset]);

  useEffect(() => {
    setRecommendedOffset(0);
  }, [randomizedPhrases]);

  useEffect(() => {
    if (randomizedPhrases.length <= 5) return;

    const visibleCount = Math.min(5, randomizedPhrases.length);
    const totalGroups = Math.ceil(randomizedPhrases.length / visibleCount);

    const rotationTimer = window.setInterval(() => {
      setRecommendedOffset((current) => {
        if (current >= totalGroups - 1) {
          setRecommendedShuffleSeed((seed) => seed + 1);
          return 0;
        }

        return current + 1;
      });
    }, 3000);

    return () => window.clearInterval(rotationTimer);
  }, [randomizedPhrases]);

  useEffect(() => {
    if (deviceType !== 'mobile' || randomizedQuickLinks.length === 0) return;

    const rotationTimer = window.setInterval(() => {
      setQuickLinksShuffleSeed((seed) => seed + 1);
    }, 4500);

    return () => window.clearInterval(rotationTimer);
  }, [deviceType, randomizedQuickLinks.length]);

  const loadNavMap = useCallback(async () => {
    try {
      const r = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/globals/agent-knowledge?t=${Date.now()}`, {
        cache: 'no-store'
      });
      if (!r.ok) throw new Error(`Fetch failed: ${r.status}`);
      const data = await r.json();
      if (data && data.pageDirectory) {
        // Extract CMS-driven search suggestions
        if (Array.isArray(data.searchSuggestions) && data.searchSuggestions.length > 0) {
          const activePhrases = data.searchSuggestions
            .filter((s: any) => s.isActive !== false && s.phrase)
            .map((s: any) => s.phrase as string);
          if (activePhrases.length > 0) setCmsPhrases(activePhrases);
        }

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

      const { results: newResults, hasNextPage: next } = await globalSearch(q, false, 1, 40, false);
      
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
      const { results: moreResults, hasNextPage: next } = await globalSearch(query, false, nextPage, 20, false);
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
              <div className="flex overflow-x-auto gap-1.5 sm:grid sm:grid-cols-3 sm:gap-2 no-scrollbar">
                {navItems.map(item => (
                  <Link key={item.id} href={item.url} onClick={(e) => handleNavClick(e, item)} target="_blank" rel="noopener noreferrer" 
                    style={typeof window !== 'undefined' && window.innerWidth < 640 ? { width: 'calc((100vw - 72px) / 3)', minWidth: 'calc((100vw - 72px) / 3)', maxWidth: 'calc((100vw - 72px) / 3)' } : undefined}
                    className="flex h-[88px] sm:min-w-0 sm:h-[120px] flex-col items-center justify-start gap-1 sm:gap-2 p-1.5 sm:p-3 bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.06] rounded-xl transition-all decoration-transparent text-white group text-center flex-shrink-0 overflow-hidden">
                    <div className="w-9 h-9 sm:w-12 sm:h-12 flex items-center justify-center bg-white/10 rounded-full text-lg sm:text-2xl group-hover:scale-110 transition-transform flex-shrink-0">
                      {item.icon}
                    </div>
                    <div className="min-w-0 w-full flex flex-col items-center gap-0 overflow-hidden">
                      <div className="w-full overflow-hidden text-center">
                        <span
                          className="inline-block sm:text-[12px] font-medium truncate group-hover:text-blue-400 transition-colors uppercase tracking-tight"
                          style={{
                            fontSize: typeof window !== 'undefined' && window.innerWidth < 640 ? '14px' : undefined,
                            transform: typeof window !== 'undefined' && window.innerWidth < 640 ? 'scale(0.72)' : undefined,
                            transformOrigin: 'center top',
                            WebkitTextSizeAdjust: 'none',
                            textSizeAdjust: 'none',
                          }}
                        >
                          {item.title}
                        </span>
                      </div>
                      <p
                        className="mt-0.5 w-full text-[7px] sm:text-[10px] text-gray-400 leading-[1.1] h-[16px] sm:h-[40px] overflow-hidden"
                        style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', textOverflow: 'ellipsis', wordBreak: 'break-word', overflowWrap: 'anywhere' }}
                      >
                        {item.description}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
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
              <div className="flex overflow-x-auto gap-1.5 sm:grid sm:grid-cols-3 sm:gap-2 no-scrollbar">
                {navItems.map(item => (
                  <Link key={item.id} href={item.url} onClick={(e) => handleNavClick(e, item)} target="_blank" rel="noopener noreferrer" 
                    style={typeof window !== 'undefined' && window.innerWidth < 640 ? { width: 'calc((100vw - 72px) / 3)', minWidth: 'calc((100vw - 72px) / 3)', maxWidth: 'calc((100vw - 72px) / 3)' } : undefined}
                    className="flex h-[88px] sm:min-w-0 sm:h-[120px] flex-col items-center justify-start gap-1 sm:gap-2 p-1.5 sm:p-3 bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.06] rounded-xl transition-all decoration-transparent text-white group text-center flex-shrink-0 overflow-hidden">
                    <div className="w-9 h-9 sm:w-12 sm:h-12 flex items-center justify-center bg-white/10 rounded-full text-lg sm:text-2xl group-hover:scale-110 transition-transform flex-shrink-0">
                      {item.icon}
                    </div>
                    <div className="min-w-0 w-full flex flex-col items-center gap-0 overflow-hidden">
                      <div className="w-full overflow-hidden text-center">
                        <span
                          className="inline-block sm:text-[12px] font-medium truncate group-hover:text-blue-400 transition-colors uppercase tracking-tight"
                          style={{
                            fontSize: typeof window !== 'undefined' && window.innerWidth < 640 ? '14px' : undefined,
                            transform: typeof window !== 'undefined' && window.innerWidth < 640 ? 'scale(0.72)' : undefined,
                            transformOrigin: 'center top',
                            WebkitTextSizeAdjust: 'none',
                            textSizeAdjust: 'none',
                          }}
                        >
                          {item.title}
                        </span>
                      </div>
                      <p
                        className="mt-0.5 w-full text-[7px] sm:text-[10px] text-gray-400 leading-[1.1] h-[16px] sm:h-[40px] overflow-hidden"
                        style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', textOverflow: 'ellipsis', wordBreak: 'break-word', overflowWrap: 'anywhere' }}
                      >
                        {item.description}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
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
          <PlatformOnboardingCard />

          {visibleRecommendedPhrases.length > 0 && (
            <div className="mb-4">
              <SectionLabel label="Recommended for you" />
              <div className="recommended-scroll-row mt-2 flex gap-3 overflow-x-auto px-2 pb-2 scroll-smooth no-scrollbar">
                {visibleRecommendedPhrases.map((phrase, i) => (
                  <SuggestedPhraseCard
                    key={`${phrase}-${recommendedOffset}-${i}`}
                    phrase={phrase}
                    onClick={handleChipClick}
                    isMobile={deviceType === 'mobile'}
                  />
                ))}
              </div>
            </div>
          )}

          {deviceType !== 'mobile' && visibleQuickLinks.length > 0 && (
            <div className="mb-4">
              <SectionLabel label="Quick Links" />
              <div
                className={
                  deviceType === 'mobile'
                    ? "flex gap-3 overflow-x-auto px-3 pb-2 scroll-smooth no-scrollbar snap-x snap-mandatory"
                    : "grid grid-cols-3 md:grid-cols-4 gap-x-2 gap-y-6 md:gap-2 px-3 md:px-2"
                }
              >
                {visibleQuickLinks.map(item => (
                  <Link
                    key={item.href}
                    href={item.url || item.href}
                    onClick={(e) => handleNavClick(e, item)}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={deviceType === 'mobile' ? { width: 'calc((100% - 36px) / 4)', minWidth: 'calc((100% - 36px) / 4)' } : undefined}
                    className={deviceType === 'mobile' 
                      ? "group flex min-h-[66px] flex-shrink-0 snap-start flex-col items-center justify-start gap-1 rounded-[14px] border border-white/6 bg-white/[0.03] px-1 py-2 transition-all text-center overflow-hidden"
                      : "group flex min-w-0 flex-col items-center gap-2 rounded-[16px] border border-white/5 bg-[linear-gradient(180deg,rgba(255,255,255,0.05)_0%,rgba(255,255,255,0.02)_100%)] px-2 py-2.5 text-center transition-all hover:border-[#818cf8]/30 hover:bg-white/[0.08]"
                    }
                  >
                    <div className={deviceType === 'mobile'
                      ? "flex h-8 w-8 items-center justify-center rounded-xl border border-white/8 bg-white/5 text-[14px] text-zinc-300 transition-all group-hover:scale-105 group-hover:border-[#818cf8]/30 group-hover:text-[#818cf8]"
                      : "flex h-9 w-9 items-center justify-center rounded-xl border border-white/8 bg-white/5 text-base text-zinc-300 transition-all group-hover:scale-105 group-hover:border-[#818cf8]/30 group-hover:text-white"
                    }>
                      {item.emoji}
                    </div>
                    <div className="w-full min-w-0 overflow-hidden pt-0.5">
                      <h3 className={`${
                        deviceType === 'mobile'
                          ? 'block w-full overflow-hidden text-ellipsis whitespace-nowrap text-[5px] leading-[6px] tracking-tight font-sans'
                          : 'line-clamp-2 text-[11px]'
                      } font-medium text-zinc-400 transition-colors group-hover:text-white`}>
                        {item.label}
                      </h3>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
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
        @keyframes agentDot {
          0%, 80%, 100% { opacity: .2; transform: scale(.8); }
          40% { opacity: 1; transform: scale(1); }
        }
        @keyframes logoSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes logoGlow {
          0%, 100% { opacity: 0.4; transform: scale(0.9); }
          50% { opacity: 0.9; transform: scale(1.1); }
        }
        @keyframes logoShimmer {
          0% { transform: translateX(-100%); }
          60%, 100% { transform: translateX(100%); }
        }
        @keyframes stepSlideUp {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes filterFadeIn {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .recommended-scroll-row {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
        .recommended-scroll-row::-webkit-scrollbar {
          display: none;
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
        } /* end @media (max-width: 768px) */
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
                <div className="absolute inset-0 pointer-events-none text-[17px] font-normal text-white/20 flex items-center search-typed">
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
                className={`text-white bg-transparent w-full focus:outline-none text-[17px] font-normal placeholder-gray-500 transition-colors relative z-10 search-input ${query.trim() && !isLoading ? 'pr-24' : 'pr-12'}`}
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
