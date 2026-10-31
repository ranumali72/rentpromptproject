// import React from "react";

// const roles = [
//   { name: "Creator", icon: "🎨" },
//   { name: "Builder", icon: "⚙️" },
//   { name: "Digital Seller", icon: "📦" },
//   { name: "Business", icon: "🏢" },
//   { name: "Learner", icon: "🎓" },
// ];

// const earningsData = [
//   {
//     title: "Cinematic Portrait Prompt Pack",
//     subtitle: "Used 342 times · Running on Flux",
//     amount: "+₹8,640",
//   },
//   {
//     title: "Marketing Copy Agent",
//     subtitle: "24 active users · Monthly recurring",
//     amount: "+₹4,200",
//   },
//   {
//     title: "Prompt Battle — 1st Place",
//     subtitle: "Community vote · This week",
//     amount: "+500 J",
//   },
// ];

// export default function DiffPeople() {

//   return (
//     <section className="w-full min-h-screen  text-white px-6 md:px-16 py-16">
      
//       {/* TOP TEXT */}
//       <div className="text-center max-w-4xl mx-auto">
        

//         <h1 className="text-3xl md:text-5xl font-bold leading-tight">
//           Tell us who you are.
//         </h1>

//         <h2 className="text-3xl md:text-5xl font-bold text-primary mt-2">
//           We'll show you exactly what you unlock.
//         </h2>

//         <p className="text-gray-400 mt-6">
//           One platform. Five very different reasons to be here. Find yourself —
//           then take your first step.
//         </p>

//         {/* ROLE SELECTOR */}
//         {/* <div className="flex flex-wrap justify-center gap-3 mt-8">
//           {roles.map((role) => (
//             <button
//               key={role.name}
//               onClick={() => setActive(role.name)}
//               className={`px-5 py-2 rounded-full border transition-all duration-300 text-sm
//               ${
//                 active === role.name
//                   ? "bg-blue-500 text-black border-blue-500"
//                   : "border-gray-700 text-gray-300 hover:border-blue-400"
//               }`}
//             >
//               {role.icon} {role.name}
//             </button>
//           ))}
//         </div> */}

//       </div>

//       {/* MAIN GRID */}
//       <div className="grid md:grid-cols-2 gap-10 mt-16 items-center">
        
//         {/* LEFT CONTENT */}
//         <div>
         

//           <h3 className="text-3xl md:text-4xl font-bold leading-snug">
//             You create great AI work. It’s time that work created income —
//             <span className="text-primary"> on autopilot.</span>
//           </h3>

//           <p className="text-secondary-foreground mt-4">
//             Every prompt, every workflow, every great output you've made is
//             potential recurring income you're currently leaving on the table.
//           </p>

//           <p className="text-gray-400 mt-4">
//             You spend hours crafting prompts that produce stunning results.
//             You've built workflows that save time. Now monetize them.
//           </p>

//           {/* BULLETS */}
//           <ul className="mt-6 space-y-3 text-gray-300 text-sm">
//             <li>• List prompts, apps, agents & workflows</li>
//             <li>• Earn every time someone uses them</li>
//             <li>• Access all major AI models in one place</li>
//             <li>• Build reputation with challenges</li>
//             <li>• 0% commission on your earnings</li>
//           </ul>

//           {/* CTA */}
//           <div className="flex gap-4 mt-8 flex-wrap">
//             <button className="bg-gradient-to-tr from-violet-500 to-primary hover:bg-blue-700 px-6 py-3 rounded-lg font-medium">
//               List your first asset free →
//             </button>

//             <button className="border border-gray-600 px-6 py-3 rounded-lg hover:border-blue-400">
//               See what earns most
//             </button>
//           </div>
//         </div>

//         {/* RIGHT CARD */}
//         <div className="card-border bg-card  rounded-2xl p-6 shadow-xl">
//           <p className="text-secondary-foreground  text-sm mb-4">
//             YOUR EARNINGS THIS MONTH
//           </p>

