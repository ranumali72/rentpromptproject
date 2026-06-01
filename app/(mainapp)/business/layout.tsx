import { Fraunces, Inter_Tight, JetBrains_Mono } from "next/font/google";
import BusinessNav from "./_components/BusinessNav";
import BusinessFooter from "./_components/BusinessFooter";
import BusinessContactProvider from "./_components/ContactProvider";

const fraunces = Fraunces({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-business-display",
});
const interTight = Inter_Tight({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-business-body",
});
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-business-mono",
});

export default function BusinessLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={`${fraunces.variable} ${interTight.variable} ${jetbrainsMono.variable} business-root bg-[#0a0414] text-[#f5f1ea] min-h-screen overflow-x-hidden w-full relative`}
      style={{ fontFamily: "var(--font-business-body), Inter, system-ui, sans-serif" }}
    >
      <style dangerouslySetInnerHTML={{ __html: `
        .business-root .font-display { font-family: var(--font-business-display), Georgia, serif; }
        .business-root .font-mono { font-family: var(--font-business-mono), monospace; }
        .business-root h1, .business-root h2, .business-root h3, .business-root h4, .business-root h5 { font-family: var(--font-business-display), Georgia, serif; }
        @keyframes biz-rise { from { opacity: 0; transform: translateY(var(--biz-y, 24px)); } to { opacity: 1; transform: none; } }
        .biz-rise { animation: biz-rise 0.7s cubic-bezier(0.22,1,0.36,1) both; }
        @media (prefers-reduced-motion: reduce) { .biz-rise { animation: none; } }

        /* Shared animated fill for all CTA buttons/links (Btn, CtaButton, CtaCard).
           Defined once here instead of being re-injected per instance. */
        .custom-cta-btn { position: relative; isolation: isolate; overflow: hidden; }
        .custom-cta-btn::before {
          content: ''; position: absolute; inset: 0; z-index: -10; border-radius: 9999px;
          background-color: var(--bg-fill);
          transform: scale(1.35) skewX(-20deg) translateX(-150%);
          opacity: 0;
          transition: transform 600ms cubic-bezier(0.25,1,0.33,1) 0ms, opacity 600ms cubic-bezier(0.25,1,0.33,1) 0ms;
        }
        .custom-cta-btn:hover::before,
        .group:hover .custom-cta-btn::before {
          transform: scale(1.35) skewX(-20deg) translateX(0);
          opacity: 1;
          transition: transform 850ms cubic-bezier(0.25,1,0.33,1) 0ms, opacity 850ms cubic-bezier(0.25,1,0.33,1) 0ms;
        }
        .group:hover .custom-cta-btn[data-variant="primary"] { border-color: #ea580c; }
        .group:hover .custom-cta-btn[data-variant="ghost"] { border-color: #7c3aed; }
      `}} />
      <BusinessContactProvider>
        <BusinessNav />
        <main>{children}</main>
        <BusinessFooter />
      </BusinessContactProvider>
    </div>
  );
}
