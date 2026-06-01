"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Icons } from "@/components/Icons";
import { PRODUCTS, SERVICES, type Product } from "../_data";
import { useBusinessContact } from "./ContactProvider";
import { BTN_BASE, btnVariant } from "./ui";

type DDKey = "products" | "services";
const EASE = [0.22, 1, 0.36, 1] as const;

/* Compact, icon-led CTA cards shown inside each dropdown. */
const MENU_CTAS = [
  {
    title: "Hire AI Builders",
    sub: "31K+ vetted builders, on demand",
    button: "Hire now",
    href: "/business/services/talent",
    accent: "#a78bfa",
    iconPath: "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75",
  },
  {
    title: "Drop your query",
    sub: "Tell us what you want shipped",
    button: "Get a quote",
    href: "/business",
    action: "contact" as const,
    accent: "#f59e0b",
    iconPath: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",
  },
];

/* Real contact channels. WhatsApp is the same line business leads route to. */
const CONTACTS = [
  {
    label: "WhatsApp",
    value: "+91 91312 33767",
    href: "https://wa.me/919131233767",
    external: true,
    iconPath: "M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z",
  },
  {
    label: "Email",
    value: "community@rentprompts.com",
    href: "mailto:community@rentprompts.com",
    iconPath: "M4 4h16v16H4zM22 6l-10 7L2 6",
  },
];