//           <div className="space-y-4">
//             {earningsData.map((item, index) => (
//               <div
//                 key={index}
//                 className="flex justify-between items-center card-border bg-card p-4 rounded-xl border "
//               >
//                 <div>
//                   <p className="font-medium">{item.title}</p>
//                   <p className="text-secondary-foreground  text-xs">
//                     {item.subtitle}
//                   </p>
//                 </div>

//                 <span className="text-secondary-foreground font-semibold">
//                   {item.amount}
//                 </span>
//               </div>
//             ))}
//           </div>

//           {/* TOTAL */}
//           <div className="mt-6 flex justify-between items-center">
//             <p className="text-gray-400">Total earned</p>
//             <p className="text-2xl font-bold text-secondary-foreground ">₹13,840</p>
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// }
"use client";
import { SITE_STATS } from "@/lib/siteStats";
import Link from "next/link";
import { useState } from "react";
import {
  ImageIcon, Zap, Trophy, BarChart3, TrendingUp, HeartPulse,
  Paintbrush, Database, GraduationCap, Target, Users, FlaskConical, BookOpen, Mic,
  type LucideIcon,
} from "lucide-react";

// ─── Data ─────────────────────────────────────────────────────────────────────

const personas = [
  { id: "creator", icon: "", label: "Creator", mobileLabel: "Creator" },
  { id: "builder", icon: "", label: "Developer", mobileLabel: "Developer" },
  { id: "seller", icon: "", label: "Digital Seller", mobileLabel: "Seller" },
  { id: "business", icon: "", label: "Business", mobileLabel: "Business" },
  { id: "learner", icon: "", label: "Learner", mobileLabel: "Learner" },
];

