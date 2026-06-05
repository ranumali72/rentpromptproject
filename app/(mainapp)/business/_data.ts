export type Product = {
  slug: string;
  num: string;
  pill?: string;
  name: string;
  nameEm: string;
  short: string;
  tags: string[];
  cta: string;
  iconPath: string;
  hero: {
    eyebrow: string;
    title: string;
    titleEm: string;
    titleTail?: string;
    lede: string;
    metas: { num: string; numEm?: string; numTail?: string; label: string }[];
    primary: { label: string };
    // Optional — omit to show a single focused hero CTA. Keep only for a genuine
    // action (external resource / contact trigger), not a cross-page redirect.
    secondary?: { label: string; href?: string; external?: boolean };
    reel?: { label: string; duration: string };
    /**
     * Optional looping hero video shown on the right of the hero. When set, it
     * replaces the coded scene. Drop the file at `public/business/hero-videos/`
     * and reference it from the public root, e.g. `/business/hero-videos/edge-ai-box.mp4`.
     */
    heroVideo?: { src: string };
    tall?: boolean;
  };
  body: {
    kind: "checks" | "features";
    h2: string;
    h2Em: string;
    sub: string;
    checks?: string[];
    features?: { title: string; desc: string; iconPath: string }[];
    proofLabel: string;
    proofText: string;
    alt?: boolean;
    extra?: {
      h2: string;
      h2Em: string;
      h2Tail?: string;
      sub: string;
      specs: { label: string; val: string; valEm: string }[];
    };
  };
  // Final CTA. secondary/secondaryHref are optional — omit them to render a
  // single focused CTA instead of a generic "back to all" exit ramp.
  cta2: { title: string; titleEm: string; lede: string; primary: string; secondary?: string; secondaryHref?: string };
  // "Built on" — real technology stack (keys resolved in TechStack.tsx).
  // Optional heading overrides let a non-infra service (e.g. Talent) frame the
  // logo wall as competencies rather than "Built on / production stack".
  tech?: {
    note: string;
    stack: string[];
    eyebrow?: string;
    heading?: string;
    headingEm?: string;
    footer?: string;
  };
  // Per-item delivery models. Replaces the old hardcoded Cloud/Self/On-prem/White-label
  // strip so a hardware box, an API and a staffing service each show what actually applies.
  delivery: {
    title: string;
    titleEm: string;
    note: string;
    models: { icon: string; label: string }[];
  };
  seoTitle?: string;
  seoDescription?: string;
};

export type Service = Product;