export default function BusinessNav() {
  const pathname = usePathname();
  const { open: openContact } = useBusinessContact();
  const [openDD, setOpenDD] = useState<DDKey | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpenDD(null);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenDD(null);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const open = (k: DDKey) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpenDD(k);
  };
  const scheduleClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpenDD(null), 150);
  };

  const items = openDD === "services" ? SERVICES : PRODUCTS;

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 top-0 z-[200] flex justify-center px-4">
        <motion.nav
          onMouseLeave={scheduleClose}
          initial={false}
          animate={{
            marginTop: scrolled ? 12 : 0,
            maxWidth: 1280,
            borderRadius: scrolled ? 22 : 0,
          }}
          transition={{ duration: 0.45, ease: EASE }}
          className="pointer-events-auto relative w-full"
        >
          <motion.div
            initial={false}
            animate={{ backgroundColor: scrolled ? "rgba(15,8,30,0.74)" : "rgba(10,4,20,0.4)" }}
            transition={{ duration: 0.45, ease: EASE }}
            className="absolute inset-0 -z-10 backdrop-blur-xl"
            style={{
              borderRadius: "inherit",
              boxShadow: scrolled
                ? "0 24px 60px -28px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.06)"
                : "none",
              border: scrolled ? "1px solid rgba(255,255,255,0.10)" : "none",
            }}
          />

          <motion.div
            initial={false}
            animate={{
              paddingTop: 18,
              paddingBottom: 18,
              paddingLeft: 32,
              paddingRight: 32,
            }}
            transition={{ duration: 0.45, ease: EASE }}
            className={`flex items-center justify-between gap-6 w-full ${scrolled ? "" : "max-w-[1280px] mx-auto"}`}
          >
            <Link href="/business" aria-label="RentPrompts — Business" className="group flex shrink-0 items-center">
              <Icons.betalogo className="hidden h-7 w-auto fill-[#f5f1ea] transition-transform duration-300 group-hover:scale-[1.03] md:block" />
              <Icons.logo className="h-7 w-auto fill-[#f5f1ea] md:hidden" />
            </Link>

            {/* desktop triggers — Products & Services only */}
            <div className="hidden items-center gap-1 md:flex">
              {(["products", "services"] as const).map((key) => {
                const active = openDD === key || pathname.startsWith(`/business/${key}`);
                return (
                  <button
                    key={key}
                    onMouseEnter={() => open(key)}
                    onFocus={() => open(key)}
                    onClick={() => setOpenDD(openDD === key ? null : key)}
                    aria-expanded={openDD === key}
                    className={`relative inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                      active ? "text-[#f5f1ea]" : "text-[#cdc8e0] hover:text-[#f5f1ea]"
                    }`}
                  >
                    {openDD === key && (
                      <motion.span
                        layoutId="nav-pill"
                        className="absolute inset-0 -z-10 rounded-full bg-white/[0.07] ring-1 ring-white/10"
                        transition={{ duration: 0.3, ease: EASE }}
                      />
                    )}
                    <span className="capitalize">{key}</span>
                    <motion.svg
                      animate={{ rotate: openDD === key ? 180 : 0 }}
                      transition={{ duration: 0.3, ease: EASE }}
                      className="h-3 w-3 text-[#a78bfa]"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2.4}
                    >
                      <path d="M6 9l6 6 6-6" />
                    </motion.svg>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => openContact()}
                className="group hidden items-center gap-2 rounded-full bg-[#f5f1ea] px-5 py-2.5 text-[13px] font-semibold text-[#0a0414] shadow-[0_10px_30px_-12px_rgba(167,139,250,0.7)] transition-all hover:-translate-y-px hover:bg-[#a78bfa] hover:text-[#f5f1ea] md:inline-flex"
              >
                Book a call
                <svg className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4}>
                  <path d="M5 12h14M13 5l7 7-7 7" />
                </svg>
              </button>

              <button
                onClick={() => setMobileOpen((v) => !v)}
                className="flex h-10 w-10 items-center justify-center rounded-full text-[#f5f1ea] ring-1 ring-white/10 md:hidden"
                aria-label="Menu"
                aria-expanded={mobileOpen}
              >
                <span className="relative block h-4 w-5">
                  <motion.span className="absolute left-0 block h-[2px] w-5 rounded bg-current" animate={mobileOpen ? { rotate: 45, top: 7 } : { rotate: 0, top: 1 }} style={{ top: 1 }} />
                  <motion.span className="absolute left-0 top-[7px] block h-[2px] w-5 rounded bg-current" animate={{ opacity: mobileOpen ? 0 : 1 }} />
                  <motion.span className="absolute left-0 block h-[2px] w-5 rounded bg-current" animate={mobileOpen ? { rotate: -45, top: 7 } : { rotate: 0, top: 13 }} style={{ top: 13 }} />
                </span>
              </button>
            </div>
          </motion.div>

          {/* ====================== MEGA PANEL (Hyperlink style) ====================== */}
          <AnimatePresence>
            {openDD && (
              <motion.div
                key={openDD}
                onMouseEnter={() => open(openDD)}
                onMouseLeave={scheduleClose}
                initial={{ opacity: 0, y: 12, scale: 0.99 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.99 }}
                transition={{ duration: 0.28, ease: EASE }}
                className="absolute inset-x-2 top-[calc(100%+12px)]"
              >
                <div className="overflow-hidden rounded-[20px] border border-white/10 bg-[#0e0622] shadow-[0_50px_100px_-34px_rgba(0,0,0,0.9)]">
                  <div className="grid grid-cols-[0.85fr_1.5fr_0.85fr] max-[900px]:grid-cols-1">
                    {/* LEFT — item list */}
                    <div className="p-5">
                      <div className="mb-3 px-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#9892b0]">
                        All {openDD}
                      </div>
                      <div className="flex flex-col">
                        {items.map((it, i) => (
                          <motion.div
                            key={it.slug}
                            initial={{ opacity: 0, x: 8 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.03 + i * 0.03, duration: 0.3, ease: EASE }}
                          >
                            <Link
                              href={`/business/${openDD}/${it.slug}`}
                              className="group flex items-center justify-between gap-2 rounded-lg px-2 py-2 transition-colors hover:bg-white/[0.05]"
                            >
                              <span className="flex items-center gap-2 text-[14px] font-medium text-[#cdc8e0] group-hover:text-[#f5f1ea]">
                                <span className="text-[#a78bfa]">
                                  <Icon path={it.iconPath} size={15} />
                                </span>
                                {it.name}
                                <em className="not-italic italic text-[#a78bfa]">{it.nameEm}</em>
                              </span>
                              <svg
                                className="h-3.5 w-3.5 -translate-x-1 text-[#a78bfa] opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100"
                                viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2}
                              >
                                <path d="M9 6l6 6-6 6" />
                              </svg>
                            </Link>
                          </motion.div>
                        ))}
                      </div>
                      <Link
                        href={`/business/${openDD}`}
                        className="mt-3 inline-flex items-center gap-1.5 px-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#a78bfa] hover:text-[#c4b5fd]"
                      >
                        View all
                        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2}>
                          <path d="M5 12h14M13 5l7 7-7 7" />
                        </svg>
                      </Link>
                    </div>

                    {/* CENTRE — CTA cards */}
                    <div className="grid grid-cols-2 gap-4 border-white/[0.07] p-5 max-[900px]:border-y max-[520px]:grid-cols-1 min-[900px]:border-x">
                      {MENU_CTAS.map((c) => (
                        <CtaCard
                          key={c.title}
                          {...c}
                          onContact={
                            c.action === "contact"
                              ? () => {
                                  setOpenDD(null);
                                  openContact();
                                }
                              : undefined
                          }
                        />
                      ))}
                    </div>

                    {/* RIGHT — contact */}
                    <div className="flex flex-col p-5">
                      <div className="mb-4 font-mono text-[10px] uppercase tracking-[0.16em] text-[#9892b0]">Talk to us</div>
                      <div className="space-y-4">
                        {CONTACTS.map((c) => (
                          <a
                            key={c.label}
                            href={c.href}
                            {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                            className="group flex items-center gap-3"
                          >
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/5 text-[#a78bfa] ring-1 ring-white/10 transition-colors group-hover:bg-[#a78bfa]/15 group-hover:text-[#c4b5fd]">
                              <Icon path={c.iconPath} size={15} />
                            </span>
                            <span className="min-w-0">
                              <span className="block text-[10.5px] font-medium uppercase tracking-wide text-[#9892b0]">{c.label}</span>
                              <span className="block truncate text-[13.5px] font-medium text-[#cdc8e0] transition-colors group-hover:text-[#a78bfa]">
                                {c.value}
                              </span>
                            </span>
                          </a>
                        ))}
                      </div>
                      <div className="mt-auto border-t border-white/[0.07] pt-5">
                        <p className="text-[12.5px] leading-relaxed text-[#9892b0]">
                          Prefer to talk live? We reply on WhatsApp within the hour, Mon–Sat.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.nav>
      </div>

      <div className="h-[68px]" aria-hidden />

      {/* ====================== MOBILE DRAWER ====================== */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[199] bg-[#0a0414]/[0.98] backdrop-blur-xl md:hidden"
          >
            {/* Scrollable content — scrollbar hidden via inline style */}
            <div
              className="h-full overflow-y-auto px-5 pb-24 pt-24"
              style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
            >
              <style>{`.biz-drawer-scroll::-webkit-scrollbar{display:none}`}</style>
            <MobileGroup title="Products" items={PRODUCTS} kind="products" delay={0.04} onClose={() => setMobileOpen(false)} />
            <MobileGroup title="Services" items={SERVICES} kind="services" delay={0.08} onClose={() => setMobileOpen(false)} />

            <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12, duration: 0.4, ease: EASE }} className="border-b border-white/10 py-4">
              <div className="mb-3 font-mono text-[11px] uppercase tracking-[0.16em] text-[#9892b0]">Talk to us</div>
              <div className="grid grid-cols-2 gap-3">
                {CONTACTS.map((c) => (
                  <a key={c.label} href={c.href} className="block rounded-xl bg-white/[0.03] px-3 py-2.5 ring-1 ring-white/5">
                    <div className="text-[12px] font-semibold text-[#f5f1ea]">{c.label}</div>
                    <div className="truncate text-[12.5px] text-[#a78bfa]">{c.value}</div>
                  </a>
                ))}
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.16, duration: 0.4, ease: EASE }} className="mt-7">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openContact();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#f5f1ea] py-4 text-[15px] font-semibold text-[#0a0414]"
              >
                Book a call
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2}>
                  <path d="M5 12h14M13 5l7 7-7 7" />
                </svg>
              </button>
            </motion.div>
            </div>{/* end scrollable */}

            {/* Scroll-down hint — fades in at bottom, tells user there's more */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.4 }}
              className="pointer-events-none absolute bottom-0 left-0 right-0 flex flex-col items-center pb-5 pt-10"
              style={{
                background: "linear-gradient(to bottom, transparent, rgba(10,4,20,0.95) 60%)",
              }}
            >
              {/* Bouncing chevron */}
              <motion.div
                animate={{ y: [0, 5, 0] }}
                transition={{ duration: 1.4, ease: "easeInOut", repeat: Infinity }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="rgba(167,139,250,0.5)" strokeWidth={2}>
                  <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </motion.div>
              <span className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#a78bfa]/40">scroll</span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/* ---------------------------------- bits --------------------------------- */
function Icon({ path, size = 18 }: { path: string; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={1.8}>
      <path d={path} />
    </svg>
  );
}

function CtaCard({
  title,
  sub,
  button,
  href,
  iconPath,
  accent = "#a78bfa",
  onContact,
}: {
  title: string;
  sub: string;
  button?: string;
  href: string;
  action?: string;
  iconPath: string;
  accent?: string;
  onContact?: () => void;
}) {
  const isPrimary = button === "Get a quote";
  const variant = isPrimary ? "primary" : "ghost";

  const cardCls =
    "group flex flex-col rounded-2xl border border-white/10 bg-[#160c2a] p-4 text-left transition-all duration-300 hover:-translate-y-1 hover:border-white/20 hover:shadow-[0_24px_50px_-26px_rgba(124,92,222,0.6)]";

  // .custom-cta-btn styles live once in the business layout's <style> block.
  const inner = (
    <>
      <CardVisual iconPath={iconPath} accent={accent} />
      <h5 className="mt-4 font-display text-[19px] font-medium leading-tight tracking-tight text-[#f5f1ea]">{title}</h5>
      <p className="mt-1 text-[12.5px] leading-snug text-[#9892b0]">{sub}</p>
      <span
        data-variant={variant}
        className={`${BTN_BASE} ${btnVariant(variant)} mt-4 !px-4 !py-2 !text-[12.5px] !gap-2 hover:-translate-y-0`}
      >
        {button}
        <svg className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4}>
          <path d="M5 12h14M13 5l7 7-7 7" />
        </svg>
      </span>
    </>
  );

  if (onContact) {
    return (
      <button type="button" onClick={onContact} className={cardCls}>
        {inner}
      </button>
    );
  }

  return (
    <Link href={href} className={cardCls}>
      {inner}
    </Link>
  );
}

