"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";

const coinIconUrl = `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`;

// Header Coin Icon JSX helper (decoupled specifically for top row headers)
const HeaderCoinIcon = ({ style = {} }: { style?: React.CSSProperties }) => (
  <span 
    className="coin-inline" 
    style={{ 
      display: "inline-flex", 
      alignItems: "center", 
      justifyContent: "center", 
      width: 14, 
      height: 14, 
      marginLeft: 0, 
      marginRight: 0, 
      verticalAlign: "-1px", 
      filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.35))", 
      transform: "translateY(0.5px)", 
      ...style 
    }}
  >
    <img 
      src={coinIconUrl} 
      alt="Joules coin" 
      style={{ 
        width: "100%", 
        height: "100%", 
        objectFit: "contain", 
        transform: "rotate(-12deg)", 
        display: "inline-block" 
      }} 
    />
  </span>
);

// Body Coin Icon JSX helper (specifically for body columns/rows)
const CoinIcon = ({ className = "coin-inline", style = {} }: { className?: string; style?: React.CSSProperties }) => (
  <span 
    className={className} 
    style={{ 
      display: "inline-flex", 
      alignItems: "center", 
      justifyContent: "center", 
      width: 11, 
      height: 11, 
      margin: "0 1px", 
      verticalAlign: "-1px", 
      filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.35))", 
      transform: "translateY(0.3px)", 
      ...style 
    }}
  >
    <img 
      src={coinIconUrl} 
      alt="Joules coin" 
      style={{ 
        width: "100%", 
        height: "100%", 
        objectFit: "contain", 
        transform: "rotate(-12deg)", 
        display: "inline-block" 
      }} 
    />
  </span>
);

interface ModelItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  type: "text" | "image" | "audio" | "video" | "vision";
  cost: number;
  commision: number;
  costPerSecond?: number;
  isFeatured?: boolean;
}

interface StaticRow {
  name: string;
  description: string;
  cost: string;
  freeVal: string;
  starterVal: (coins: number) => string;
  creatorVal: (coins: number) => string;
  enterpriseVal: (coins: number) => string;
}

// Full set of fallback models exactly matching standard prices
const DEFAULT_MODELS: ModelItem[] = [
  // TEXT MODELS
  { id: "llama3-3", name: "LLAMA3.3-70B", slug: "llama3-3-70b", description: "Meta's open-source flagship", type: "text", cost: 0.35, commision: 0 },
  { id: "llama4-mav", name: "meta/llama-4-maverick-instruct", slug: "llama-4-maverick", description: "Llama 4 Maverick", type: "text", cost: 0.49, commision: 0 },
  { id: "gpt-4o-mini", name: "openai-gp4omini", slug: "gpt-4o-mini", description: "GPT-4o Mini – fast & affordable", type: "text", cost: 0.5, commision: 0 },
  { id: "gpt-4.1-nano", name: "gpt-4.1-nano", slug: "gpt-4.1-nano", description: "OpenAI's lightest model", type: "text", cost: 0.63, commision: 0 },
  { id: "gemma2", name: "gemma2-9b-it", slug: "gemma2-9b", description: "Google Gemma 2 – 9B", type: "text", cost: 0.8, commision: 0 },
  { id: "qwen2.5", name: "qwen-2.5-32b", slug: "qwen-2.5-32b", description: "Alibaba Qwen 2.5 – 32B", type: "text", cost: 0.8, commision: 0 },
  { id: "deepseek-r1", name: "DeepSeek-R1", slug: "deepseek-r1", description: "DeepSeek reasoning model", type: "text", cost: 0.8, commision: 0 },
  { id: "kimi-k2", name: "kimi-k2-thinking", slug: "kimi-k2", description: "Moonshot AI – K2 Thinking", type: "text", cost: 1.09, commision: 0 },
  { id: "gpt-4o", name: "GPT-4o", slug: "gpt-4o", description: "OpenAI GPT-4o flagship", type: "text", cost: 1.09, commision: 0 },
  { id: "gpt-4.1-mini", name: "gpt-4.1-mini", slug: "gpt-4.1-mini", description: "GPT-4.1 Mini", type: "text", cost: 1.69, commision: 0 },
  { id: "o3-mini", name: "o3-mini", slug: "o3-mini", description: "OpenAI o3 reasoning – mini", type: "text", cost: 3.29, commision: 0 },
  { id: "o4-mini", name: "o4-mini", slug: "o4-mini", description: "OpenAI o4 reasoning – mini", type: "text", cost: 6.0, commision: 0 },
  { id: "gpt-5.1", name: "gpt-5.1", slug: "gpt-5.1", description: "OpenAI GPT-5.1 flagship", type: "text", cost: 8.0, commision: 0 },
  { id: "grok-4", name: "Grok-4", slug: "grok-4", description: "xAI Grok-4 – most powerful", type: "text", cost: 20.4, commision: 0 },

  // IMAGE MODELS
  { id: "ddcolor", name: "ddcolor", slug: "ddcolor", description: "AI Image Colorization", type: "image", cost: 0.37, commision: 0 },
  { id: "birefnet", name: "birefnet", slug: "birefnet", description: "Background Removal", type: "image", cost: 0.41, commision: 0 },
  { id: "flux-schnell", name: "FLUX-SCHNELL", slug: "flux-schnell", description: "Black Forest Labs – fast generation", type: "image", cost: 0.5, commision: 0 },
  { id: "sana-sprint", name: "sana-sprint", slug: "sana-sprint", description: "Ultra-fast image synthesis", type: "image", cost: 0.58, commision: 0 },
  { id: "hidream", name: "hidream-I1-fast", slug: "hidream-fast", description: "HiDream Fast – high quality", type: "image", cost: 0.69, commision: 0 },
  { id: "codeformer", name: "Codeformer", slug: "codeformer", description: "Face Restoration / Enhancement", type: "image", cost: 1.0, commision: 0 },
  { id: "sdxl", name: "SDXL", slug: "sdxl", description: "Stable Diffusion XL", type: "image", cost: 1.0, commision: 0 },
  { id: "seedream-v3", name: "seedream-v3", slug: "seedream-v3", description: "Seedream V3 – artistic", type: "image", cost: 1.0, commision: 0 },
  { id: "image-01", name: "image-01", slug: "image-01", description: "Standard quality model", type: "image", cost: 1.16, commision: 0 },
  { id: "step1x-edit", name: "step1x-edit", slug: "step1x-edit", description: "AI Image Editing", type: "image", cost: 1.8, commision: 0 },
  { id: "dall-e-2", name: "dall-e-2", slug: "dall-e-2", description: "OpenAI DALL-E 2", type: "image", cost: 1.99, commision: 0 },
  { id: "photon-flash", name: "photon-flash", slug: "photon-flash", description: "Luma Photon Flash", type: "image", cost: 2.0, commision: 0 },
  { id: "flux-2-pro", name: "flux-2-pro", slug: "flux-2-pro", description: "FLUX 2 Pro – high detail", type: "image", cost: 2.5, commision: 0 },
  { id: "kling-img-v3", name: "kling-image-v3-pro-max", slug: "kling-image-v3", description: "Kling Image V3 Pro Max", type: "image", cost: 3.0, commision: 0 },
  { id: "ideogram-v2a", name: "ideogram-v2a", slug: "ideogram-v2a", description: "Ideogram V2a – text in images", type: "image", cost: 3.65, commision: 0 },
  { id: "imagen-4", name: "imagen-4", slug: "imagen-4", description: "Google Imagen 4", type: "image", cost: 3.69, commision: 0 },
  { id: "nano-banana", name: "nano-banana", slug: "nano-banana", description: "Nano Banana – creative gen", type: "image", cost: 4.3, commision: 0 },
  { id: "gemini-2.5", name: "gemini-2.5-flash", slug: "gemini-2.5-flash", description: "Google Gemini 2.5 Flash Image", type: "image", cost: 4.4, commision: 0 },
  { id: "flux-kontext-pro", name: "flux-kontext-pro-1", slug: "flux-kontext-pro", description: "FLUX Kontext Pro – context-aware", type: "image", cost: 4.5, commision: 0 },
  { id: "ghiblify", name: "ghiblify", slug: "ghiblify", description: "Studio Ghibli style AI art", type: "image", cost: 4.54, commision: 0 },
  { id: "flux-kontext-max", name: "flux-kontext-max", slug: "flux-kontext-max", description: "FLUX Kontext Max – premium", type: "image", cost: 7.09, commision: 0 },
  { id: "dall-e-3", name: "dall-e-3", slug: "dall-e-3", description: "OpenAI DALL-E 3", type: "image", cost: 10.29, commision: 0 },
  { id: "gpt-image-1", name: "GPT-image-1", slug: "gpt-image-1", description: "OpenAI GPT Image 1", type: "image", cost: 10.79, commision: 0 },
  { id: "nano-banana-pro", name: "nano-banana-pro", slug: "nano-banana-pro", description: "Nano Banana Pro – ultra detail", type: "image", cost: 13.0, commision: 0 },
  { id: "nano-banana-pro-edit", name: "nano-banana-pro/edit", slug: "nano-banana-pro-edit", description: "Nano Banana Pro – Image Edit", type: "image", cost: 14.0, commision: 0 },

  // VISION MODELS
  { id: "gpt-4.1-vision", name: "gpt-4.1 (Vision)", slug: "gpt-4.1-vision", description: "OpenAI GPT-4.1 – image understanding", type: "vision", cost: 7.09, commision: 0 },

  // AUDIO MODELS
  { id: "kokoro", name: "kokoro-82m", slug: "kokoro-82m", description: "TTS – High-quality Text-to-Speech", type: "audio", cost: 9.0, costPerSecond: 0.01, commision: 0.29 },
  { id: "stable-audio", name: "Stable Audio Open", slug: "stable-audio", description: "Music / ambient generation", type: "audio", cost: 9.0, costPerSecond: 0.3, commision: 0 },
  { id: "orpheus", name: "orpheus-tts", slug: "orpheus-tts", description: "Expressive Text-to-Speech", type: "audio", cost: 10.8, costPerSecond: 0.07, commision: 0.29 },
  { id: "tts-1.5", name: "tts-1.5-max", slug: "tts-1.5-max", description: "Premium TTS – fixed per generation", type: "audio", cost: 10.0, commision: 0 },
  { id: "lyria", name: "lyria-3-pro", slug: "lyria-3-pro", description: "Google Lyria 3 Pro – AI music composition", type: "audio", cost: 30.0, commision: 0 },

  // VIDEO MODELS
  { id: "ltx-video", name: "ltx-video-v095", slug: "ltx-video", description: "LTX Video 0.95 – budget video gen", type: "video", cost: 5.35, costPerSecond: 0.78, commision: 0.29 },
  { id: "wan-video", name: "wan-2.2-t2v-480p-fast", slug: "wan-2.2", description: "Wan 2.2 – 480p fast text-to-video", type: "video", cost: 16.1, costPerSecond: 2.22, commision: 1.0 },
  { id: "video-std", name: "video-v1.6-standard", slug: "video-std", description: "Standard quality video generation", type: "video", cost: 15.35, costPerSecond: 2.78, commision: 0.29 },
  { id: "gen-4", name: "gen-4-turbo", slug: "gen-4-turbo", description: "Runway Gen-4 Turbo", type: "video", cost: 23.2, costPerSecond: 4.35, commision: 0.29 },
  { id: "kling-v2.6", name: "kling-v2.6-motion-control", slug: "kling-v2.6", description: "Kling V2.6 – motion control", type: "video", cost: 46.85, costPerSecond: 6.37, commision: 3.0 },
  { id: "video-pro", name: "video-v1.6-pro", slug: "video-pro", description: "Pro quality video generation", type: "video", cost: 49.3, costPerSecond: 9.57, commision: 0.29 },
  { id: "gen-4.5", name: "gen-4.5", slug: "gen-4.5", description: "Runway Gen-4.5", type: "video", cost: 57.5, costPerSecond: 11.0, commision: 0.5 },
  { id: "ray-2", name: "ray-2-720p", slug: "ray-2-720p", description: "Ray 2 – 720p cinematic", type: "video", cost: 83.3, costPerSecond: 15.66, commision: 1.0 },
  { id: "kling-v3", name: "kling-v3-omni-video", slug: "kling-v3-omni", description: "Kling V3 Omni – premium video", type: "video", cost: 136.5, costPerSecond: 26.3, commision: 1.0 },
  { id: "veo-3-fast", name: "veo-3-fast", slug: "veo-3-fast", description: "Google Veo 3 Fast – AI video", type: "video", cost: 70.25, costPerSecond: 13.05, commision: 1.0 },
  { id: "veo3", name: "veo3", slug: "veo3", description: "Google Veo 3 – most advanced AI video", type: "video", cost: 175.45, costPerSecond: 34.8, commision: 0.29 },
];

