import localFont from "next/font/local";
import BusinessNav from "../business/_components/BusinessNav";
import BusinessFooter from "../business/_components/BusinessFooter";
import BusinessContactProvider from "../business/_components/ContactProvider";

const fraunces = localFont({
  src: "../../fonts/Fraunces.woff2",
  display: "swap",
  variable: "--font-business-display",
  fallback: ["Georgia", "serif"],
});
const interTight = localFont({
  src: "../../fonts/InterTight.woff2",
  display: "swap",
  variable: "--font-business-body",
  fallback: ["Inter", "system-ui", "sans-serif"],
});
const jetbrainsMono = localFont({
  src: "../../fonts/JetBrainsMono.woff2",
  display: "swap",
  variable: "--font-business-mono",
  fallback: ["monospace"],
});

// "Who We Are" lives inside the business experience: same dark design system,
// same nav/footer/contact chrome as /business. The main-app header, sidebar and
// footer are suppressed for /aboutus in LayoutWrapper + ConditionalFooter.
export default function AboutLayout({ children }: { children: React.ReactNode }) {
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

        .biz-ghost-btn { position: relative; }
        .biz-ghost-btn::after {
          content: '';
          position: absolute;
          bottom: 0; left: 50%;
          transform: translateX(-50%);
          width: 50%; height: 1px;
          background: linear-gradient(90deg, transparent, #818cf8, transparent);
          opacity: 0;
          transition: opacity 300ms ease;
        }
        .biz-ghost-btn:hover::after { opacity: 1; }
      `}} />
      <BusinessContactProvider>
        <BusinessNav />
        <main>{children}</main>
        <BusinessFooter />
      </BusinessContactProvider>
    </div>
  );
}