const panelData = {
  creator: {
    tag: "For Creators",
    heading: "You create great AI work. It's time to make money with it on autopilot.",
    sub: "Every prompt, every workflow, every great output you've made is potential recurring income you're currently leaving on the table. That stops today.",
    body: [
      "Every asset you've built is passive income you're not collecting. RentPrompts gives it a home, a marketplace, and a permanent revenue stream.",
    ],
    bullets: [
      "List prompts, apps, agents, workflows and media bundles — earn Joules every time someone uses them",
      "Access every major model in Joules — cancel every separate subscription you have",
      "Take gig work with 0% commission — 100% of everything you earn is yours",
    ],
    cta:       { label: "Create your first asset free →", className: "bg-gradient-to-tr from-violet-500 to-primary to-40% hover:bg-violet-500 text-white", href: "/generate" },
    cta2:      { label: "See what earns most", href: "/community#leaderboard" },
    cardTitle: "Your earnings this month",
    cards: [
      { icon: ImageIcon, title: "Cinematic Portrait Prompt Pack", sub: "Used 342 times · Running on Flux",   value: "+$8,640", valueClass: "text-secondary-foreground", color: "text-blue-400" },
      { icon: Zap,       title: "Marketing Copy Agent",           sub: "24 active users · Monthly recurring", value: "+$4,200", valueClass: "text-secondary-foreground", color: "text-yellow-400" },
      { icon: Trophy,    title: "Prompt Battle — 1st Place",      sub: "Community vote · This week",          value: "+500 Credits",  valueClass: "text-secondary-foreground", color: "text-orange-400" },
    ],
    footer: { label: "Total earned this month", value: "$13,840", valueClass: "text-[#f5a623]" },
  },

  builder: {
    tag: "For Developer",
    heading: "No more juggling 6 API dashboards and surprise charges. Build what actually matters.",
    sub: "One API Token. Access every model. One joule credit wallet . In your currency via UPI or card — zero friction.",
    body: [
      "You want to experiment with multiple models in the same project ? RentPrompts gives you one unified API, one balance you can top up your way, and collaborate on real enterprise bounties that pay real money.",
      ],
    bullets: [
      "All major model APIs — text, image, video — in one SDK, one balance, charged in Joules",
      "Open enterprise bounties to collaborate on — 0% commission on everything you earnn",
      "No-code AI app builder — ship complete ",
      "Build your portfolio, get discovered, land freelance work or full-time roles",
    ],
    cta:       { label: "Get your API key →", className: "bg-gradient-to-tr from-violet-500 to-primary to-40% hover:bg-violet-500 text-white", href: "/apidocs" },
    cta2:      { label: "Browse open bounties", href: "/bounties" },
    cardTitle: "Open bounties right now",
    cards: [
      { icon: BarChart3,   title: "Customer Support Agent",             sub: "E-commerce startup · 3 days left", value: "$25,000", valueClass: "text-secondary-foreground", color: "text-emerald-400" },
      { icon: TrendingUp,  title: "Financial Data Extraction Workflow", sub: "Fintech · 5 days left",            value: "$18,000", valueClass: "text-secondary-foreground", color: "text-blue-400" },
      { icon: HeartPulse,  title: "Medical Report Summarizer",         sub: "HealthTech · 7 days left",         value: "$40,000", valueClass: "text-secondary-foreground", color: "text-rose-400" },
    ],
    footer: { label: "Commission on all bounty earnings", value: "0%", valueClass: "text-green-400" },
  },

  seller: {
    tag: "For Digital Sellers",
    heading: "Already selling AI assets? Here's the platform that was actually built for you.",
    sub: "Global marketplace. Zero listing cost. Fast Listing. Just you, your work, and buyers actively spending Joules on exactly what you make.",
    body: [
       "You're on Gumroad, Etsy, or your own site — selling prompts, templates, or datasets — dealing with USD payouts, payment friction, and platforms that treat your work like an afterthought. Agentic listing gets your products live in a minutes. A community of buyers is already here and actively spending. Three channel of distribution (Web, mobile app, and WhatsApp) in agentic fashion, reduce operation and sale " ,
    ],
    bullets: [
      "List prompts, agents, workflows, datasets, models, courses, and stock media — completely free",
      "Agentic listing gets your products live in minutes.",
      "Reach a global buyer base already here and actively spending Joules on what you sell",
      "Cash out in your currency — directly to your account",
    ],
    cta:       { label: "List your first product free →", className: "bg-gradient-to-tr from-violet-500 to-primary to-40% hover:bg-yellow-400 text-black", href: "/dashboard/create/product" },
    cta2:      { label: "See what sells most", href: "/community#communityStats" },
    cardTitle: "What you can list — all free",
    cards: [
      { icon: Paintbrush,    title: "Prompts",                    sub: "Text · Image · Video · Audio",    value: "Free to list", valueClass: "text-secondary-foreground", color: "text-purple-400" },
      { icon: Zap,           title: "Agents & Workflows",          sub: "Packaged AI automations",         value: "Free to list", valueClass: "text-secondary-foreground", color: "text-yellow-400" },
      { icon: Database,      title: "Datasets & Fine-tuned Models", sub: "Training data, model weights",   value: "Free to list", valueClass: "text-secondary-foreground", color: "text-cyan-400" },
      { icon: GraduationCap, title: "Courses & Stock Media",        sub: "Tutorials, images, audio, video", value: "Free to list", valueClass: "text-secondary-foreground", color: "text-emerald-400" },
    ],
    footer: null,
  },

  business: {
    tag: "For Businesses & Enterprises",
    heading: "No more managing AI vendors or chasing AI talent just reliable outcomes.",
    sub: "",
    body: [
      "Finding reliable AI talent through agencies is slow and expensive. RentPrompts gives you a single account covering every tool your team needs, and direct access to a vetted community of AI builders — on demand, for real deliverables, with zero placement fees, unbiased conflict resolution on any work that gets done.",
      ],
    bullets: [
      "Post paid bounties — define the task, set the reward, get results from 30,000+ verified builders",
      "Run POC-to-production projects with verified AI talent directly — no agencies, no markups",
      "Organize internal hackathons and build your own AI talent pipeline through bounties",
      "All AI tools on one Joule account — one invoice, not ten vendor bills every month",
      "Unbiased conflict resolution protect your money"
    ],
    cta: { label: "Talk to our team →", className: "bg-gradient-to-tr from-violet-500 to-primary to-40% hover:bg-violet-500 text-white", href: "/business"},
    cta2: { label: "Post your first bounty", href: "/dashboard/bounty/create?mode=manual" },
    cardTitle: "Enterprise capabilities",
    cards: [
      { icon: Target,       title: "Post Bounties",             sub: "Define a task, set a reward, get deliverables",  color: "text-rose-400" },
      { icon: Users,        title: `${SITE_STATS.membersFull} Verified Builders`,  sub: "Ranked by output quality, ready to work",        color: "text-blue-400" },
      { icon: FlaskConical, title: "POC Before You Commit",     sub: "Test ideas with real builders before full build", color: "text-emerald-400" },
      { icon: Trophy,       title: "Internal Hackathons",       sub: "Run innovation challenges at community scale",    color: "text-yellow-400" },
    ],
    footer: null,
  },

  learner: {
    tag: "For Learners",
    heading: "Move beyond learning  AI. Start earning from it — on the exact same platform, the same day.",
    sub: "The only gamified learning platform where completing a course earns you Joules you can spend on the models you just learned about. Your education pays for your experimentation.",
    body: [
      "You want to get into AI but you're unsure what to learn first, where to start, or how to stand out. RentPrompts is the only place where your learning directly converts into skills, tools, income, and real opportunities — because you learn it and apply it right here, in the same account, on the same day. ",
    ],
    bullets: [
      "Free courses to start — prompt engineering, vibe coding, no-code app building and more",
      "Earn Joules as you complete modules — spend them on real models immediately after",
      "Live instructor cohorts for structured, job-placement-focused programs",
      "Build your portfolio on the same platform where businesses post bounties and hire ",
    ],
    cta:       { label: "Play AI quest →", className: "bg-gradient-to-tr from-violet-500 to-primary to-40% hover:bg-violet-500 text-black", href: "/ai-games/say-what-you-see" },
    cta2:      { label: "See upcoming cohorts", href: "/ai-academy#courses" },
    cardTitle: "Inside the Academy",
    cards: [
      { icon: BookOpen,      title: "Free Courses",          sub: "Prompt engineering · APIs · AI tools · No-code", value: "Free + Joules", valueClass: "text-secondary-foreground", color: "text-blue-400" },
      { icon: Mic,           title: "Weekly Live Workshops", sub: "Trending tools and techniques, every week",      value: "Joules",       valueClass: "text-secondary-foreground", color: "text-purple-400" },
      { icon: GraduationCap, title: "8-Week Cohorts",        sub: "Job-placement support, real instructors",        value: "Premium",      valueClass: "text-secondary-foreground", color: "text-yellow-400" },
    ],
    footer: { label: "Joules earned while learning", value: "Spend on models →", valueClass: "text-green-400" },
  },
};