// Helper to compute storage packs dynamic text
const getStorageText = (coins: number, packCost: number, sizePerPack: number) => {
  const packs = Math.floor(coins / packCost);
  if (packs === 0) return "✕";
  const totalMB = 30 + packs * sizePerPack;
  const totalText = totalMB >= 1000 ? `${(totalMB / 1000).toFixed(1).replace(/\.0$/, "")} GB+` : `${totalMB} MB total`;
  return `${packs.toLocaleString()} pack${packs !== 1 ? "s" : ""} → ${totalText}`;
};

// Helper to compute bounty session packs dynamic text
const getBountyText = (coins: number, packCost: number, sessionsPerPack: number) => {
  const packs = Math.floor(coins / packCost);
  if (packs === 0) return "✕";
  return `${packs.toLocaleString()} pack${packs !== 1 ? "s" : ""} → ${(packs * sessionsPerPack).toLocaleString()} sessions`;
};

// Helper to compute dynamic model cost
const getModelTotalCost = (m: ModelItem) => {
  const comm = m.commision || 0;
  let rawCost = m.cost + comm;
  if (m.type === "audio" && m.costPerSecond !== undefined) {
    rawCost = (m.costPerSecond + comm) * 30; // 30 second clip
  } else if (m.type === "video" && m.costPerSecond !== undefined) {
    rawCost = (m.costPerSecond + comm) * 5; // 5 second clip
  }
  // Round to 2 decimal places to fix floating point representation issues (e.g. 0.6399999999999999 -> 0.64)
  return Math.round(rawCost * 100) / 100;
};

// Static rows provider for Game, Storage, Bounty categories
const getStaticCategoryRows = (type: string): StaticRow[] => {
  if (type === "games") {
    return [
      {
        name: "Free to Play",
        description: "No Joule cost to play on any plan",
        cost: "0 Joules",
        freeVal: "FREE",
        starterVal: () => "FREE",
        creatorVal: () => "FREE",
        enterpriseVal: () => "FREE"
      },
      {
        name: "Easy Difficulty",
        description: "60 seconds limit, earn based on match score",
        cost: "Up to +3 ⚡",
        freeVal: "Earn active",
        starterVal: () => "Earn active",
        creatorVal: () => "Earn active",
        enterpriseVal: () => "Earn active"
      },
      {
        name: "Medium Difficulty",
        description: "3 minutes limit, earn based on match score",
        cost: "Up to +5 ⚡",
        freeVal: "Earn active",
        starterVal: () => "Earn active",
        creatorVal: () => "Earn active",
        enterpriseVal: () => "Earn active"
      },
      {
        name: "Hard Difficulty",
        description: "5 minutes limit, earn based on match score",
        cost: "Up to +7 ⚡",
        freeVal: "Earn active",
        starterVal: () => "Earn active",
        creatorVal: () => "Earn active",
        enterpriseVal: () => "Earn active"
      }
    ];
  }
  
  if (type === "storage") {
    return [
      {
        name: "Default Storage (free with every account)",
        description: "",
        cost: "FREE",
        freeVal: "30 MB",
        starterVal: () => "30 MB",
        creatorVal: () => "30 MB",
        enterpriseVal: () => "30 MB"
      },
      {
        name: "Small Pack (+20 MB)",
        description: "",
        cost: "10 ⚡",
        freeVal: "1 pack → 50 MB total",
        starterVal: (c) => getStorageText(c, 10, 20),
        creatorVal: (c) => getStorageText(c, 10, 20),
        enterpriseVal: (c) => getStorageText(c, 10, 20)
      },
      {
        name: "Medium Pack (+45 MB)",
        description: "",
        cost: "20 ⚡",
        freeVal: "✕",
        starterVal: (c) => getStorageText(c, 20, 45),
        creatorVal: (c) => getStorageText(c, 20, 45),
        enterpriseVal: (c) => getStorageText(c, 20, 45)
      },
      {
        name: "Large Pack (+100 MB)",
        description: "",
        cost: "30 ⚡",
        freeVal: "✕",
        starterVal: (c) => getStorageText(c, 30, 100),
        creatorVal: (c) => getStorageText(c, 30, 100),
        enterpriseVal: (c) => getStorageText(c, 30, 100)
      }
    ];
  }
  
  if (type === "bounty") {
    return [
      {
        name: "Free Sessions (every new account)",
        description: "",
        cost: "FREE",
        freeVal: "3 sessions",
        starterVal: () => "3 sessions",
        creatorVal: () => "3 sessions",
        enterpriseVal: () => "3 sessions"
      },
      {
        name: "3 Session Pack",
        description: "",
        cost: "50 ⚡",
        freeVal: "✕",
        starterVal: (c) => getBountyText(c, 50, 3),
        creatorVal: (c) => getBountyText(c, 50, 3),
        enterpriseVal: (c) => getBountyText(c, 50, 3)
      },
      {
        name: "5 Session Pack",
        description: "",
        cost: "75 ⚡",
        freeVal: "✕",
        starterVal: (c) => getBountyText(c, 75, 5),
        creatorVal: (c) => getBountyText(c, 75, 5),
        enterpriseVal: (c) => getBountyText(c, 75, 5)
      },
      {
        name: "10 Session Pack",
        description: "",
        cost: "100 ⚡",
        freeVal: "✕",
        starterVal: (c) => getBountyText(c, 100, 10),
        creatorVal: (c) => getBountyText(c, 100, 10),
        enterpriseVal: (c) => getBountyText(c, 100, 10)
      }
    ];
  }
  
  return [];
};