/** Designed visual tile for a CTA card — gradient + grid + glowing icon (no external image needed). */
function CardVisual({ iconPath, accent }: { iconPath: string; accent: string }) {
  return (
    <div className="relative aspect-[5/4] w-full overflow-hidden rounded-xl border border-white/10 bg-[#0c0518]">
      {/* faint grid */}
      <div
        className="absolute inset-0 opacity-[0.16]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.08) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.08) 1px,transparent 1px)",
          backgroundSize: "22px 22px",
        }}
      />
      {/* accent glow */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{ background: `radial-gradient(circle at 50% 42%, ${accent}40, transparent 68%)` }}
      />
      {/* sheen sweep on hover */}
      <div
        className="pointer-events-none absolute -inset-x-4 -top-1/2 h-[200%] -translate-x-full rotate-12 bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-700 group-hover:translate-x-full"
      />
      {/* glowing icon */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div
          className="flex h-[58px] w-[58px] items-center justify-center rounded-2xl border border-white/15 bg-white/[0.06] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-110"
          style={{ color: accent, boxShadow: `0 12px 34px -14px ${accent}99` }}
        >
          <Icon path={iconPath} size={28} />
        </div>
      </div>
    </div>
  );
}

function MobileGroup({
  title,
  items,
  kind,
  delay,
  onClose,
}: {
  title: string;
  items: Product[];
  kind: DDKey;
  delay: number;
  onClose: () => void;
}) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, duration: 0.4, ease: EASE }} className="border-b border-white/10 py-4">
      <div className="mb-2 flex items-center justify-between">
        <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#9892b0]">{title}</span>
        <Link href={`/business/${kind}`} onClick={onClose} className="font-mono text-[10px] uppercase tracking-wider text-[#a78bfa]">
          View all →
        </Link>
      </div>
      <div className="space-y-1">
        {items.map((it) => (
          <Link
            key={it.slug}
            href={`/business/${kind}/${it.slug}`}
            onClick={onClose}
            className="flex items-center gap-3 rounded-xl px-2 py-2.5 active:bg-white/5"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/5 text-[#a78bfa] ring-1 ring-white/10">
              <Icon path={it.iconPath} size={17} />
            </span>
            <span className="min-w-0">
              <span className="block font-display text-[17px] leading-tight text-[#f5f1ea]">
                {it.name}
                <em className="not-italic italic text-[#a78bfa]">{it.nameEm}</em>
              </span>
              <span className="block truncate text-[12px] text-[#9892b0]">{it.short.split(".")[0]}.</span>
            </span>
          </Link>
        ))}
      </div>
    </motion.div>
  );
}