export const PRODUCTS: Product[] = [
  {
    slug: "edge-ai-box",
    seoTitle: "Edge AI Box - Secure On-Premise AI Inference | RentPrompts",
    seoDescription: "Deploy private, low-latency AI inference at the edge with our hardware appliance. Keep your data within your security perimeter with air-gap ready support.",
    tech: {
      note: "A hardened, GPU-accelerated inference stack — containerised, air-gap ready and fully on-prem.",
      stack: ["nvidia", "linux", "docker", "kubernetes", "ollama", "pytorch", "meta", "huggingface"],
    },
    delivery: {
      title: "One appliance, ",
      titleEm: "run three ways.",
      note: "Partner hardware, sold and supported by RentPrompts — racked in your data centre, pushed to the edge, or fully air-gapped.",
      models: [
        { icon: "M3 21h18M5 21V7l8-4v18M19 21V11l-6-4", label: "On-Premise" },
        { icon: "M9 2v2M15 2v2M9 20v2M15 20v2M2 9h2M2 15h2M20 9h2M20 15h2M5 5h14v14H5zM9 9h6v6H9z", label: "Edge-Deployed" },
        { icon: "M3 11h18v11H3zM7 11V7a5 5 0 0 1 10 0v4", label: "Air-Gapped" },
        { icon: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19", label: "Managed Support" },
      ],
    },
    num: "New · Partner",
    pill: "New · Partner",
    name: "Edge AI ",
    nameEm: "Box",
    short:
      "A plug-in inference box that runs models on-prem, at the edge — no data leaves your building. Our partner's hardware, sold and supported by us.",
    tags: ["On-prem", "Low-latency", "Private", "Air-gapped", "Partner hardware"],
    cta: "Explore the box",
    iconPath:
      "M3 7h18v13H3zM7 7V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2M8 12h.01M12 12h.01",
    hero: {
      eyebrow: "New · Partner Product",
      title: "The ",
      titleEm: "Edge AI Box.",
      titleTail: " Inference that never leaves the building.",
      lede: "A plug-in appliance that runs modern AI models on-premise, right where your data is. No round-trips to the cloud, no data leaving your network — just fast, private inference you own. Our partner's hardware, sold and supported by RentPrompts.",
      metas: [
        { num: "<", numEm: "10", numTail: "ms", label: "Local inference latency" },
        { num: "", numEm: "0", label: "Bytes leave your network" },
        { num: "", numEm: "24/7", label: "Always-on, air-gap ready" },
      ],
      primary: { label: "Request a demo unit" },
      secondary: { label: "Partner spec sheet", href: "https://ddzone.xyz/edge-ai/box", external: true },
      heroVideo: { src: "https://assets.rentprompts.com/edge-ai-box-9abd26ae1962.mp4" },
    },
    body: {
      kind: "features",
      h2: "Why teams put a box ",
      h2Em: "on the floor.",
      sub: "When latency, privacy or sovereignty rules out the cloud, the model comes to you.",
      features: [
        { title: "Real-time latency", desc: "Inference happens locally, in single-digit milliseconds. Ideal for vision, robotics, retail and factory-floor decisions that can't wait on a network hop.", iconPath: "M13 2L3 14h9l-1 8 10-12h-9l1-8z" },
        { title: "Data stays home", desc: "Nothing is sent to an external API. The model runs inside your perimeter — air-gapped if you need it — so compliance and security sign off fast.", iconPath: "M3 11h18v11H3zM7 11V7a5 5 0 0 1 10 0v4" },
        { title: "Plug and run", desc: "Arrives pre-loaded and configured. Rack it, power it, point your apps at it. We handle model updates and remote support.", iconPath: "M12 2v6M12 16v6M2 12h6M16 12h6" },
      ],
      proofLabel: "Use it for",
      proofText: "Private chat over internal documents, computer vision on the production line, on-site transcription, and any workload where ::sending data to the cloud isn't an option.::",
      extra: {
        h2: "What's ",
        h2Em: "inside",
        h2Tail: " the box.",
        sub: "Indicative configuration — final specs are matched to your workload with our hardware partner.",
        specs: [
          { label: "Compute", val: "GPU", valEm: "accelerated" },
          { label: "Models", val: "LLM", valEm: "+ vision" },
          { label: "Deployment", val: "Rack", valEm: "/ edge" },
          { label: "Network", val: "Air-gap", valEm: "ready" },
        ],
      },
    },
    cta2: {
      title: "See the Edge AI Box ",
      titleEm: "run on your data.",
      lede: "We'll arrange a demo unit and benchmark it against your real workload before you commit.",
      primary: "Request a demo unit",
      secondary: "Pair with Infrastructure setup",
      secondaryHref: "/business/services/infrastructure",
    },
  },
  {
    slug: "hiringant",
    seoTitle: "HiringAnt - Self-Hosted AI Resume Screening & Scheduler | RentPrompts",
    seoDescription: "Screen resumes, rank candidates, and automate scheduling at scale. Deploy HiringAnt on-prem or in your cloud to reduce hiring time with complete data privacy.",
    tech: {
      note: "Self-hostable on a modern Python and TypeScript stack that drops straight into your existing ATS.",
      stack: ["python", "fastapi", "postgresql", "redis", "openai", "langchain", "nextjs", "docker"],
    },
    delivery: {
      title: "Same product, ",
      titleEm: "four delivery models.",
      note: "Pick the one that fits your security policy — every candidate's data can stay inside your perimeter.",
      models: [
        { icon: "M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z", label: "Cloud Hosted" },
        { icon: "M3 3h18v18H3zM3 9h18M9 21V9", label: "Self-Hosted" },
        { icon: "M3 21h18M5 21V7l8-4v18M19 21V11l-6-4", label: "On-Premise" },
        { icon: "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75", label: "White-Label" },
      ],
    },
    num: "P / 01",
    name: "HiringAnt",
    nameEm: ".ai",
    short:
      "A second pair of eyes on every resume and a scheduler that never misses a slot. Reads, ranks and shortlists in batches of thousands.",
    tags: ["Screening", "Sourcing", "Scheduling", "Self-hosted", "White-label"],
    cta: "View product",
    iconPath: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM19 8v6M22 11h-6",
    hero: {
      eyebrow: "Product · Hiring",
      title: "HiringAnt",
      titleEm: ".ai",
      titleTail: " — a second pair of eyes on every resume.",
      lede: "Reads, ranks and shortlists candidates in batches of thousands, runs first-round assessments, and books interviews on your calendar. Every applicant gets a reply — even the ones you reject.",
      metas: [
        { num: "9 → ", numEm: "3", numTail: " days", label: "Time to first interview" },
        { num: "", numEm: "3", label: "SaaS tools retired on deploy" },
        { num: "", numEm: "100%", label: "Candidates get a reply" },
      ],
      primary: { label: "Book a walkthrough" },
      reel: { label: "Reel / HiringAnt", duration: "01:42" },
      tall: true,
      heroVideo: { src: "https://assets.rentprompts.com/hiringant-1a0f120c4f81.mp4" },
    },
    body: {
      kind: "checks",
      h2: "What it ",
      h2Em: "does all day.",
      sub: "Built for recruiting firms, in-house talent teams and high-volume hiring.",
      checks: [
        "Reads, ranks and shortlists resumes in batches of thousands",
        "Sources candidates from your job posts and inbound channels",
        "Runs first-round assessments tailored to the role",
        "Books interviews on your calendar, with reminders both sides",
        "Sends every candidate a reply — even rejections",
        "Syncs with Greenhouse, Lever and your existing ATS",
      ],
      proofLabel: "In production",
      proofText: '"We closed three SaaS subscriptions the month we deployed. Time-to-first-interview went from nine days to under three." — ::Head of Talent, recruiting firm, Bangalore::',
    },
    cta2: {
      title: "Put it on ",
      titleEm: "your next req.",
      lede: "Self-host it or run it managed. Live in under an hour, owned by your team.",
      primary: "Book a walkthrough",
    },
  },
  {
    slug: "prepowl",
    seoTitle: "PrepOwl - Custom AI Tutoring & Adaptive Learning Platform | RentPrompts",
    seoDescription: "Deliver personalized study plans and adaptive mock tests with PrepOwl. Train learners on your own proprietary content safely within your own hosting environment.",
    tech: {
      note: "An adaptive learning engine on a private, self-hostable data stack — student records never leave your control.",
      stack: ["python", "pytorch", "postgresql", "redis", "openai", "huggingface", "nextjs", "docker"],
    },
    delivery: {
      title: "Same engine, ",
      titleEm: "four delivery models.",
      note: "Deploy on your cloud or ours — learner data stays inside your walls under your own brand.",
      models: [
        { icon: "M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z", label: "Cloud Hosted" },
        { icon: "M3 3h18v18H3zM3 9h18M9 21V9", label: "Self-Hosted" },
        { icon: "M3 21h18M5 21V7l8-4v18M19 21V11l-6-4", label: "On-Premise" },
        { icon: "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75", label: "White-Label" },
      ],
    },
    num: "P / 02",
    name: "PrepOwl",
    nameEm: ".ai",
    short:
      "A personal tutor for every learner. Built for coaching centres, corporate training and exam prep — answers from your material, not the open internet.",
    tags: ["Adaptive", "Mock tests", "Reports", "Self-hosted", "White-label"],
    cta: "View product",
    iconPath: "M4 19.5A2.5 2.5 0 0 1 6.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z",
    hero: {
      eyebrow: "Product · Learning",
      title: "PrepOwl",
      titleEm: ".ai",
      titleTail: " — a personal tutor for every learner.",
      lede: "Built for coaching centres, corporate training and exam prep. Generates a study plan for every learner, answers from your own material, runs adaptive mock tests, and reports progress to mentors, parents or L&D.",
      metas: [
        { num: "", numEm: "800+", label: "Learners per cohort, personalised" },
        { num: "", numEm: "0", label: "New mentors hired" },
        { num: ">", numEm: "70%", label: "Weekly active rate" },
      ],
      primary: { label: "Book a walkthrough" },
      reel: { label: "Reel / PrepOwl", duration: "02:08" },
      tall: true,
      heroVideo: { src: "https://assets.rentprompts.com/prepowl-c0792cba5de4.mp4" },
    },
    body: {
      kind: "checks",
      h2: "One engine, ",
      h2Em: "every learner.",
      sub: "Same platform for exam prep, onboarding, compliance and product training.",
      checks: [
        "Generates a study plan for every learner from their starting point",
        "Answers questions from your material, not the open internet",
        "Runs adaptive mock tests and surfaces weak areas",
        "Sends progress reports to mentors, parents or L&D leads",
        "Same engine for onboarding, compliance and product training",
        "Self-host so student data never leaves your control",
      ],
      proofLabel: "In production",
      proofText: '"800 students got personalised roadmaps without us hiring a single new mentor. Weekly active rate jumped past 70%." — ::Founder, UPSC coaching institute::',
    },
    cta2: {
      title: "Give every learner ",
      titleEm: "their own tutor.",
      lede: "Deploy on your cloud or ours. Your curriculum, your brand, your data.",
      primary: "Book a walkthrough",
    },
  },
  {
    slug: "ai-studio",
    seoTitle: "AI Studio - Unified AI Workspace & Governed Model Gateway | RentPrompts",
    seoDescription: "Manage all frontier and open-source models in one secure workspace. Track real-time AI spending by team, project, and prompt while maintaining full API control.",
    tech: {
      note: "One governed gateway in front of every major model provider and open-source runtime.",
      stack: ["openai", "anthropic", "meta", "qwen", "huggingface", "ollama", "docker", "kubernetes"],
    },
    delivery: {
      title: "One workspace, ",
      titleEm: "your control plane.",
      note: "Run it as managed SaaS, drop it inside your VPC, or self-host the whole console — with your own keys or ours.",
      models: [
        { icon: "M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z", label: "Cloud Hosted" },
        { icon: "M3 3h18v18H3zM3 9h18M9 21V9", label: "Self-Hosted VPC" },
        { icon: "M3 21h18M5 21V7l8-4v18M19 21V11l-6-4", label: "On-Premise" },
        { icon: "M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5", label: "Bring Your Own Keys" },
      ],
    },
    num: "P / 03",
    name: "AI ",
    nameEm: "Studio",
    short:
      "Every model in one workspace. One bill, one team, one place to see what's running — with spend by team, project and prompt in real time.",
    tags: ["100+ models", "One key", "Audit logs", "Self-hosted"],
    cta: "View product",
    iconPath: "M3 3h18v18H3zM3 9h18M9 21V9",
    hero: {
      eyebrow: "Product · Models",
      title: "AI ",
      titleEm: "Studio",
      titleTail: " — every model in one workspace.",
      lede: "One bill, one team, one place to see what's running. Access frontier and open-source models with a single API key, watch spend by team and project in real time, and switch providers without rewriting your code.",
      metas: [
        { num: "", numEm: "63", label: "Models, one workspace" },
        { num: "", numEm: "1", numTail: " key", label: "Across every provider" },
        { num: "", numEm: "84%", label: "Lower AI spend vs per-seat tools" },
      ],
      primary: { label: "Read the overview" },
      reel: { label: "Reel / AI Studio", duration: "02:24" },
      heroVideo: { src: "https://assets.rentprompts.com/ai-studio-c3664ff6e49c.mp4" },
    },
    body: {
      kind: "checks",
      h2: "Run the whole stack from ",
      h2Em: "one console.",
      sub: "For teams who are tired of eight tools that don't talk to each other.",
      checks: [
        "Access frontier and open-source models with one API key",
        "See spend by team, by project, by prompt — in real time",
        "Manage prompts, agents and workflows in a shared workspace",
        "Role-based access, audit logs and usage caps per team",
        "Switch model providers without rewriting the calling code",
        "Self-host the whole workspace inside your VPC",
      ],
      proofLabel: "In production",
      proofText: '"My CFO finally has the dashboard she\'d been asking for since 2024 — ::every model call, every team, every dollar.::" — VP Engineering, Fintech (Series B)',
    },
    cta2: {
      title: "One workspace. ",
      titleEm: "One legible bill.",
      lede: "Bring your own keys or buy credits. Self-host on day one.",
      primary: "Book a walkthrough",
    },
  },
  {
    slug: "channel-agents",
    seoTitle: "Channel Agents - WhatsApp, Instagram & Telegram AI Assistants | RentPrompts",
    seoDescription: "Deploy autonomous AI agents to WhatsApp, Instagram, and Telegram. Instantly support customers, capture leads, and take payments with persistent conversation memory.",
    tech: {
      note: "Real-time messaging infrastructure on the official channel APIs your customers already use.",
      stack: ["whatsapp", "instagram", "telegram", "node", "redis", "postgresql", "openai", "stripe"],
    },
    delivery: {
      title: "Same agents, ",
      titleEm: "four delivery models.",
      note: "Run on our cloud or inside yours — conversations and customer data stay exactly where you decide.",
      models: [
        { icon: "M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z", label: "Cloud Hosted" },
        { icon: "M3 3h18v18H3zM3 9h18M9 21V9", label: "Self-Hosted" },
        { icon: "M3 21h18M5 21V7l8-4v18M19 21V11l-6-4", label: "On-Premise" },
        { icon: "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75", label: "White-Label" },
      ],
    },
    num: "P / 04",
    name: "Channel ",
    nameEm: "Agents",
    short:
      "WhatsApp, Instagram and Telegram agents for the inboxes your customers already use. Sales, support, broadcasts, payments — reply window in seconds.",
    tags: ["WhatsApp", "Instagram", "Telegram", "White-label", "Self-hosted"],
    cta: "View product",
    iconPath: "M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z",
    hero: {
      eyebrow: "Product · Messaging",
      title: "Channel ",
      titleEm: "Agents",
      titleTail: " for the inboxes your customers live in.",
      lede: "WhatsApp, Instagram and Telegram agents that reply in seconds — qualifying leads, running support, sending broadcasts, taking payments and booking calls in-thread, with full conversation memory.",
      metas: [
        { num: "4h → ", numEm: "30s", label: "Reply window" },
        { num: "", numEm: "+38%", label: "Conversion on warm leads" },
        { num: "", numEm: "3", label: "Channels, one brain" },
      ],
      primary: { label: "Book a walkthrough" },
      reel: { label: "Reel / Channel Agents", duration: "01:30" },
      heroVideo: { src: "https://assets.rentprompts.com/channel-agents-e9f5323e364c.mp4" },
    },
    body: {
      kind: "features",
      h2: "One agent per channel. ",
      h2Em: "Same memory.",
      sub: "Three channel agents for messaging, twelve task agents for everything behind it.",
      features: [
        { title: "WhatsApp", desc: "Where most inbound actually lives. Sales, support, broadcasts, awareness drips, payment links and order taking.", iconPath: "M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 12.8-7.6 8.48 8.48 0 0 1 4 7.1z" },
        { title: "Instagram", desc: "Replies to DMs and comments, qualifies leads from your posts, routes warm conversations to a human and books calls in-thread.", iconPath: "M2 2h20v20H2zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM17.5 6.5h.01" },
        { title: "Telegram", desc: "Runs communities and 1:1 support — drips, moderation, payments and gated paid content, with full memory across both.", iconPath: "M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" },
      ],
      proofLabel: "In production",
      proofText: '"Our reply window went from four hours to under thirty seconds. ::Conversion on warm leads is up 38%.::" — Ops Lead, D2C wellness brand',
    },
    cta2: {
      title: "Stop replying on ",
      titleEm: "Tuesday.",
      lede: "Plug the agents into the channels you already use. Self-hosted and owned.",
      primary: "Book a walkthrough",
    },
  },
  {
    slug: "model-apis",
    seoTitle: "Model APIs - Pay-As-You-Go API for Text, Image, Audio & Video | RentPrompts",
    seoDescription: "Access multiple frontier AI models with a single API key. No monthly subscriptions or seat fees—pay only for what you call with credits that never expire.",
    tech: {
      eyebrow: "Models behind the key",
      heading: "Every frontier model,",
      headingEm: "one endpoint.",
      footer: "Text · image · audio · video — one key, no lock-in",
      note: "Frontier and open-source models across every modality — text, image, audio and video — all reachable through a single key.",
      stack: ["openai", "anthropic", "gemini", "meta", "qwen", "huggingface", "elevenlabs", "ollama"],
    },
    delivery: {
      title: "No subscription. ",
      titleEm: "Just credits and a key.",
      note: "Buy credits once and spend them across every model — no seats, no monthly fee, and they never expire.",
      models: [
        { icon: "M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6", label: "Pay-as-you-go" },
        { icon: "M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5", label: "One API Key" },
        { icon: "M18.178 8c5.096 0 5.096 8 0 8-5.095 0-7.133-8-12.739-8-4.585 0-4.585 8 0 8 5.606 0 7.644-8 12.74-8z", label: "Never Expires" },
        { icon: "M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5", label: "Every Modality" },
      ],
    },
    num: "P / 05",
    name: "Model ",
    nameEm: "APIs",
    short:
      "Text, image, audio and video models behind one key. No subscription — buy credits once, spend them anywhere, they never expire.",
    tags: ["$0 / month", "Pay-as-you-go", "No expiry", "No subscription"],
    cta: "View product",
    iconPath: "M16 18l6-6-6-6M8 6l-6 6 6 6",
    hero: {
      eyebrow: "Product · Model APIs",
      title: "Text, image, audio, video. ",
      titleEm: "One key. No subscription.",
      lede: "Buy credits once and spend them across every model on the platform. No monthly fee, unlimited calls — the cap is your wallet — and credits never expire. They sit in your account until you use them.",
      metas: [
        { num: "$", numEm: "0", label: "Monthly fee" },
        { num: "", numEm: "∞", label: "Calls per month" },
        { num: "", numEm: "Never", label: "Credits expire" },
      ],
      primary: { label: "Get a key" },
      heroVideo: { src: "https://assets.rentprompts.com/model-apis-0cd65883e633.mp4" },
    },
    body: {
      kind: "features",
      h2: "Every modality, ",
      h2Em: "behind one key.",
      sub: "Buy credits, spend them across text, image, audio and video. Switch models freely.",
      alt: true,
      features: [
        { title: "Text", desc: "Chat, completions, embeddings. GPT · Claude · Llama · Mistral · Qwen.", iconPath: "M4 7V4h16v3M9 20h6M12 4v16" },
        { title: "Image", desc: "Generate, edit, upscale. SDXL · Flux · Imagen · Ideogram · DALL·E.", iconPath: "M3 3h18v18H3zM9 9a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM21 15l-5-5L5 21" },
        { title: "Audio", desc: "Speech-to-text, text-to-speech, voice clone. Whisper · ElevenLabs · Deepgram.", iconPath: "M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3zM19 10v2a7 7 0 0 1-14 0v-2M12 19v4" },
        { title: "Video", desc: "Text-to-video, image-to-video, lip-sync. Veo · Runway · Kling · Sora-class.", iconPath: "M2 5h14v14H2zM22 8l-6 4 6 4V8z" },
      ],
      proofLabel: "In production",
      proofText: '"One key. Eleven providers. ::Saved us six weeks of integration work:: and our billing is finally legible." — Staff Engineer, media tech',
    },
    cta2: {
      title: "Pay only for what you ",
      titleEm: "call.",
      lede: "No subscription, no seat fees, no expiry. Just credits and one key.",
      primary: "Get a key",
    },
  },
];

export const SERVICES: Service[] = [
  {
    slug: "infrastructure",
    seoTitle: "AI Infrastructure Setup & GPU Serving Solutions | RentPrompts",
    seoDescription: "Provision GPUs, set up containerized model serving, and configure secure on-prem or cloud environments. Get enterprise-grade AI infrastructure tailored to your needs.",
    tech: {
      note: "Cloud-agnostic, infrastructure-as-code deployments stood up inside your security perimeter.",
      stack: ["nvidia", "linux", "docker", "kubernetes", "terraform", "aws", "gcp", "grafana"],
    },
    delivery: {
      title: "Built where your ",
      titleEm: "policy says it lives.",
      note: "On-prem, on-cloud or hybrid — handed over with runbooks, or kept fully managed by us.",
      models: [
        { icon: "M3 21h18M5 21V7l8-4v18M19 21V11l-6-4", label: "On-Premise" },
        { icon: "M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z", label: "On-Cloud" },
        { icon: "M16 18l6-6-6-6M8 6l-6 6 6 6", label: "Hybrid" },
        { icon: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19", label: "Fully Managed" },
      ],
    },
    num: "S / 01",
    name: "Infra",
    nameEm: "structure",
    short:
      "On-prem and on-cloud AI infrastructure, set up end to end. GPUs, serving, scaling, observability — built inside your security perimeter.",
    tags: ["On-prem", "On-cloud", "GPU serving", "Air-gapped"],
    cta: "View service",
    iconPath: "M2 2h20v8H2zM2 14h20v8H2zM6 6h.01M6 18h.01",
    hero: {
      eyebrow: "Service · Infrastructure",
      title: "AI infrastructure, ",
      titleEm: "set up where you want it.",
      lede: "On-prem or on-cloud, we stand up the full serving stack — GPUs, model serving, scaling, monitoring and security — inside your perimeter. You get full control and full security; we handle the hard parts.",
      metas: [
        { num: "", numEm: "On-prem", label: "or on-cloud — your call" },
        { num: "", numEm: "GPU", label: "serving & autoscaling" },
        { num: "", numEm: "Air-gap", label: "ready deployments" },
      ],
      primary: { label: "Scope your setup" },
      heroVideo: { src: "https://assets.rentprompts.com/infrastructure-1ba3c59d26e9.mp4" },
    },
    body: {
      kind: "checks",
      h2: "What we ",
      h2Em: "stand up.",
      sub: "From a single GPU node to a multi-region cluster — built to your security policy.",
      checks: [
        "On-prem AI infrastructure inside your data centre",
        "On-cloud setup across AWS, GCP, Azure or sovereign cloud",
        "GPU provisioning, model serving and autoscaling",
        "Observability, logging, cost controls and usage caps",
        "Air-gapped and hardware-attested deployments",
        "Handover with runbooks, or fully managed by us",
      ],
      proofLabel: "The promise",
      proofText: "Your models, your data, your hardware — ::full control and full security,:: with the operational weight on our side.",
    },
    cta2: {
      title: "Build it ",
      titleEm: "your way.",
      lede: "On-prem, on-cloud, or a hybrid. We architect it before anything gets provisioned.",
      primary: "Scope your setup",
    },
  },
  {
    slug: "agentic-ai",
    seoTitle: "Agentic AI & Multi-Agent Workflow Engineering | RentPrompts",
    seoDescription: "Build and deploy custom multi-agent workflows, intelligent chatbots, and fine-tuned models on your proprietary data. Keep humans in the loop for high-risk operations.",
    tech: {
      note: "Composable agent orchestration grounded in your own data, on cloud or on-prem.",
      stack: ["python", "langchain", "openai", "anthropic", "pytorch", "ollama", "redis", "docker"],
    },
    delivery: {
      title: "Deployed where ",
      titleEm: "judgment stays in the loop.",
      note: "Cloud or on-prem, supervised — with humans kept exactly where they matter.",
      models: [
        { icon: "M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z", label: "Cloud Hosted" },
        { icon: "M3 21h18M5 21V7l8-4v18M19 21V11l-6-4", label: "On-Premise" },
        { icon: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19", label: "Fully Managed" },
        { icon: "M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11", label: "Human-in-Loop" },
      ],
    },
    num: "S / 02",
    name: "Agentic ",
    nameEm: "AI",
    short:
      "Chatbots, ClawBot deployments, multi-agent workflows and fine-tuning on your data. Set up on cloud or on-prem, with humans where judgment matters.",
    tags: ["ClawBot", "Workflows", "Fine-tuning", "On-prem"],
    cta: "View service",
    iconPath: "M4 8h16v12H4zM12 8V4M9 2h6M9 14h.01M15 14h.01",
    hero: {
      eyebrow: "Service · Agentic AI",
      title: "Operations that ",
      titleEm: "think for themselves.",
      lede: "Chatbots, ClawBot deployments, multi-agent workflows and fine-tuning on your own data — set up on cloud or on-prem. Agents that watch over themselves, escalate when they should, and keep humans where judgment matters.",
      metas: [
        { num: "", numEm: "Multi", label: "agent workflows" },
        { num: "", numEm: "Cloud", label: "or on-prem setup" },
        { num: "", numEm: "Human", label: "in the loop by design" },
      ],
      primary: { label: "Design a workflow" },
      heroVideo: { src: "https://assets.rentprompts.com/agentic-ai-59cea373dbd3.mp4" },
    },
    body: {
      kind: "features",
      h2: "Everything ",
      h2Em: "agentic,",
      sub: "Research, support, sales, document processing and internal copilots — composed and supervised.",
      alt: true,
      features: [
        { title: "Chatbots & copilots", desc: "Customer-facing and internal assistants grounded in your own knowledge base, on cloud or on-prem.", iconPath: "M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 12.8-7.6 8.48 8.48 0 0 1 4 7.1z" },
        { title: "ClawBot setup", desc: "Deploy and tune ClawBot for your environment — on cloud or fully on-prem, inside your security boundary.", iconPath: "M4 8h16v12H4zM12 8V4M9 2h6M9 14h.01M15 14h.01" },
        { title: "Multi-agent workflows", desc: "Research, outreach, qualification and document processing as agents that escalate to humans when needed.", iconPath: "M12 2v6M12 16v6M2 12h6M16 12h6" },
        { title: "Fine-tuning", desc: "Model customization and fine-tuning on your data, so agents speak in your voice and your domain.", iconPath: "M12 20h9M3 20l9-16 9 16M9 20l3-6 3 6" },
      ],
      proofLabel: "In production",
      proofText: '"Fairfax cleared a renewal cycle of 1,000+ policies without emergency hiring. Underwriters kept final say. ::The AI handled the volume.::"',
    },
    cta2: {
      title: "Put an agent on the ",
      titleEm: "work nobody enjoys.",
      lede: "We design, build and supervise it — cloud or on-prem, humans in the loop.",
      primary: "Design a workflow",
    },
  },
  {
    slug: "core-ml",
    seoTitle: "Core ML - Custom Model Training, Datasets & ML Consulting | RentPrompts",
    seoDescription: "Develop bespoke machine learning models from the ground up. Get end-to-end dataset curation, model training, evaluation, and applied R&D services.",
    tech: {
      note: "The full ML lifecycle on a research-grade training, tracking and evaluation stack.",
      stack: ["python", "pytorch", "tensorflow", "huggingface", "sklearn", "numpy", "jupyter", "mlflow"],
    },
    delivery: {
      title: "A model that's ",
      titleEm: "actually yours.",
      note: "Owned weights, owned data, owned evaluation — deployed wherever you choose.",
      models: [
        { icon: "M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5", label: "Owned Weights" },
        { icon: "M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z", label: "Cloud Hosted" },
        { icon: "M3 21h18M5 21V7l8-4v18M19 21V11l-6-4", label: "On-Premise" },
        { icon: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6", label: "Handover + Runbooks" },
      ],
    },
    num: "S / 03",
    name: "Core ",
    nameEm: "ML",
    short:
      "Model building from the ground up — training, testing, evaluation. Custom datasets, custom model creation, ML consulting and applied R&D.",
    tags: ["Training", "Datasets", "R&D", "Custom models"],
    cta: "View service",
    iconPath: "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 2v4M12 18v4M2 12h4M18 12h4M5 5l2.5 2.5M16.5 16.5L19 19M19 5l-2.5 2.5M7.5 16.5L5 19",
    hero: {
      eyebrow: "Service · Core ML",
      title: "Custom models, ",
      titleEm: "built on your data.",
      lede: "When off-the-shelf models aren't enough, we build them. Training, testing and evaluation; dataset creation and curation; custom model creation; ML consulting and applied R&D — all the way to production.",
      metas: [
        { num: "", numEm: "Owned", label: "weights & data" },
        { num: "", numEm: "Custom", label: "datasets & models" },
        { num: "", numEm: "R&D", label: "to production" },
      ],
      primary: { label: "Talk to an ML lead" },
      heroVideo: { src: "https://assets.rentprompts.com/core-ml-b83b5ea0122d.mp4" },
    },
    body: {
      kind: "checks",
      h2: "The full ML ",
      h2Em: "lifecycle.",
      sub: "From a research question to a model running in production, evaluated against metrics that matter.",
      checks: [
        "Model building — training, testing and evaluation",
        "Dataset creation, labelling and curation",
        "Custom model creation for your domain",
        "Model customization and fine-tuning on your data",
        "ML consulting — architecture, feasibility, strategy",
        "Applied R&D for novel or frontier problems",
      ],
      proofLabel: "How we work",
      proofText: "Every model is measured against a metric you already care about — accuracy, cost, latency or throughput. ::Not vanity benchmarks.::",
    },
    cta2: {
      title: "A model that's ",
      titleEm: "actually yours.",
      lede: "Owned weights, owned data, owned evaluation. Deployed where you choose.",
      primary: "Talk to an ML lead",
    },
  },
  {
    slug: "content",
    seoTitle: "AI-Driven Content Creation at Scale | RentPrompts",
    seoDescription: "Generate high-velocity, on-brand social media creatives, ad performance graphics, and product explainers with advanced multimodal AI pipelines and human quality review.",
    tech: {
      eyebrow: "Made & shipped with",
      heading: "Built for the feed,",
      headingEm: "not the server room.",
      footer: "Reels, video, audio & design — produced and published",
      note: "AI generation engines feed creative tools and ship straight to the channels your audience already scrolls — reels, video, audio and on-brand design.",
      stack: ["youtube", "instagram", "tiktok", "adobe", "canva", "figma", "elevenlabs", "openai"],
    },
    delivery: {
      title: "Send a brief, ",
      titleEm: "ship on-brand.",
      note: "A managed production line with human review, delivered to your channels in days — not months.",
      models: [
        { icon: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19", label: "Managed Service" },
        { icon: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6", label: "By the Brief" },
        { icon: "M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5", label: "At Volume" },
        { icon: "M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11", label: "Human-Reviewed" },
      ],
    },
    num: "S / 04",
    name: "Content ",
    nameEm: "Creation",
    short:
      "Social media content, performance creative, product videos and training assets — produced through multimodal pipelines, reviewed by humans.",
    tags: ["Social", "Video", "At volume", "Human-reviewed"],
    cta: "View service",
    iconPath: "M2 3h20v14H2zM2 21h20M8 7h8M8 11h5",
    hero: {
      eyebrow: "Service · Content Creation",
      title: "A creative team that ",
      titleEm: "doesn't sleep",
      titleTail: " or miss briefs.",
      lede: "Social media content, performance creatives, product videos and training assets — produced through multimodal pipelines, reviewed by humans, delivered in days. On-brand, at volume, at a fraction of the cost.",
      metas: [
        { num: "", numEm: "1000×", label: "Production velocity" },
        { num: "", numEm: "65%", label: "Lower creative cost" },
        { num: "", numEm: "Days", label: "Not months" },
      ],
      primary: { label: "Brief us" },
      reel: { label: "Reel / Content Studio", duration: "01:24" },
      tall: true,
      heroVideo: { src: "https://assets.rentprompts.com/content-72d47c8c0607.mp4" },
    },
    body: {
      kind: "checks",
      h2: "What we ",
      h2Em: "produce.",
      sub: "One consolidated content service — every format your channels need.",
      checks: [
        "Social media content — posts, reels, carousels, at volume",
        "Performance ad creatives for paid campaigns",
        "Product feature and explainer videos",
        "Course, training and enablement assets",
        "Branded image libraries and sales visuals",
        "Human review baked into every pipeline",
      ],
      proofLabel: "In production",
      proofText: '"We briefed on a Monday and had a thousand on-brand creatives by Tuesday afternoon. ::Neither we nor our agency could believe it.::" — Director of Growth, Quantic',
    },
    cta2: {
      title: "Ship a ",
      titleEm: "quarter's content",
      lede: "Send a brief. We produce, you review, it ships on-brand.",
      primary: "Brief us",
    },
  },
  {
    slug: "automations",
    seoTitle: "Custom AI Business Process Automations | RentPrompts",
    seoDescription: "Automate lead generation, CRM sync, invoicing, and complex document parsing. Wire custom task agents directly into your existing software stack.",
    tech: {
      note: "Workflow orchestration wired into the tools your team already runs.",
      stack: ["python", "n8n", "zapier", "hubspot", "salesforce", "stripe", "slack", "postgresql"],
    },
    delivery: {
      title: "Wired into the ",
      titleEm: "stack you own.",
      note: "Built into your existing tools and run with humans in control of anything that matters.",
      models: [
        { icon: "M16 18l6-6-6-6M8 6l-6 6 6 6", label: "Your Stack" },
        { icon: "M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z", label: "Cloud Hosted" },
        { icon: "M3 3h18v18H3zM3 9h18M9 21V9", label: "Self-Hosted" },
        { icon: "M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11", label: "Human-in-Loop" },
      ],
    },
    num: "S / 05",
    name: "Auto",
    nameEm: "mations",
    short:
      "Customised workflows that take the busywork off your team — research, outreach, document processing, CRM sync, payments. Wired into your stack.",
    tags: ["Workflows", "Integrations", "Human-in-loop"],
    cta: "View service",
    iconPath: "M12 2v6M12 16v6M2 12h6M16 12h6M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",
    hero: {
      eyebrow: "Service · Automations",
      title: "Custom workflows that ",
      titleEm: "run the busywork.",
      lede: "The operational work your team keeps re-doing — research, outreach, lead-gen, scheduling, document processing, CRM sync, payments — built as customised workflows wired into the tools you already own.",
      metas: [
        { num: "", numEm: "Custom", label: "workflows, your stack" },
        { num: "", numEm: "CRM", label: "& payment integrations" },
        { num: "", numEm: "Human", label: "in the loop" },
      ],
      primary: { label: "Map your workflow" },
      heroVideo: { src: "https://assets.rentprompts.com/automations-0f8cd075db10.mp4" },
    },
    body: {
      kind: "features",
      h2: "Composable ",
      h2Em: "task agents.",
      sub: "Run them with humans in the loop. Replace the work nobody enjoys doing twice.",
      alt: true,
      features: [
        { title: "Research & monitoring", desc: "Market scans, competitor checks, pipeline tracking and weekly briefs your team will actually read.", iconPath: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-4-4" },
        { title: "Outreach & lead-gen", desc: "Personalised multi-touch sequences, prospect lists from your ICP, scoring and qualification.", iconPath: "M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" },
        { title: "Ops & CRM sync", desc: "Scheduling, email triage, document processing and auto-sync to HubSpot, Pipedrive or Salesforce.", iconPath: "M3 4h18v16H3zM3 10h18M8 4v16" },
        { title: "Payments & engagement", desc: "Checkout links, reconciliation and receipts via Stripe, Razorpay or UPI; re-engagement across channels.", iconPath: "M2 5h20v14H2zM2 10h20" },
      ],
      proofLabel: "In production",
      proofText: '"It books more qualified meetings overnight than my SDR team does in a week. ::And it never asks for a raise.::" — Co-founder, B2B SaaS, Berlin',
    },
    cta2: {
      title: "Automate the ",
      titleEm: "second time",
      lede: "Bring a repetitive workflow. We'll wire it into your stack and keep humans in control.",
      primary: "Map your workflow",
    },
  },
  {
    slug: "talent",
    seoTitle: "Vetted AI Engineers & Builders on Demand | RentPrompts",
    seoDescription: "Hire from our global network of 31,000+ vetted AI developers, researchers, and automation experts. Flexible project-based, part-time, or full-time staffing.",
    tech: {
      eyebrow: "Fluent in",
      heading: "The tools the bench",
      headingEm: "already knows.",
      footer: "Vetted on real projects, not résumés",
      note: "Every builder is vetted on the modern AI engineering stack — these are the tools they ship with, day one.",
      stack: ["python", "pytorch", "huggingface", "langchain", "react", "node", "docker", "github"],
    },
    delivery: {
      title: "Hire on ",
      titleEm: "your terms.",
      note: "Scale the bench up or down and pay for outcomes — conflict resolution sits on our side, not yours.",
      models: [
        { icon: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 20a8 8 0 0 1 16 0", label: "Full-Time" },
        { icon: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8v4", label: "Part-Time" },
        { icon: "M20 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2zM16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2", label: "Project-Based" },
        { icon: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 3", label: "Hourly" },
      ],
    },
    num: "S / 06",
    name: "Talent on ",
    nameEm: "Demand",
    short:
      "Hire from a community of 31,000+ vetted AI builders. Full-time, part-time, project-to-project or hourly — flexed to your business needs.",
    tags: ["Contractual", "Hourly", "Project", "Full-time", "On demand"],
    cta: "View service",
    iconPath: "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75",
    hero: {
      eyebrow: "Service · Talent on Demand",
      title: "The bench you've been trying to hire, ",
      titleEm: "already assembled.",
      lede: "A community of 31,000+ vetted AI builders — engineers, creators, researchers and automation specialists. Hire with full flexibility: full-time, part-time, project-to-project or hourly, aligned to your business needs.",
      metas: [
        { num: "", numEm: "31K+", label: "Vetted builders on call" },
        { num: "", numEm: "0%", label: "Placement fees" },
        { num: "", numEm: "Post-paid", label: "Pay on delivery" },
      ],
      primary: { label: "Hire a builder" },
      secondary: { label: "Post a brief" },
      heroVideo: { src: "https://assets.rentprompts.com/talent-b1ef90e6c3da.mp4" },
    },
    body: {
      kind: "features",
      h2: "Hire on ",
      h2Em: "your terms.",
      sub: "Flexibility built for how work actually happens — scale up, scale down, pay for outcomes.",
      features: [
        { title: "Full-time & part-time", desc: "Embed dedicated builders into your team for as long as the roadmap needs them.", iconPath: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 20a8 8 0 0 1 16 0" },
        { title: "Project to project", desc: "Stand up a squad for a specific build, then stand it down. No long-term overhead.", iconPath: "M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" },
        { title: "Hourly", desc: "Tap specialist skills by the hour for reviews, spikes and short-cycle execution.", iconPath: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 3" },
        { title: "Contractual hiring", desc: "Fixed-term contracts with vetted builders, aligned to deliverables and your business needs.", iconPath: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M9 15l2 2 4-4" },
      ],
      proofLabel: "How it works",
      proofText: "Post a brief. Builders ship proposals. You pick one. They build. ::You pay only when the deliverable is approved.:: Conflict resolution sits on our side, not yours.",
    },
    cta2: {
      title: "Skip the ",
      titleEm: "ninety-day",
      lede: "Tell us what you need shipped. We'll match you with builders who can start now.",
      primary: "Hire a builder",
    },
  },
];

export type Testimonial = {
  initials: string;
  quote: string;
  author: string;
  org: string;
  role: string;
  location?: string;
  tag?: string;
  logoUrl?: string;
  imageUrl: string;
  accent: string;
};

export const TESTIMONIALS: Testimonial[] = [
  {
    initials: "PU",
    quote: 'We rolled an AI tutor out across departments without hiring a single new mentor. ::Engagement is up across the board:: and the content stays inside our walls.',
    author: "Director, Centre for Learning",
    org: "Punjab University",
    role: "Higher Education",
    location: "Chandigarh, India",
    tag: "PrepOwl",
    logoUrl: "/images/logos/punjab-university.png",
    imageUrl: "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1100&q=82",
    accent: "#a78bfa",
  },
  {
    initials: "MD",
    quote: 'Compliance signed off in forty-eight hours because nothing left our network. ::That has literally never happened:: in my career before.',
    author: "VP, Clinical Systems",
    org: "Medanta",
    role: "Healthcare",
    location: "Gurugram, India",
    tag: "Self-host",
    logoUrl: "/images/logos/medanta.png",
    imageUrl: "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=1100&q=82",
    accent: "#c4b5fd",
  },
  {
    initials: "FF",
    quote: 'Renewal season used to mean emergency hiring and weekend shifts. This year it ::just happened:: — quietly, on time, in budget.',
    author: "VP, Underwriting Operations",
    org: "Fairfax Group",
    role: "Insurance",
    location: "Global",
    tag: "Agentic Workflows",
    logoUrl: "/images/logos/fairfax.png",
    imageUrl: "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=1100&q=82",
    accent: "#818cf8",
  },
  {
    initials: "OG",
    quote: 'We trained our delivery teams on the same engine we use for onboarding. ::One stack, every business line:: across the group.',
    author: "Group Head, L&D",
    org: "Odyssey Group of Companies",
    role: "Conglomerate",
    location: "Global",
    tag: "AI Studio",
    imageUrl: "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1100&q=82",
    accent: "#a78bfa",
  },
  {
    initials: "AP",
    quote: 'We run cohorts of thousands and the curriculum finally adapts to each learner. ::Drop-off in week three is no longer a thing:: we plan around.',
    author: "Head of Academic Delivery",
    org: "Aptech",
    role: "Skilling & EdTech",
    location: "Mumbai, India",
    tag: "PrepOwl",
    logoUrl: "/images/logos/aptech.png",
    imageUrl: "https://images.unsplash.com/photo-1523580846011-d3a5bc25702b?auto=format&fit=crop&w=1100&q=82",
    accent: "#f59e0b",
  },
  {
    initials: "LC",
    quote: 'What used to take us four months ::now takes four weeks.:: We didn\'t replace the team — we gave them ten times the throughput.',
    author: "Head of Content Production",
    org: "Learning Curve Technologies",
    role: "EdTech",
    location: "India",
    tag: "Content Studio",
    imageUrl: "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1100&q=82",
    accent: "#a78bfa",
  },
  {
    initials: "QT",
    quote: 'We briefed on a Monday and had a thousand on-brand creatives by Tuesday afternoon. Our agency couldn\'t believe the file we sent them. ::Neither could we.::',
    author: "Director of Growth Marketing",
    org: "Quantic",
    role: "Technology",
    location: "India",
    tag: "Content Studio",
    imageUrl: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1100&q=82",
    accent: "#f59e0b",
  },
  {
    initials: "SX",
    quote: 'The bounty model is the part we didn\'t think we\'d love. We post the brief, see proposals, pick the strongest, and ::pay only when it lands.::',
    author: "Chief Operating Officer",
    org: "Mid-market SaaS",
    role: "Series B",
    location: "Singapore",
    tag: "Talent on Demand",
    imageUrl: "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1100&q=82",
    accent: "#c4b5fd",
  },
  {
    initials: "AR",
    quote: 'We closed three SaaS subscriptions the month we deployed. Time-to-first-interview went from ::nine days to under three.::',
    author: "Priya R.",
    org: "Apex Recruiting",
    role: "Head of Talent Acquisition",
    location: "Bangalore, India",
    tag: "HiringAnt",
    logoUrl: "/images/logos/apex-recruiting.png",
    imageUrl: "https://assets.rentprompts.com/testimonial-apex-d2d84594dd64.webp",
    accent: "#a78bfa",
  },
  {
    initials: "CP",
    quote: '800 students got personalised roadmaps without us hiring a single new mentor. ::Weekly active rate jumped past 70%.::',
    author: "Vikram K.",
    org: "Chanakya Prep",
    role: "Founder & Director",
    location: "Delhi, India",
    tag: "PrepOwl",
    logoUrl: "/images/logos/chanakya-prep.png",
    imageUrl: "https://assets.rentprompts.com/testimonial-chanakya-f165e1eaced2.webp",
    accent: "#818cf8",
  },
  {
    initials: "PZ",
    quote: 'My CFO finally has the dashboard she\'d been asking for since 2024 — ::every model call, every team, every dollar.::',
    author: "Amrita T.",
    org: "PayZest",
    role: "VP of Engineering",
    location: "Mumbai, India",
    tag: "AI Studio",
    logoUrl: "/images/logos/payzest.png",
    imageUrl: "https://assets.rentprompts.com/testimonial-payzest-ee290ab43c67.webp",
    accent: "#c4b5fd",
  },
  {
    initials: "AW",
    quote: 'Our reply window went from four hours to under thirty seconds. ::Conversion on warm leads is up 38%.::',
    author: "Rohan J.",
    org: "Aura Wellness",
    role: "Head of Operations",
    location: "Pune, India",
    tag: "Channel Agents",
    logoUrl: "/images/logos/aura-wellness.png",
    imageUrl: "https://assets.rentprompts.com/testimonial-aura-f01f3baca38f.webp",
    accent: "#22c55e",
  },
  {
    initials: "DL",
    quote: '::Eleven days to launch:: the whole stack under our own brand. Our agency now sells AI hiring as a product line.',
    author: "Diego L.",
    org: "Recruitment agency, Mexico City",
    role: "Founder · White-label",
    location: "Mexico City, Mexico",
    tag: "White-label",
    imageUrl: "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1100&q=82",
    accent: "#f59e0b",
  },
  {
    initials: "SK",
    quote: 'Moving off per-seat tools ::cut our AI spend by 84%.:: Same output. Same team. Smaller invoice.',
    author: "Sneha K.",
    org: "Sales agency, Pune",
    role: "COO · Full stack",
    location: "Pune, India",
    tag: "Full stack",
    imageUrl: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1100&q=82",
    accent: "#a78bfa",
  },
  {
    initials: "JB",
    quote: 'Runs our 12,000-member community — moderation, payments, drips. ::Three full-time roles we never had to hire.::',
    author: "James B.",
    org: "Crypto education",
    role: "Community Lead · Telegram",
    location: "London, UK",
    tag: "Telegram",
    imageUrl: "https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=1100&q=82",
    accent: "#38bdf8",
  },
  {
    initials: "NP",
    quote: 'One key. Eleven providers. Saved us ::six weeks of integration work:: and our billing is finally legible.',
    author: "Nikhil P.",
    org: "Media tech",
    role: "Staff Engineer · Model APIs",
    location: "Bangalore, India",
    tag: "Model APIs",
    logoUrl: "https://assets.rentprompts.com/model-apis-aedc3fac74fb.webp",
    imageUrl: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1100&q=82",
    accent: "#818cf8",
  },
  {
    initials: "MS",
    quote: 'It ::books more qualified meetings overnight:: than my SDR team does in a week. And it never asks for a raise.',
    author: "Marc S.",
    org: "B2B SaaS, Berlin",
    role: "Co-founder · Outreach Agent",
    location: "Berlin, Germany",
    tag: "Outreach Agent",
    imageUrl: "https://images.unsplash.com/photo-1556761175-4b46a572b786?auto=format&fit=crop&w=1100&q=82",
    accent: "#a78bfa",
  },
];