// Column header helper
const getCostHeaderLabel = (type: string) => {
  switch (type) {
    case "text": return "Cost Per Generation";
    case "image": return "Cost Per Image";
    case "vision": return "Cost Per Run";
    case "audio": return "Cost Structure";
    case "video": return "Cost (5s video)";
    case "games": return "Joule Cost / Earning";
    case "storage": return "Joule Cost";
    case "bounty": return "Joule Cost";
    default: return "Cost";
  }
};

// Premium category icons & labels matching original code exactly
const renderSectionHeader = (titleText: string) => {
  if (titleText.includes("Text Generation")) {
    return (
      <>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: "inline-block", verticalAlign: "middle", filter: "drop-shadow(0 2px 5px rgba(255, 255, 255, 0.12)) drop-shadow(0 0 1px rgba(255, 255, 255, 0.2))", flexShrink: 0 }}>
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" stroke="url(#text-glass-glow)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="url(#text-glass-fill)" />
          <defs>
            <linearGradient id="text-glass-glow" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="1.0" />
              <stop offset="35%" stopColor="#ffffff" stopOpacity="0.88" />
              <stop offset="70%" stopColor="#ffffff" stopOpacity="0.75" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.95" />
            </linearGradient>
            <linearGradient id="text-glass-fill" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.08" />
            </linearGradient>
          </defs>
        </svg>
        <span style={{ marginLeft: 8 }}>{titleText.replace("📝", "").trim()}</span>
      </>
    );
  }

  if (titleText.includes("Image Generation")) {
    return (
      <>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: "inline-block", verticalAlign: "middle", filter: "drop-shadow(0 2px 5px rgba(255, 255, 255, 0.12)) drop-shadow(0 0 1px rgba(255, 255, 255, 0.2))", flexShrink: 0 }}>
          <circle cx="17" cy="7" r="3" stroke="url(#img-glass-glow)" strokeWidth="2.2" fill="url(#img-glass-fill)" />
          <path d="M2 21l7-7 5 5 8-8" stroke="url(#img-glass-glow)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="url(#img-glass-fill)" />
          <path d="M22 21H2" stroke="url(#img-glass-glow)" strokeWidth="2.2" strokeLinecap="round" />
          <defs>
            <linearGradient id="img-glass-glow" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="1.0" />
              <stop offset="35%" stopColor="#ffffff" stopOpacity="0.88" />
              <stop offset="70%" stopColor="#ffffff" stopOpacity="0.75" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.95" />
            </linearGradient>
            <linearGradient id="img-glass-fill" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.06" />
            </linearGradient>
          </defs>
        </svg>
        <span style={{ marginLeft: 8 }}>{titleText.replace("🖼️", "").trim()}</span>
      </>
    );
  }

  if (titleText.includes("Vision / Multimodal")) {
    return (
      <>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: "inline-block", verticalAlign: "middle", filter: "drop-shadow(0 2px 5px rgba(255, 255, 255, 0.12)) drop-shadow(0 0 1px rgba(255, 255, 255, 0.2))", flexShrink: 0 }}>
          <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" stroke="url(#vision-glass-glow)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="url(#vision-glass-fill)" />
          <circle cx="12" cy="12" r="3" stroke="url(#vision-glass-glow)" strokeWidth="2.2" fill="#ffffff" fillOpacity="0.85" />
          <defs>
            <linearGradient id="vision-glass-glow" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="1.0" />
              <stop offset="35%" stopColor="#ffffff" stopOpacity="0.88" />
              <stop offset="70%" stopColor="#ffffff" stopOpacity="0.75" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.95" />
            </linearGradient>
            <linearGradient id="vision-glass-fill" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.08" />
            </linearGradient>
          </defs>
        </svg>
        <span style={{ marginLeft: 8 }}>{titleText.replace("👁️", "").trim()}</span>
      </>
    );
  }

  if (titleText.includes("Audio Generation")) {
    return (
      <>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: "inline-block", verticalAlign: "middle", filter: "drop-shadow(0 2px 5px rgba(255, 255, 255, 0.12)) drop-shadow(0 0 1px rgba(255, 255, 255, 0.2))", flexShrink: 0 }}>
          <path d="M9 18V5l12-2v13" stroke="url(#audio-glass-glow)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="url(#audio-glass-fill)" />
          <circle cx="6" cy="18" r="3" stroke="url(#audio-glass-glow)" strokeWidth="2.2" fill="#ffffff" fillOpacity="0.85" />
          <circle cx="18" cy="16" r="3" stroke="url(#audio-glass-glow)" strokeWidth="2.2" fill="#ffffff" fillOpacity="0.85" />
          <defs>
            <linearGradient id="audio-glass-glow" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="1.0" />
              <stop offset="35%" stopColor="#ffffff" stopOpacity="0.88" />
              <stop offset="70%" stopColor="#ffffff" stopOpacity="0.75" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.95" />
            </linearGradient>
            <linearGradient id="audio-glass-fill" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.06" />
            </linearGradient>
          </defs>
        </svg>
        <span style={{ marginLeft: 8 }}>{titleText.replace("🎵", "").trim()}</span>
      </>
    );
  }

  if (titleText.includes("Video Generation")) {
    return (
      <>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: "inline-block", verticalAlign: "middle", filter: "drop-shadow(0 2px 5px rgba(255, 255, 255, 0.12)) drop-shadow(0 0 1px rgba(255, 255, 255, 0.2))", flexShrink: 0 }}>
          <path d="m22 8-6 4 6 4V8Z" stroke="url(#video-glass-glow)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="url(#video-glass-fill)" />
          <rect width="14" height="12" x="2" y="6" rx="2" ry="2" stroke="url(#video-glass-glow)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="url(#video-glass-fill)" />
          <defs>
            <linearGradient id="video-glass-glow" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="1.0" />
              <stop offset="35%" stopColor="#ffffff" stopOpacity="0.88" />
              <stop offset="70%" stopColor="#ffffff" stopOpacity="0.75" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.95" />
            </linearGradient>
            <linearGradient id="video-glass-fill" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.08" />
            </linearGradient>
          </defs>
        </svg>
        <span style={{ marginLeft: 8 }}>{titleText.replace("🎬", "").trim()}</span>
      </>
    );
  }

  if (titleText.includes("AI Games")) {
    return (
      <>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: "inline-block", verticalAlign: "middle", filter: "drop-shadow(0 2px 5px rgba(255, 255, 255, 0.12)) drop-shadow(0 0 1px rgba(255, 255, 255, 0.2))", flexShrink: 0 }}>
          <path d="M18 6H6a4 4 0 0 0-4 4v4a4 4 0 0 0 4 4h12a4 4 0 0 0 4-4v-4a4 4 0 0 0-4-4z" stroke="url(#games-glass-glow)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="url(#games-glass-fill)" />
          <path d="M10 12H6M8 10v4" stroke="url(#games-glass-glow)" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="15" cy="12" r="1" stroke="url(#games-glass-glow)" strokeWidth="2.2" fill="#ffffff" fillOpacity="0.85" />
          <circle cx="18" cy="10" r="1" stroke="url(#games-glass-glow)" strokeWidth="2.2" fill="#ffffff" fillOpacity="0.85" />
          <defs>
            <linearGradient id="games-glass-glow" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="1.0" />
              <stop offset="35%" stopColor="#ffffff" stopOpacity="0.88" />
              <stop offset="70%" stopColor="#ffffff" stopOpacity="0.75" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.95" />
            </linearGradient>
            <linearGradient id="games-glass-fill" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.08" />
            </linearGradient>
          </defs>
        </svg>
        <span style={{ marginLeft: 8 }}>{titleText.replace("🎮", "").trim()}</span>
      </>
    );
  }

  if (titleText.includes("Storage Packs")) {
    return (
      <>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: "inline-block", verticalAlign: "middle", filter: "drop-shadow(0 2px 5px rgba(255, 255, 255, 0.12)) drop-shadow(0 0 1px rgba(255, 255, 255, 0.2))", flexShrink: 0 }}>
          <ellipse cx="12" cy="5" rx="9" ry="3" stroke="url(#storage-glass-glow)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="url(#storage-glass-fill)" />
          <path d="M3 5v6c0 1.66 4 3 9 3s9-1.34 9-3V5" stroke="url(#storage-glass-glow)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="url(#storage-glass-fill)" />
          <path d="M3 11v6c0 1.66 4 3 9 3s9-1.34 9-3v-6" stroke="url(#storage-glass-glow)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="url(#storage-glass-fill)" />
          <defs>
            <linearGradient id="storage-glass-glow" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="1.0" />
              <stop offset="35%" stopColor="#ffffff" stopOpacity="0.88" />
              <stop offset="70%" stopColor="#ffffff" stopOpacity="0.75" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.95" />
            </linearGradient>
            <linearGradient id="storage-glass-fill" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.06" />
            </linearGradient>
          </defs>
        </svg>
        <span style={{ marginLeft: 8 }}>{titleText.replace("💾", "").trim()}</span>
      </>
    );
  }

  if (titleText.includes("Bounty AI Assistant")) {
    return (
      <>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: "inline-block", verticalAlign: "middle", filter: "drop-shadow(0 2px 5px rgba(255, 255, 255, 0.12)) drop-shadow(0 0 1px rgba(255, 255, 255, 0.2))", flexShrink: 0 }}>
          <path d="M7.21 15L2.66 7.14a2 2 0 0 1 .13-2.2L4.4 2.8A2 2 0 0 1 6 2h12a2 2 0 0 1 1.6.8l1.6 2.14a2 2 0 0 1 .14 2.2L16.79 15" stroke="url(#bounty-glass-glow)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="url(#bounty-glass-fill)" />
          <path d="M11 12L5.12 2.2" stroke="url(#bounty-glass-glow)" strokeWidth="2.2" strokeLinecap="round" />
          <path d="m13 12l5.88-9.8" stroke="url(#bounty-glow)" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M8 7h8" stroke="url(#bounty-glass-glow)" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="12" cy="17" r="5" stroke="url(#bounty-glass-glow)" strokeWidth="2.2" fill="url(#bounty-glass-fill)" />
          <path d="M12 18v-2h-.5" stroke="url(#bounty-glass-glow)" strokeWidth="2.2" strokeLinecap="round" />
          <defs>
            <linearGradient id="bounty-glass-glow" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="1.0" />
              <stop offset="35%" stopColor="#ffffff" stopOpacity="0.88" />
              <stop offset="70%" stopColor="#ffffff" stopOpacity="0.75" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.95" />
            </linearGradient>
            <linearGradient id="bounty-glass-fill" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.08" />
            </linearGradient>
          </defs>
        </svg>
        <span style={{ marginLeft: 8 }}>{titleText.replace("🏆", "").trim()}</span>
      </>
    );
  }

  return <span>{titleText}</span>;
};