// ─── Sub-components (pure JSX — full Tailwind support) ────────────────────────

function CardRow({ icon: Icon, title, sub, value, valueClass, color }: { icon: LucideIcon; title: string; sub: string; value?: string; valueClass?: string; color?: string }) {
  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-white/[0.07] px-3 py-3 transition-colors duration-200 hover:border-white/15 md:items-center md:gap-3 md:px-4">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/[0.06] border border-white/[0.08] md:h-10 md:w-10">
        <Icon className={`h-4 w-4 md:h-5 md:w-5 ${color ?? "text-white/70"}`} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="truncate text-[13px] font-semibold text-white md:text-sm">{title}</p>
        <p className="truncate text-[11px] text-white/40 md:text-xs">{sub}</p>
      </div>
      {value && (
        <span className={`shrink-0 text-[13px] font-bold md:text-sm ${valueClass}`}>{value}</span>
      )}
    </div>
  );
}

function BulletItem({ text }) {
  return (
    <div className="flex gap-3">
      <div className="w-1.5 h-1.5 rounded-full bg-white/35 shrink-0 mt-[7px]" />
      <p className="text-sm text-white/65 leading-relaxed">{text}</p>
    </div>
  );
}

function Panel({ data }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const canCollapse = data.bullets.length > 0;

  return (
    <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-2 md:gap-10">

      {/* ── Left: Text ── */}
      <div className="min-w-0 px-1 md:px-0">
        <span className="text-[11px] font-semibold tracking-widest uppercase text-white/35 border border-white/15 px-3 py-1 rounded-sm">
          {data.tag}
        </span>

        <h3 className="font-extrabold text-white leading-tight mt-4 mb-3 text-[clamp(24px,3.5vw,40px)]"
          >
          {data.heading}
        </h3>

        <p className="mb-4 text-base italic leading-relaxed text-secondary-foreground md:text-lg">{data.sub}</p>

        <p className="mb-5 text-[15px] leading-[1.8] text-white/60 md:text-lg md:leading-[1.75]">
          {data.body.join(" ")}{" "}
          {canCollapse ? (
            <>
              <span className="text-white/35">...</span>{" "}
              <button
                type="button"
                onClick={() => setIsExpanded((value) => !value)}
                className="inline align-baseline text-sm font-semibold text-white/60 underline underline-offset-4 decoration-white/30 transition-colors duration-200 hover:text-white"
              >
                {isExpanded ? "Read less" : "Read more"}
              </button>
            </>
          ) : null}
        </p>

        {isExpanded ? (
          <div className="flex flex-col gap-3 mb-7">
            {data.bullets.map((b, i) => <BulletItem key={i} text={b} />)}
          </div>
        ) : null}

        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Link 
            href={data.cta.href} 
            className="w-full sm:w-auto"
            {...(data.cta.href.startsWith("http") || data.cta.href.includes("ai-academy") || data.cta.href.includes("apidocs") || data.cta.href.includes("business") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          >
            <button className={`w-full rounded-lg px-5 py-3 text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 cursor-pointer sm:w-auto ${data.cta.className}`}>
              {data.cta.label}
            </button>
          </Link>
          <Link 
            href={data.cta2.href} 
            className="w-full sm:w-auto"
            {...(data.cta2.href.startsWith("http") || data.cta2.href.includes("ai-academy") || data.cta2.href.includes("apidocs") || data.cta2.href.includes("business") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          >
            <button className="w-full rounded-lg border border-white/20 bg-transparent px-5 py-3 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:border-white/45 cursor-pointer sm:w-auto">
              {data.cta2.label}
            </button>
          </Link>
        </div>
      </div>

      {/* ── Right: Card panel ── */}
      <div className="card-border min-w-0 overflow-hidden rounded-2xl border-white/[0.08] bg-card p-4 md:mt-[51px] md:p-6">
        <p className="text-[11px] font-semibold tracking-widest uppercase text-white/35 mb-4">
          {data.cardTitle}
        </p>
        <div className="flex flex-col gap-2.5">
          {data.cards.map((c, i) => <CardRow key={i} {...c} />)}
        </div>
        {data.footer && (
          <>
            <div className="h-px bg-card my-3" />
            <div className="grid gap-2 px-1 md:flex md:items-center md:justify-between md:gap-3">
              <span className="min-w-0 text-xs leading-relaxed text-white/50 md:flex-1 md:pr-2 md:text-sm">
                {data.footer.label}
              </span>
              <span
                className={`block w-full text-left text-[15px] font-extrabold leading-[1.15] break-words md:w-auto md:text-xl ${data.footer.valueClass}`}
                style={{ fontFamily: "'Syne', sans-serif" }}>
                {data.footer.value}
              </span>
            </div>
          </>
        )}
      </div>

    </div>
  );
}

// ─── Tab switcher (pure DOM, no useState) ─────────────────────────────────────

function switchTab(id) {
  // 1. Update button styles
  document.querySelectorAll("[data-persona-btn]").forEach((btn) => {
    const htmlBtn = btn as HTMLElement;
    const active = htmlBtn.dataset.personaBtn === id;
    htmlBtn.dataset.active = active ? "true" : "false";
    // active styles
    htmlBtn.style.borderColor = active ? "#232ef5" : "rgba(255,255,255,0.2)";
    htmlBtn.style.background  = active ? "#2f35ad" : "transparent";
    htmlBtn.style.color       = active ? "#f3f1ee" : "rgba(255,255,255,0.6)";
  });

  // 2. Hide all panels
  document.querySelectorAll("[data-persona-panel]").forEach((panel) => {
    const htmlPanel = panel as HTMLElement;
    htmlPanel.classList.add("opacity-0", "translate-y-3", "pointer-events-none");
    htmlPanel.classList.remove("opacity-100", "translate-y-0", "pointer-events-auto");
    htmlPanel.style.display = "none";
  });

  // 3. Show the target panel with animation
  const target = document.querySelector(`[data-persona-panel="${id}"]`) as HTMLElement;
  if (!target) return;
  target.style.display = "block";

  // force reflow so transition fires
  void target.offsetHeight;

  target.classList.remove("opacity-0", "translate-y-3", "pointer-events-none");
  target.classList.add("opacity-100", "translate-y-0", "pointer-events-auto");
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function PersonaSection() {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&display=swap');
        [data-persona-panel] { transition: opacity 0.4s ease, transform 0.4s ease; }
      ` }} />

      <section id="personas" className="overflow-x-hidden px-6 py-[43px] md:px-5 md:py-12">
        <div className="mx-auto w-full max-w-5xl min-w-0">

          {/* ── Header ── */}
          <div className="text-center mb-12">
            {/* <p className="text-[11px] font-semibold tracking-[0.15em] text-white/40 uppercase mb-5">
              — Built for five different people
            </p> */}
            <h2 className="font-extrabold text-white leading-tight text-[clamp(30px,5.5vw,60px)]"
            >
              Tell us who you are.
            </h2>
            <h2 className="font-extrabold text-white leading-tight mb-5 text-[clamp(28px,5.5vw,58px)]">
              We&apos;ll show you exactly <span className="text-violet-400">what you unlock</span>.
            </h2>

            <p className="text-white/50 text-base leading-relaxed max-w-md mx-auto">
            One platform different reasons to be here.
            </p>
          </div>

          {/* ── Persona Tabs ── */}
          <div className="mb-14 flex w-full flex-nowrap items-stretch gap-1.5 overflow-hidden md:flex-wrap md:justify-center md:gap-2.5">
            {personas.map((p, i) => (
              <button
                key={p.id}
                data-persona-btn={p.id}
                onClick={() => switchTab(p.id)}
                style={{
                  borderColor: i === 0 ? "#232ef5"               : "rgba(255,255,255,0.2)",
                  background:  i === 0 ? "#2f35ad"               : "transparent",
                  color:       i === 0 ? "#f3f1ee"               : "rgba(255,255,255,0.6)",
                }}
                className="flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-2xl border px-1 py-2 text-[11px] font-medium leading-[1.05] tracking-tight text-center transition-all duration-200 hover:text-white cursor-pointer md:w-auto md:flex-none md:flex-row md:gap-0 md:rounded-full md:px-5 md:py-2.5 md:text-sm md:leading-normal md:tracking-normal"
              >
                <span className="block truncate md:hidden">{p.mobileLabel}</span>
                <span className="hidden md:inline">{p.label}</span>
              </button>
            ))}
          </div>

          {/* ── All Panels (CSS show/hide — no useState) ── */}
          <div className="relative">
            {personas.map((p, i) => (
              <div
                key={p.id}
                data-persona-panel={p.id}
                className={`transition-all duration-400 ${
                  i === 0
                    ? "opacity-100 translate-y-0 pointer-events-auto"
                    : "opacity-0 translate-y-3 pointer-events-none"
                }`}
                style={{ display: i === 0 ? "block" : "none" }}
              >
                <Panel data={panelData[p.id]} />
              </div>
            ))}
          </div>

        </div>
      </section>
    </>
  );
}