// Premium tab icon helper for Mobile Drawer view
const getTabIcon = (id: string) => {
  if (id === "text") {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: "inline-block", verticalAlign: "middle", filter: "drop-shadow(0 2px 5px rgba(255, 255, 255, 0.12)) drop-shadow(0 0 1px rgba(255, 255, 255, 0.2))", flexShrink: 0 }}>
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" stroke="url(#text-glass-glow-tab)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="url(#text-glass-fill-tab)" />
        <defs>
          <linearGradient id="text-glass-glow-tab" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1.0" />
            <stop offset="35%" stopColor="#ffffff" stopOpacity="0.88" />
            <stop offset="70%" stopColor="#ffffff" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id="text-glass-fill-tab" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.08" />
          </linearGradient>
        </defs>
      </svg>
    );
  }
  if (id === "image") {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: "inline-block", verticalAlign: "middle", filter: "drop-shadow(0 2px 5px rgba(255, 255, 255, 0.12)) drop-shadow(0 0 1px rgba(255, 255, 255, 0.2))", flexShrink: 0 }}>
        <circle cx="17" cy="7" r="3" stroke="url(#img-glass-glow-tab)" strokeWidth="2.2" fill="url(#img-glass-fill-tab)" />
        <path d="M2 21l7-7 5 5 8-8" stroke="url(#img-glass-glow-tab)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="url(#img-glass-fill-tab)" />
        <path d="M22 21H2" stroke="url(#img-glass-glow-tab)" strokeWidth="2.2" strokeLinecap="round" />
        <defs>
          <linearGradient id="img-glass-glow-tab" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1.0" />
            <stop offset="35%" stopColor="#ffffff" stopOpacity="0.88" />
            <stop offset="70%" stopColor="#ffffff" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id="img-glass-fill-tab" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.06" />
          </linearGradient>
        </defs>
      </svg>
    );
  }
  if (id === "video") {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: "inline-block", verticalAlign: "middle", filter: "drop-shadow(0 2px 5px rgba(255, 255, 255, 0.12)) drop-shadow(0 0 1px rgba(255, 255, 255, 0.2))", flexShrink: 0 }}>
        <path d="m22 8-6 4 6 4V8Z" stroke="url(#video-glass-glow-tab)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="url(#video-glass-fill-tab)" />
        <rect width="14" height="12" x="2" y="6" rx="2" ry="2" stroke="url(#video-glass-glow-tab)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="url(#video-glass-fill-tab)" />
        <defs>
          <linearGradient id="video-glass-glow-tab" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1.0" />
            <stop offset="35%" stopColor="#ffffff" stopOpacity="0.88" />
            <stop offset="70%" stopColor="#ffffff" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id="video-glass-fill-tab" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.08" />
          </linearGradient>
        </defs>
      </svg>
    );
  }
  if (id === "audio") {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: "inline-block", verticalAlign: "middle", filter: "drop-shadow(0 2px 5px rgba(255, 255, 255, 0.12)) drop-shadow(0 0 1px rgba(255, 255, 255, 0.2))", flexShrink: 0 }}>
        <path d="M9 18V5l12-2v13" stroke="url(#audio-glass-glow-tab)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="url(#audio-glass-fill-tab)" />
        <circle cx="6" cy="18" r="3" stroke="url(#audio-glass-glow-tab)" strokeWidth="2.2" fill="#ffffff" fillOpacity="0.85" />
        <circle cx="18" cy="16" r="3" stroke="url(#audio-glass-glow-tab)" strokeWidth="2.2" fill="#ffffff" fillOpacity="0.85" />
        <defs>
          <linearGradient id="audio-glass-glow-tab" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1.0" />
            <stop offset="35%" stopColor="#ffffff" stopOpacity="0.88" />
            <stop offset="70%" stopColor="#ffffff" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id="audio-glass-fill-tab" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.06" />
          </linearGradient>
        </defs>
      </svg>
    );
  }
  if (id === "more") {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: "inline-block", verticalAlign: "middle", filter: "drop-shadow(0 2px 5px rgba(255, 255, 255, 0.12)) drop-shadow(0 0 1px rgba(255, 255, 255, 0.2))", flexShrink: 0 }}>
        <path d="M12 5v14M5 12h14" stroke="url(#more-glass-glow-tab)" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        <defs>
          <linearGradient id="more-glass-glow-tab" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1.0" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.85" />
          </linearGradient>
        </defs>
      </svg>
    );
  }
  return null;
};

export default function JoulesGuide({
  starterCoins = 500,
  creatorCoins = 5000,
  enterpriseCoins = 50000,
  onModalOpenChange,
}: {
  starterCoins?: number;
  creatorCoins?: number;
  enterpriseCoins?: number;
  onModalOpenChange?: (open: boolean) => void;
}) {
  const [models, setModels] = useState<ModelItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});

  // Mobile states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("text");
  const [isMobile, setIsMobile] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Fetch dynamic models on mount
  useEffect(() => {
    const loadModels = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/models/getAllModel?limit=0`,
          { credentials: "include" }
        );
        if (!res.ok) throw new Error("Server responded with error status");
        const data = await res.json();
        if (data && Array.isArray(data.data) && data.data.length > 0) {
          setModels(data.data);
        } else {
          setModels(DEFAULT_MODELS);
        }
      } catch (err) {
        console.warn("Failed to fetch models from API, falling back to cached local set:", err);
        setModels(DEFAULT_MODELS);
      } finally {
        setLoading(false);
      }
    };
    loadModels();
  }, []);

  useEffect(() => {
    onModalOpenChange?.(isModalOpen);
  }, [isModalOpen, onModalOpenChange]);

  useEffect(() => {
    setMounted(true);
    const checkMobile = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      // If resized to desktop while modal is open, close modal and unlock body
      if (!mobile) {
        setIsModalOpen(false);
        const top = document.body.style.top;
        document.body.style.overflow = "";
        document.body.style.position = "";
        document.body.style.top = "";
        document.body.style.width = "";
        document.documentElement.style.overflow = "";
        if (top) window.scrollTo(0, parseInt(top || "0") * -1);
      }
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    if (isModalOpen) {
      const scrollY = window.scrollY;
      document.body.style.overflow = "hidden";
      document.body.style.position = "fixed";
      document.body.style.top = `-${scrollY}px`;
      document.body.style.width = "100%";
      document.documentElement.style.overflow = "hidden";
    } else {
      const top = document.body.style.top;
      document.body.style.overflow = "";
      document.body.style.position = "";
      document.body.style.top = "";
      document.body.style.width = "";
      document.documentElement.style.overflow = "";
      if (top) {
        window.scrollTo(0, parseInt(top || "0") * -1);
      }
    }
    return () => {
      document.body.style.overflow = "";
      document.body.style.position = "";
      document.body.style.top = "";
      document.body.style.width = "";
      document.documentElement.style.overflow = "";
    };
  }, [isModalOpen]);

  const categoryTabs = [
    { id: "text", label: "Text", icon: getTabIcon("text") },
    { id: "image", label: "Image", icon: getTabIcon("image") },
    { id: "video", label: "Video", icon: getTabIcon("video") },
    { id: "audio", label: "Audio", icon: getTabIcon("audio") },
    { id: "more", label: "More", icon: getTabIcon("more") },
  ];

  // Dynamically select mobile featured models
  const getFeaturedModels = () => {
    let list = models.filter(m => m.isFeatured).slice(0, 4);
    if (list.length < 4) {
      const defaults = ["llama3-3", "flux-schnell", "ltx-video", "kokoro"];
      for (const defId of defaults) {
        if (list.length >= 4) break;
        const found = models.find(m => m.id === defId || m.slug === defId);
        if (found && !list.some(item => item.id === found.id)) {
          list.push(found);
        }
      }
    }
    return list;
  };

  const getTabSections = () => {
    if (activeTab === "text") {
      return [{ titleText: "Text Generation – Real Models & Exact Costs", type: "text", isStatic: false }];
    }
    if (activeTab === "image") {
      return [{ titleText: "Image Generation – Real Models & Exact Costs", type: "image", isStatic: false }];
    }
    if (activeTab === "video") {
      return [{ titleText: "Video Generation – Real Models (Cost Shown for 5-Second Video)", type: "video", isStatic: false }];
    }
    if (activeTab === "audio") {
      return [{ titleText: "Audio Generation – Real Models & Duration-Based Costs", type: "audio", isStatic: false }];
    }
    if (activeTab === "more") {
      return [
        { titleText: "Vision / Multimodal – Image + Text Understanding", type: "vision", isStatic: false },
        { titleText: "AI Games (Say What You See) – Complete System Breakdown", type: "games", isStatic: true },
        { titleText: "Storage Packs – Buy Extra Asset Storage", type: "storage", isStatic: true },
        { titleText: "Bounty AI Assistant Sessions – Purchasable Packs", type: "bounty", isStatic: true }
      ];
    }
    return [];
  };

  const renderMobileSectionCards = (section: { titleText: string; type: string; isStatic: boolean }) => {
    if (!section.isStatic) {
      const categoryModels = models.filter(m => m.type === section.type);
      return (
        <div style={{ padding: "0" }}>
          {categoryModels.map((m, rIdx) => {
            const totalCost = getModelTotalCost(m);
            const freeAllowance = Math.floor(10 / totalCost);
            const starterAllowance = Math.floor(starterCoins / totalCost);
            const creatorAllowance = Math.floor(creatorCoins / totalCost);
            const enterpriseAllowance = Math.floor(enterpriseCoins / totalCost);

            const formatMobileAllowance = (allowance: number, type: string) => {
              if (allowance === 0) return <span className="dash">✕</span>;
              
              const formatLabel = (val: number, t: string) => {
                if (t === "text") return val !== 1 ? "gens" : "gen";
                if (t === "image") return val !== 1 ? "images" : "image";
                if (t === "vision") return val !== 1 ? "runs" : "run";
                if (t === "audio") return val !== 1 ? "clips" : "clip";
                if (t === "video") return val !== 1 ? "videos" : "video";
                return "gens";
              };

              const label = formatLabel(allowance, type);
              const numStr = allowance.toLocaleString();
              const prefix = type === "audio" ? "~" : "";

              return (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <span style={{ fontSize: 12, fontWeight: 900, color: "#fff", lineHeight: 1.1 }}>
                    {prefix}{numStr}
                  </span>
                  <span style={{ fontSize: 9, fontWeight: 600, color: "#fff", marginTop: 2, display: "block", letterSpacing: "0.02em" }}>
                    {label}
                  </span>
                </div>
              );
            };

            const getMobileCostNode = () => {
              if (m.type === "audio" && m.costPerSecond !== undefined) {
                return <>{totalCost} <CoinIcon className="coin-inline" />/30s</>;
              }
              if (m.type === "video" && m.costPerSecond !== undefined) {
                return <>{totalCost} <CoinIcon className="coin-inline" />/5s</>;
              }
              return <>{totalCost} <CoinIcon className="coin-inline" /></>;
            };

            return (
              <div 
                key={rIdx} 
                style={{
                  background: "linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.01) 100%)",
                  border: "1px solid rgba(255, 255, 255, 0.06)",
                  borderRadius: 16,
                  padding: 16,
                  marginBottom: 12,
                  boxShadow: "0 4px 12px rgba(0,0,0,0.2)"
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
                  <div>
                    <h4 style={{ margin: 0, color: "#fff", fontSize: 14, fontWeight: 800 }}>{m.name}</h4>
                    {m.description && (
                      <p 
                        style={{ 
                          margin: "2px 0 0", 
                          color: "rgba(255,255,255,0.4)", 
                          fontSize: 11, 
                          fontWeight: 500,
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          maxHeight: "2.8em",
                          lineHeight: "1.4em"
                        }}
                        title={m.description}
                      >
                        {m.description}
                      </p>
                    )}
                  </div>
                  <span 
                    style={{
                      background: "rgba(255, 255, 255, 0.08)",
                      color: "rgba(255, 255, 255, 0.9)",
                      fontSize: 10.5,
                      fontWeight: 800,
                      padding: "3px 8px",
                      borderRadius: 6,
                      whiteSpace: "nowrap",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 1.5
                    }}
                  >
                    {getMobileCostNode()}
                  </span>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6, marginTop: 12 }}>
                  <div style={{ background: "rgba(255, 255, 255, 0.02)", padding: 6, borderRadius: 8, textAlign: "center", display: "flex", flexDirection: "column", justifyContent: "space-between", minHeight: 52 }}>
                    <span style={{ fontSize: 8.5, color: "rgba(255,255,255,0.4)", fontWeight: 800, display: "block" }}>FREE</span>
                    <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "100%", flex: 1, marginTop: 4 }}>
                      {formatMobileAllowance(freeAllowance, m.type)}
                    </span>
                  </div>
                  <div style={{ background: "rgba(255, 255, 255, 0.02)", padding: 6, borderRadius: 8, textAlign: "center", display: "flex", flexDirection: "column", justifyContent: "space-between", minHeight: 52 }}>
                    <span style={{ fontSize: 8.5, color: "rgba(255,255,255,0.4)", fontWeight: 800, display: "block" }}>STARTER</span>
                    <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "100%", flex: 1, marginTop: 4 }}>
                      {formatMobileAllowance(starterAllowance, m.type)}
                    </span>
                  </div>
                  <div style={{ background: "rgba(255, 255, 255, 0.02)", padding: 6, borderRadius: 8, textAlign: "center", display: "flex", flexDirection: "column", justifyContent: "space-between", minHeight: 52 }}>
                    <span style={{ fontSize: 8.5, color: "rgba(255,255,255,0.4)", fontWeight: 800, display: "block" }}>CREATOR</span>
                    <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "100%", flex: 1, marginTop: 4 }}>
                      {formatMobileAllowance(creatorAllowance, m.type)}
                    </span>
                  </div>
                  <div style={{ background: "rgba(255, 255, 255, 0.02)", padding: 6, borderRadius: 8, textAlign: "center", display: "flex", flexDirection: "column", justifyContent: "space-between", minHeight: 52 }}>
                    <span style={{ fontSize: 8.5, color: "rgba(255,255,255,0.4)", fontWeight: 800, display: "block" }}>ENT.</span>
                    <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "100%", flex: 1, marginTop: 4 }}>
                      {formatMobileAllowance(enterpriseAllowance, m.type)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      );
    } else {
      // STATIC CATEGORIES IN MOBILE VIEW
      const staticRows = getStaticCategoryRows(section.type);
      return (
        <div style={{ padding: "0" }}>
          {staticRows.map((r, rIdx) => {
            const hasCoin = typeof r.cost === "string" && (r.cost.includes("⚡") || r.cost.toLowerCase().includes("joules"));
            const costNode = hasCoin ? (
              <>{r.cost.replace(/(⚡|Joules)/gi, "").trim()}<CoinIcon className="coin-inline" /></>
            ) : r.cost;

            return (
              <div 
                key={rIdx} 
                style={{
                  background: "linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.01) 100%)",
                  border: "1px solid rgba(255, 255, 255, 0.06)",
                  borderRadius: 16,
                  padding: 16,
                  marginBottom: 12,
                  boxShadow: "0 4px 12px rgba(0,0,0,0.2)"
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
                  <div>
                    <h4 style={{ margin: 0, color: "#fff", fontSize: 14, fontWeight: 800 }}>{r.name}</h4>
                    {r.description && <p style={{ margin: "2px 0 0", color: "rgba(255,255,255,0.4)", fontSize: 11, fontWeight: 500 }}>{r.description}</p>}
                  </div>
                  <span 
                    style={{
                      background: "rgba(255, 255, 255, 0.08)",
                      color: "#ffd54f",
                      fontSize: 10.5,
                      fontWeight: 800,
                      padding: "3px 8px",
                      borderRadius: 6,
                      whiteSpace: "nowrap",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4
                    }}
                  >
                    {costNode}
                  </span>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6, marginTop: 12 }}>
                  <div style={{ background: "rgba(255, 255, 255, 0.02)", padding: 6, borderRadius: 8, textAlign: "center" }}>
                    <span style={{ fontSize: 8.5, color: "rgba(255,255,255,0.4)", fontWeight: 800, display: "block" }}>FREE</span>
                    <span style={{ fontSize: 11, color: "#fff", fontWeight: 700, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 3, marginTop: 2 }}>
                      {r.freeVal === "✕" ? <span className="dash">✕</span> : r.freeVal}
                    </span>
                  </div>
                  <div style={{ background: "rgba(255, 255, 255, 0.02)", padding: 6, borderRadius: 8, textAlign: "center" }}>
                    <span style={{ fontSize: 8.5, color: "rgba(255,255,255,0.4)", fontWeight: 800, display: "block" }}>STARTER</span>
                    <span style={{ fontSize: 11, color: "#fff", fontWeight: 700, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 3, marginTop: 2 }}>
                      {r.starterVal(starterCoins) === "✕" ? <span className="dash">✕</span> : r.starterVal(starterCoins)}
                    </span>
                  </div>
                  <div style={{ background: "rgba(255, 255, 255, 0.02)", padding: 6, borderRadius: 8, textAlign: "center" }}>
                    <span style={{ fontSize: 8.5, color: "rgba(255,255,255,0.4)", fontWeight: 800, display: "block" }}>CREATOR</span>
                    <span style={{ fontSize: 11, color: "#fff", fontWeight: 700, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 3, marginTop: 2 }}>
                      {r.creatorVal(creatorCoins) === "✕" ? <span className="dash">✕</span> : r.creatorVal(creatorCoins)}
                    </span>
                  </div>
                  <div style={{ background: "rgba(255, 255, 255, 0.02)", padding: 6, borderRadius: 8, textAlign: "center" }}>
                    <span style={{ fontSize: 8.5, color: "rgba(255,255,255,0.4)", fontWeight: 800, display: "block" }}>ENT.</span>
                    <span style={{ fontSize: 11, color: "#fff", fontWeight: 700, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 3, marginTop: 2 }}>
                      {r.enterpriseVal(enterpriseCoins) === "✕" ? <span className="dash">✕</span> : r.enterpriseVal(enterpriseCoins)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      );
    }
  };

  const toggleSection = (id: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // Build the list of sections to render on Desktop
  const sectionsToRender = [
    { titleText: "Text Generation – Real Models & Exact Costs", type: "text", isStatic: false },
    { titleText: "Image Generation – Real Models & Exact Costs", type: "image", isStatic: false },
    { titleText: "Vision / Multimodal – Image + Text Understanding", type: "vision", isStatic: false },
    { titleText: "Audio Generation – Real Models & Duration-Based Costs", type: "audio", isStatic: false },
    { titleText: "Video Generation – Real Models (Cost Shown for 5-Second Video)", type: "video", isStatic: false },
    { titleText: "AI Games (Say What You See) – Complete System Breakdown", type: "games", isStatic: true },
    { titleText: "Storage Packs – Buy Extra Asset Storage", type: "storage", isStatic: true },
    { titleText: "Bounty AI Assistant Sessions – Purchasable Packs", type: "bounty", isStatic: true }
  ];

  // Mobile Featured Models processed values
  const featuredList = getFeaturedModels().map(m => {
    const totalCost = getModelTotalCost(m);
    let category = "Text Generation";
    let iconColor = "#54e3a7";
    if (m.type === "image") { category = "Image Generation"; iconColor = "#6385be"; }
    else if (m.type === "video") { category = "Video Generation (5s)"; iconColor = "#ff7b9c"; }
    else if (m.type === "audio") { category = "Audio Generation (30s)"; iconColor = "#ffd54f"; }
    else if (m.type === "vision") { category = "Vision / Multimodal"; iconColor = "#a78bfa"; }

    const freeAllowance = Math.floor(10 / totalCost);
    const starterAllowance = Math.floor(starterCoins / totalCost);
    const creatorAllowance = Math.floor(creatorCoins / totalCost);
    const enterpriseAllowance = Math.floor(enterpriseCoins / totalCost);

    const formatAllowance = (allowance: number, type: string) => {
      if (allowance === 0) return <span className="dash">✕</span>;

      const formatLabel = (val: number, t: string) => {
        if (t === "text") return val !== 1 ? "gens" : "gen";
        if (t === "image") return val !== 1 ? "images" : "image";
        if (t === "vision") return val !== 1 ? "runs" : "run";
        if (t === "audio") return val !== 1 ? "clips" : "clip";
        if (t === "video") return val !== 1 ? "videos" : "video";
        return "gens";
      };

      const label = formatLabel(allowance, type);
      const numStr = allowance.toLocaleString();
      const prefix = type === "audio" ? "~" : "";

      return (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <span style={{ fontSize: 12, fontWeight: 900, color: "#fff", lineHeight: 1.1 }}>
            {prefix}{numStr}
          </span>
          <span style={{ fontSize: 9, fontWeight: 600, color: "#fff", marginTop: 2, display: "block", letterSpacing: "0.02em" }}>
            {label}
          </span>
        </div>
      );
    };

    const getMobileCostLabel = (m: ModelItem, costVal: number) => {
      if (m.type === "audio" && m.costPerSecond !== undefined) {
        return `${costVal} J/30s`;
      }
      if (m.type === "video" && m.costPerSecond !== undefined) {
        return `${costVal} J/5s`;
      }
      return `${costVal} Joules`;
    };

    return {
      name: m.name,
      category,
      cost: getMobileCostLabel(m, totalCost),
      freeVal: formatAllowance(freeAllowance, m.type),
      starterVal: formatAllowance(starterAllowance, m.type),
      creatorVal: formatAllowance(creatorAllowance, m.type),
      enterpriseVal: formatAllowance(enterpriseAllowance, m.type),
      iconColor
    };
  });

  return (
    <>
      {isMobile ? (
        <>
          <style>{`
            @keyframes slide-up {
              from { transform: translateY(100%); }
              to { transform: translateY(0); }
            }
            @keyframes fade-in {
              from { opacity: 0; }
              to { opacity: 1; }
            }
            .modal-backdrop {
              animation: fade-in 0.2s ease-out forwards;
            }
            .modal-drawer {
              animation: slide-up 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
            }
            .tab-slider::-webkit-scrollbar {
              display: none;
            }
            .hide-scrollbar::-webkit-scrollbar {
              display: none;
            }
            .hide-scrollbar {
              -ms-overflow-style: none;
              scrollbar-width: none;
            }
            .coin-inline {
              display: inline-flex !important;
              align-items: center !important;
              justify-content: center !important;
              width: 11px !important;
              height: 11px !important;
              margin: 0 0px !important;
              vertical-align: middle !important;
              filter: drop-shadow(0 2px 4px rgba(0,0,0,0.35)) !important;
              transform: translateY(-0.3px) !important;
            }
            .coin-inline img {
              width: 100% !important;
              height: 100% !important;
              object-fit: contain !important;
              transform: rotate(-12deg) !important;
              display: inline-block !important;
            }
            .plan-count .coin-inline {
              width: 15px !important;
              height: 15px !important;
              margin-left: 4px !important;
              margin-right: 0 !important;
              transform: translateY(2px) !important;
            }
          `}</style>

          {/* Featured Models List */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 16, padding: "0" }}>
            {featuredList.map((model, index) => (
              <div 
                key={index}
                style={{
                  background: "linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.01) 100%)",
                  border: "1px solid rgba(255, 255, 255, 0.06)",
                  borderRadius: 20,
                  padding: 20,
                  position: "relative",
                  boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)",
                  overflow: "hidden"
                }}
              >
                {/* Accent glow on top right */}
                <div style={{
                  position: "absolute",
                  top: 0,
                  right: 0,
                  width: 80,
                  height: 80,
                  background: `radial-gradient(circle at top right, ${model.iconColor}22, transparent 70%)`,
                  pointerEvents: "none"
                }} />
                
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                  <div>
                    <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "rgba(255,255,255,0.4)", fontWeight: 800 }}>
                      {model.category}
                    </span>
                    <h3 style={{ margin: "4px 0 0", color: "#fff", fontSize: 16, fontWeight: 900 }}>
                      {model.name}
                    </h3>
                  </div>
                  <span style={{
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    color: "#ffd54f",
                    fontSize: 11,
                    fontWeight: 800,
                    padding: "4px 10px",
                    borderRadius: 8,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 1.5
                  }}
                  >
                    {model.cost.includes("J/30s") ? (
                      <>{model.cost.replace(" J/30s", "")} <CoinIcon />/30s</>
                    ) : model.cost.includes("J/5s") ? (
                      <>{model.cost.replace(" J/5s", "")} <CoinIcon />/5s</>
                    ) : (
                      <>{model.cost.replace(" Joules", "")} <CoinIcon /></>
                    )}
                  </span>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, marginTop: 16 }}>
                  <div style={{ background: "rgba(255, 255, 255, 0.02)", border: "1px solid rgba(255, 255, 255, 0.03)", padding: 8, borderRadius: 12, textAlign: "center", display: "flex", flexDirection: "column", justifyContent: "space-between", minHeight: 52 }}>
                    <span style={{ fontSize: 9, color: "rgba(255,255,255,0.4)", fontWeight: 800, display: "block" }}>FREE</span>
                    <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "100%", flex: 1, marginTop: 4 }}>
                      {model.freeVal === "✕" ? <span className="dash">✕</span> : model.freeVal}
                    </span>
                  </div>
                  <div style={{ background: "rgba(255, 255, 255, 0.02)", border: "1px solid rgba(255, 255, 255, 0.03)", padding: 8, borderRadius: 12, textAlign: "center", display: "flex", flexDirection: "column", justifyContent: "space-between", minHeight: 52 }}>
                    <span style={{ fontSize: 9, color: "rgba(255,255,255,0.4)", fontWeight: 800, display: "block" }}>STARTER</span>
                    <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "100%", flex: 1, marginTop: 4 }}>
                      {model.starterVal === "✕" ? <span className="dash">✕</span> : model.starterVal}
                    </span>
                  </div>
                  <div style={{ background: "rgba(255, 255, 255, 0.02)", border: "1px solid rgba(255, 255, 255, 0.03)", padding: 8, borderRadius: 12, textAlign: "center", display: "flex", flexDirection: "column", justifyContent: "space-between", minHeight: 52 }}>
                    <span style={{ fontSize: 9, color: "rgba(255,255,255,0.4)", fontWeight: 800, display: "block" }}>CREATOR</span>
                    <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "100%", flex: 1, marginTop: 4 }}>
                      {model.creatorVal === "✕" ? <span className="dash">✕</span> : model.creatorVal}
                    </span>
                  </div>
                  <div style={{ background: "rgba(255, 255, 255, 0.02)", border: "1px solid rgba(255, 255, 255, 0.03)", padding: 8, borderRadius: 12, textAlign: "center", display: "flex", flexDirection: "column", justifyContent: "space-between", minHeight: 52 }}>
                    <span style={{ fontSize: 9, color: "rgba(255,255,255,0.4)", fontWeight: 800, display: "block" }}>ENT.</span>
                    <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "100%", flex: 1, marginTop: 4 }}>
                      {model.enterpriseVal === "✕" ? <span className="dash">✕</span> : model.enterpriseVal}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* See more full features CTA */}
          <div style={{ display: "flex", justifyContent: "center", marginTop: 24, padding: "0 16px" }}>
            <button
              onClick={() => setIsModalOpen(true)}
              style={{
                width: "100%",
                background: "linear-gradient(90deg, #5346FF 0%, #9D39FF 100%)",
                border: "none",
                borderRadius: 16,
                padding: "16px 24px",
                color: "#fff",
                fontSize: 14,
                fontWeight: 800,
                cursor: "pointer",
                boxShadow: "0 8px 24px rgba(83, 70, 255, 0.3)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                transition: "transform 0.2s ease, box-shadow 0.2s ease"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-2px)";
                e.currentTarget.style.boxShadow = "0 12px 30px rgba(83, 70, 255, 0.5)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 8px 24px rgba(83, 70, 255, 0.3)";
              }}
            >
              <span>See full features comparison</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12"></line>
                <polyline points="12 5 19 12 12 19"></polyline>
              </svg>
            </button>
          </div>

          {/* Slide-up Drawer Modal */}
          {isModalOpen && mounted && typeof document !== "undefined" && createPortal(
            <div 
              className="modal-backdrop"
              style={{
                position: "fixed",
                inset: 0,
                backgroundColor: "rgba(0, 0, 0, 0.8)",
                backdropFilter: "blur(12px)",
                WebkitBackdropFilter: "blur(12px)",
                zIndex: 9999999,
                display: "flex",
                alignItems: "flex-end"
              }}
              onClick={() => setIsModalOpen(false)}
            >
              <div 
                className="modal-drawer"
                style={{
                  width: "100%",
                  height: "88vh",
                  background: "#0a0812",
                  borderTopLeftRadius: 32,
                  borderTopRightRadius: 32,
                  borderTop: "1px solid rgba(255, 255, 255, 0.1)",
                  display: "flex",
                  flexDirection: "column",
                  position: "relative"
                }}
                onClick={(e) => e.stopPropagation()}
              >
                {/* Drawer handle */}
                <div style={{ width: 36, height: 5, borderRadius: 999, background: "rgba(255, 255, 255, 0.2)", margin: "12px auto 8px" }} />

                {/* Header */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 20px 8px" }}>
                  <h3 style={{ margin: 0, color: "#fff", fontSize: 18, fontWeight: 900 }}>Compare All Models</h3>
                  <button 
                    onClick={() => setIsModalOpen(false)}
                    style={{
                      background: "rgba(255, 255, 255, 0.06)",
                      border: "1px solid rgba(255, 255, 255, 0.08)",
                      borderRadius: "50%",
                      width: 32,
                      height: 32,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#fff",
                      cursor: "pointer"
                    }}
                  >
                    ✕
                  </button>
                </div>

                {/* Navigation Tabs */}
                <div className="tab-slider" style={{ display: "flex", overflowX: "auto", gap: 8, padding: "8px 20px", borderBottom: "1px solid rgba(255, 255, 255, 0.06)", flexShrink: 0 }}>
                  {categoryTabs.map(tab => {
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        style={{
                          flex: "0 0 auto",
                          display: "flex",
                          alignItems: "center",
                          gap: 6,
                          padding: "10px 18px",
                          borderRadius: 999,
                          background: isActive ? "hsl(var(--primary))" : "rgba(255, 255, 255, 0.04)",
                          border: isActive ? "none" : "1px solid rgba(255, 255, 255, 0.06)",
                          color: "#fff",
                          fontSize: 13,
                          fontWeight: 800,
                          cursor: "pointer",
                          transition: "all 0.2s ease"
                        }}
                      >
                        <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center" }}>{tab.icon}</span>
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Mobile Tab Content Scrollable Area */}
                <div className="hide-scrollbar" style={{ flex: 1, overflowY: "auto", padding: "20px 0 40px" }}>
                  {getTabSections().map((section, idx) => (
                    <div key={idx} style={{ marginBottom: 28 }}>
                      <div style={{ 
                        fontSize: 13, 
                        fontWeight: 900, 
                        textTransform: "uppercase", 
                        letterSpacing: "0.08em", 
                        color: "rgba(255, 255, 255, 0.5)", 
                        padding: "0 20px 12px",
                        display: "flex",
                        alignItems: "center",
                        gap: 8
                      }}>
                        {renderSectionHeader(section.titleText)}
                      </div>
                      {renderMobileSectionCards(section)}
                    </div>
                  ))}
                </div>
              </div>
            </div>,
            document.body
          )}
        </>
      ) : (
        <>
          {sectionsToRender.map((section, sectionIndex) => {
            const isExpanded = !!expandedSections[section.type];
            
            // Get data rows for this section (either dynamic model list or static config list)
            const isStatic = section.isStatic;
            const rowsCount = isStatic ? getStaticCategoryRows(section.type).length : models.filter(m => m.type === section.type).length;
            const hasMoreThanFour = rowsCount > 4;

            // Compute rows to display based on expansion state
            let displayRowsNode: React.ReactNode = null;

            if (isStatic) {
              const staticRows = getStaticCategoryRows(section.type);
              const visibleRows = isExpanded ? staticRows : staticRows.slice(0, 4);

              displayRowsNode = visibleRows.map((r, rIdx) => {
                const hasCoin = typeof r.cost === "string" && (r.cost.includes("⚡") || r.cost.toLowerCase().includes("joules"));
                const costNode = hasCoin ? (
                  <span className="cost">
                    {r.cost.replace(/(⚡|Joules)/gi, "").trim()}<CoinIcon />
                  </span>
                ) : r.cost === "FREE" ? (
                  <span className="free-tag cost">FREE</span>
                ) : (
                  <span className="cost">{r.cost}</span>
                );

                return (
                  <tr key={rIdx}>
                    <td>
                      {r.name} {r.description && <span className="sub">{r.description}</span>}
                    </td>
                    <td>{costNode}</td>
                    <td>
                      <span className="vf">{r.freeVal === "✕" ? <span className="dash">✕</span> : r.freeVal}</span>
                    </td>
                    <td>
                      <span className="vs">{r.starterVal(starterCoins) === "✕" ? <span className="dash">✕</span> : r.starterVal(starterCoins)}</span>
                    </td>
                    <td>
                      <span className="vc">{r.creatorVal(creatorCoins) === "✕" ? <span className="dash">✕</span> : r.creatorVal(creatorCoins)}</span>
                    </td>
                    <td>
                      <span className="ve">{r.enterpriseVal(enterpriseCoins) === "✕" ? <span className="dash">✕</span> : r.enterpriseVal(enterpriseCoins)}</span>
                    </td>
                  </tr>
                );
              });
            } else {
              const categoryModels = models.filter(m => m.type === section.type);
              const visibleModels = isExpanded ? categoryModels : categoryModels.slice(0, 4);

              displayRowsNode = visibleModels.map((m, rIdx) => {
                const totalCost = getModelTotalCost(m);
                const freeAllowance = Math.floor(10 / totalCost);
                const starterAllowance = Math.floor(starterCoins / totalCost);
                const creatorAllowance = Math.floor(creatorCoins / totalCost);
                const enterpriseAllowance = Math.floor(enterpriseCoins / totalCost);

                const getDesktopCostNode = () => {
                  if (m.type === "audio" && m.costPerSecond !== undefined) {
                    return <span className="cost">{totalCost} <CoinIcon />/30s</span>;
                  }
                  if (m.type === "video" && m.costPerSecond !== undefined) {
                    return <span className="cost">{totalCost} <CoinIcon /></span>;
                  }
                  return <span className="cost">{totalCost} <CoinIcon /></span>;
                };

                const formatDesktopAllowance = (allowance: number, type: string) => {
                  if (allowance === 0) return <span className="dash">✕</span>;
                  if (type === "text") return `${allowance.toLocaleString()} gens`;
                  if (type === "image") return `${allowance.toLocaleString()} images`;
                  if (type === "vision") return `${allowance.toLocaleString()} runs`;
                  if (type === "audio") return `~${allowance.toLocaleString()} clips (30s)`;
                  if (type === "video") return `${allowance.toLocaleString()} videos`;
                  return `${allowance.toLocaleString()} gens`;
                };

                return (
                  <tr key={rIdx}>
                    <td>
                      {m.name} 
                      <span 
                        className="sub"
                        style={{
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          maxHeight: "2.8em",
                          lineHeight: "1.4em"
                        }}
                        title={m.description}
                      >
                        {m.description}
                      </span>
                    </td>
                    <td>{getDesktopCostNode()}</td>
                    <td>
                      <span className="vf">{formatDesktopAllowance(freeAllowance, m.type)}</span>
                    </td>
                    <td>
                      <span className="vs">{formatDesktopAllowance(starterAllowance, m.type)}</span>
                    </td>
                    <td>
                      <span className="vc">{formatDesktopAllowance(creatorAllowance, m.type)}</span>
                    </td>
                    <td>
                      <span className="ve">{formatDesktopAllowance(enterpriseAllowance, m.type)}</span>
                    </td>
                  </tr>
                );
              });
            }

            return (
              <section key={sectionIndex} className="pricing-guide-section" style={{ marginBottom: 44 }}>
                {section.titleText && (
                  <div className="pricing-guide-title">
                    {renderSectionHeader(section.titleText)}
                  </div>
                )}
                
                <div className="pricing-guide-content">
                  <table>
                    <thead>
                      <tr>
                        <th>Model Name</th>
                        <th>{getCostHeaderLabel(section.type)}</th>
                        <th className="th-free text-center">
                          Free <span className="plan-count">10<HeaderCoinIcon /></span>
                        </th>
                        <th className="th-s text-center">
                          Starter <span className="plan-count">{starterCoins.toLocaleString()}<HeaderCoinIcon /></span>
                        </th>
                        <th className="th-c text-center">
                          Creator <span className="plan-count">{creatorCoins.toLocaleString()}<HeaderCoinIcon /></span>
                        </th>
                        <th className="th-e text-center">
                          Enterprise <span className="plan-count">{enterpriseCoins.toLocaleString()}<HeaderCoinIcon /></span>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {displayRowsNode}
                    </tbody>
                  </table>
                </div>

                {hasMoreThanFour && (
                  <div style={{ display: "flex", justifyContent: "center", marginTop: 18 }}>
                    <button
                      onClick={() => toggleSection(section.type)}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 8,
                        padding: "10px 24px",
                        borderRadius: 999,
                        border: "1px solid rgba(255, 255, 255, 0.12)",
                        background: "rgba(255, 255, 255, 0.05)",
                        color: "#ffffff",
                        fontSize: 13,
                        fontWeight: 700,
                        cursor: "pointer",
                        backdropFilter: "blur(8px)",
                        WebkitBackdropFilter: "blur(8px)",
                        transition: "all 0.2s ease",
                        boxShadow: "0 4px 12px rgba(0, 0, 0, 0.2)",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = "rgba(255, 255, 255, 0.1)";
                        e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.25)";
                        e.currentTarget.style.transform = "translateY(-1px)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)";
                        e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.12)";
                        e.currentTarget.style.transform = "translateY(0)";
                      }}
                    >
                      <span>{isExpanded ? "Show Less" : `Show More (${rowsCount} Models)`}</span>
                      <span style={{
                        display: "inline-block",
                        transition: "transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)",
                        transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)",
                        fontSize: 10,
                      }}>
                        ▼
                      </span>
                    </button>
                  </div>
                )}
              </section>
            );
          })}
        </>
      )}
    </>
  );
}
