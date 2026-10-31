"use client";

import { SITE_STATS } from "@/lib/siteStats";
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
    sub: `${SITE_STATS.members} vetted builders, on demand`,
    button: "Hire now",
    href: "/business/services/talent",
    accent: "#a78bfa",
    kind: "hire" as const,
    iconPath: "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75",
  },
  {
    title: "Drop your query",
    sub: "Tell us what you want shipped",
    button: "Get a quote",
    href: "/business",
    action: "contact" as const,
    accent: "#f59e0b",
    kind: "query" as const,
    iconPath: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",
  },
];

/* Business contact channels — phone first, then WhatsApp, then email. */
const CONTACTS = [
  {
    label: "India",
    value: "+91 94074 73076",
    href: "tel:+919407473076",
    external: false,
    iconPath: "M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z",
  },
  {
    label: "WhatsApp",
    value: "+91 94074 73076",
    href: "https://wa.me/919407473076",
    external: true,
    iconPath: "M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z",
  },
  {
    label: "Email",
    value: "business@rentprompts.com",
    href: "mailto:business@rentprompts.com",
    external: false,
    iconPath: "M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2zM22 6l-10 7L2 6",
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
      <div className="pointer-events-none fixed inset-x-0 top-[var(--rp-announcement-h,0px)] z-[200] flex justify-center px-4">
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

              {/* Who We Are — standalone page link (no dropdown) */}
              <Link
                href="/aboutus"
                className={`relative inline-flex items-center rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  pathname === "/aboutus" ? "text-[#f5f1ea]" : "text-[#cdc8e0] hover:text-[#f5f1ea]"
                }`}
              >
                Who We Are
              </Link>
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
                    <div className="p-6">
                      <div className="mb-4 px-2 font-mono text-[10px] uppercase tracking-[0.18em] text-white/50">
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
                              className="group flex items-center justify-between gap-2 rounded-lg px-2 py-2.5 transition-colors hover:bg-white/[0.05]"
                            >
                              <span className="flex items-center gap-2.5 text-[15px] font-medium text-white/70 group-hover:text-white">
                                <span className="text-[#a78bfa]/70 group-hover:text-[#a78bfa]">
                                  <Icon path={it.iconPath} size={16} />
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
                        className="mt-4 inline-flex items-center gap-1.5 px-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#a78bfa] hover:text-[#c4b5fd]"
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

                    {/* RIGHT — contact + social */}
                    <div className="flex flex-col p-6">
                      <p className="mb-5 font-mono text-[10px] uppercase tracking-[0.18em] text-white/50">Talk to us</p>
                      <div className="space-y-5">
                        {CONTACTS.map((c) => (
                          <a
                            key={c.label}
                            href={c.href}
                            {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                            className="group flex items-center gap-3.5"
                          >
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] text-white/60 ring-1 ring-white/10 transition-colors group-hover:bg-[#a78bfa]/15 group-hover:text-[#a78bfa] group-hover:ring-[#a78bfa]/30">
                              <Icon path={c.iconPath} size={16} />
                            </span>
                            <span className="min-w-0">
                              <span className="block text-[12px] font-semibold uppercase tracking-wide text-white/50">{c.label}</span>
                              <span className="block text-[14px] font-medium text-white transition-colors group-hover:text-[#a78bfa]">
                                {c.value}
                              </span>
                            </span>
                          </a>
                        ))}
                      </div>

                      {/* Social icons */}
                      <div className="mt-auto border-t border-white/[0.08] pt-5">
                        <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.18em] text-white/50">Social Media</p>
                        <div className="flex items-center gap-2.5">
                          {[
                            { label: "X", href: "https://twitter.com/rentprompts", d: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L2.25 2.25h6.697l4.261 5.636L18.244 2.25z" },
                            { label: "LinkedIn", href: "https://linkedin.com/company/rentprompts", d: "M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2zM4 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" },
                            { label: "Instagram", href: "https://instagram.com/rentprompts", d: "M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" },
                            { label: "YouTube", href: "https://youtube.com/@rentprompts", d: "M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46A2.78 2.78 0 0 0 1.46 6.42 29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.95 1.95C5.12 20 12 20 12 20s6.88 0 8.59-.47a2.78 2.78 0 0 0 1.95-1.95A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58zM9.75 15.02V8.98L15.5 12l-5.75 3.02z" },
                          ].map((s) => (
                            <a
                              key={s.label}
                              href={s.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={s.label}
                              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.06] text-white/50 ring-1 ring-white/10 transition-colors hover:bg-[#a78bfa]/15 hover:text-[#a78bfa] hover:ring-[#a78bfa]/30"
                            >
                              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                                <path d={s.d} />
                              </svg>
                            </a>
                          ))}
                        </div>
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
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.32, ease: EASE }}
            className="fixed inset-0 z-[199] bg-[#0d0118] md:hidden flex flex-col"
          >
            {/* Close button */}
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute right-5 top-5 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/5 text-white/60 hover:bg-white/10"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2}>
                <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" />
              </svg>
            </button>

            {/* Scrollable body — no visible scrollbar */}
            <div
              className="flex-1 overflow-y-auto px-6 pt-20 pb-6"
              style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
            >
              {/* Who We Are */}
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.02, duration: 0.35, ease: EASE }} className="mb-7">
                <Link
                  href="/aboutus"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between py-3 border-b border-white/[0.07] group"
                >
                  <span className="text-[18px] font-display font-normal text-white group-active:text-[#a78bfa]">Who We Are</span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth={2}>
                    <path d="M5 12h14M13 5l7 7-7 7" strokeLinecap="round" />
                  </svg>
                </Link>
              </motion.div>

              {/* Products */}
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.04, duration: 0.35, ease: EASE }}>
                <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/35">Products</p>
                <div className="space-y-px">
                  {PRODUCTS.map((it) => (
                    <Link
                      key={it.slug}
                      href={`/business/products/${it.slug}`}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-between py-3 border-b border-white/[0.07] group"
                    >
                      <span className="text-[18px] font-display font-normal text-white group-active:text-[#a78bfa]">
                        {it.name}<em className="not-italic italic text-[#a78bfa]">{it.nameEm}</em>
                      </span>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth={2}>
                        <path d="M5 12h14M13 5l7 7-7 7" strokeLinecap="round" />
                      </svg>
                    </Link>
                  ))}
                </div>
              </motion.div>

              {/* Services */}
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.09, duration: 0.35, ease: EASE }} className="mt-7">
                <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/35">Services</p>
                <div className="space-y-px">
                  {SERVICES.map((it) => (
                    <Link
                      key={it.slug}
                      href={`/business/services/${it.slug}`}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-between py-3 border-b border-white/[0.07] group"
                    >
                      <span className="text-[18px] font-display font-normal text-white group-active:text-[#a78bfa]">
                        {it.name}<em className="not-italic italic text-[#a78bfa]">{it.nameEm}</em>
                      </span>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth={2}>
                        <path d="M5 12h14M13 5l7 7-7 7" strokeLinecap="round" />
                      </svg>
                    </Link>
                  ))}
                </div>
              </motion.div>

              {/* Contact — WhatsApp + Email only, no India phone */}
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.14, duration: 0.35, ease: EASE }} className="mt-8">
                <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/35">Contact</p>
                {CONTACTS.filter(c => c.label !== "India").map((c) => (
                  <a
                    key={c.label}
                    href={c.href}
                    {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="flex items-center justify-between py-3 border-b border-white/[0.07]"
                  >
                    <span className="text-[15px] font-semibold text-white">{c.label}</span>
                    <span className="text-[14px] text-white/55">{c.value}</span>
                  </a>
                ))}
              </motion.div>

              {/* Social media */}
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18, duration: 0.35, ease: EASE }} className="mt-8">
                <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/35">Social Media</p>
                <div className="flex items-center gap-3">
                  {[
                    { label: "X", href: "https://twitter.com/rentprompts", d: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L2.25 2.25h6.697l4.261 5.636L18.244 2.25z" },
                    { label: "LinkedIn", href: "https://linkedin.com/company/rentprompts", d: "M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2zM4 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" },
                    { label: "Instagram", href: "https://instagram.com/rentprompts", d: "M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" },
                    { label: "YouTube", href: "https://youtube.com/@rentprompts", d: "M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46A2.78 2.78 0 0 0 1.46 6.42 29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.95 1.95C5.12 20 12 20 12 20s6.88 0 8.59-.47a2.78 2.78 0 0 0 1.95-1.95A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58zM9.75 15.02V8.98L15.5 12l-5.75 3.02z" },
                  ].map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.label}
                      className="flex h-11 w-11 items-center justify-center rounded-full bg-white/[0.07] text-white ring-1 ring-white/10 transition-colors hover:bg-white/12 hover:text-white"
                    >
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
                        <path d={s.d} />
                      </svg>
                    </a>
                  ))}
                </div>
              </motion.div>

              <div className="h-8" />
            </div>

            {/* Bottom CTA — always visible above the fold */}
            <div className="shrink-0 border-t border-white/[0.08] px-6 py-4">
              <button
                type="button"
                onClick={() => { setMobileOpen(false); openContact(); }}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-tr from-violet-500 to-purple-600 py-4 text-[15px] font-semibold text-white shadow-[0_0_0_1px_rgba(139,92,246,0.4)]"
              >
                Book a call
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2}>
                  <path d="M5 12h14M13 5l7 7-7 7" strokeLinecap="round" />
                </svg>
              </button>
            </div>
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
  kind,
  onContact,
}: {
  title: string;
  sub: string;
  button?: string;
  href: string;
  action?: string;
  iconPath: string;
  accent?: string;
  kind?: "hire" | "query";
  onContact?: () => void;
}) {
  const cardCls =
    "group flex flex-col rounded-2xl border border-white/10 bg-[#160c2a] p-4 text-left transition-all duration-300 hover:-translate-y-1 hover:border-white/20 hover:shadow-[0_24px_50px_-26px_rgba(124,92,222,0.6)]";

  const inner = (
    <>
      <CardVisual iconPath={iconPath} accent={accent} kind={kind} />
      <h5 className="mt-4 font-display text-[19px] font-semibold leading-tight tracking-tight text-white">{title}</h5>
      <p className="mt-1 text-[12.5px] leading-snug text-white/40">{sub}</p>
      <span
        className="mt-4 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[12.5px] font-semibold transition-all"
        style={{
          background: kind === "query" ? "rgba(245,158,11,0.12)" : "rgba(167,139,250,0.12)",
          color: kind === "query" ? "#f59e0b" : "#a78bfa",
          border: `1px solid ${kind === "query" ? "rgba(245,158,11,0.25)" : "rgba(167,139,250,0.25)"}`,
        }}
      >
        {button}
        <svg className="h-3 w-3 transition-transform group-hover:translate-x-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
          <path d="M5 12h14M13 5l7 7-7 7" strokeLinecap="round" />
        </svg>
      </span>
    </>
  );

  if (onContact) {
    return <button type="button" onClick={onContact} className={cardCls}>{inner}</button>;
  }
  return <Link href={href} className={cardCls}>{inner}</Link>;
}

/** Illustrated placeholder tile — matches the reference design style. */
function CardVisual({ accent, kind }: { iconPath: string; accent: string; kind?: "hire" | "query" }) {
  const isHire = kind !== "query";

  return (
    <div
      className="relative aspect-[5/4] w-full overflow-hidden rounded-xl border border-white/10"
      style={{ background: "#000000" }}
    >
      {/* SVG Illustration */}
      <div className="absolute inset-0 flex items-center justify-center select-none transition-transform duration-500 group-hover:scale-[1.02]">
        {isHire ? (
          <svg width="100%" height="100%" viewBox="0 0 200 160" fill="none" className="w-full h-full">
            {/* Ground line & ticks */}
            <line x1="15" y1="125" x2="185" y2="125" stroke="white" strokeWidth="1" opacity="0.15" />
            <line x1="25" y1="125" x2="25" y2="131" stroke="white" strokeWidth="1" opacity="0.15" />
            <line x1="50" y1="125" x2="50" y2="131" stroke="white" strokeWidth="1" opacity="0.15" />
            <line x1="75" y1="125" x2="75" y2="131" stroke="white" strokeWidth="1" opacity="0.15" />
            <line x1="100" y1="125" x2="100" y2="131" stroke="white" strokeWidth="1" opacity="0.15" />
            <line x1="125" y1="125" x2="125" y2="131" stroke="white" strokeWidth="1" opacity="0.15" />
            <line x1="150" y1="125" x2="150" y2="131" stroke="white" strokeWidth="1" opacity="0.15" />
            <line x1="175" y1="125" x2="175" y2="131" stroke="white" strokeWidth="1" opacity="0.15" />

            {/* Window Screen behind her */}
            <rect x="55" y="38" width="90" height="72" fill="white" stroke="#18181b" strokeWidth="1.5" />
            <line x1="55" y1="50" x2="145" y2="50" stroke="#18181b" strokeWidth="1.5" />
            <line x1="124" y1="44" x2="130" y2="44" stroke="#18181b" strokeWidth="1.5" />
            <rect x="134" y="41" width="5" height="5" fill="none" stroke="#18181b" strokeWidth="1" />

            {/* Person leaning */}
            {/* Body */}
            <path d="M 76,125 C 72,110 82,92 92,92 C 102,92 108,110 104,125 Z" fill="#3ca68f" stroke="#18181b" strokeWidth="1.5" />
            {/* Neck */}
            <rect x="88" y="86" width="6" height="10" fill="#ffebd6" stroke="#18181b" strokeWidth="1.5" />
            {/* Head */}
            <path d="M 82,75 Q 82,64 91,64 Q 100,64 100,75 Q 100,86 91,86 Q 82,86 82,75 Z" fill="#ffebd6" stroke="#18181b" strokeWidth="1.5" />
            {/* Hair back (ponytail) */}
            <path d="M 100,74 C 108,76 114,84 112,92 C 110,96 106,94 103,90" fill="#18181b" />
            {/* Hair front */}
            <path d="M 82,72 Q 87,62 98,67 C 100,69 100,73 98,75 Z" fill="#18181b" />
            {/* Glasses */}
            <circle cx="87.5" cy="74" r="3.2" stroke="#18181b" strokeWidth="1" fill="none" />
            <circle cx="94.5" cy="74" r="3.2" stroke="#18181b" strokeWidth="1" fill="none" />
            <line x1="90.7" y1="74" x2="91.3" y2="74" stroke="#18181b" strokeWidth="1" />
            {/* Leaning hand (Left hand on cheek) */}
            <path d="M 62,125 Q 72,106 78,96" stroke="#18181b" strokeWidth="1.5" fill="none" strokeLinecap="round" />
            <circle cx="78" cy="94" r="3.5" fill="#ffebd6" stroke="#18181b" strokeWidth="1.2" />
            {/* Waving hand */}
            <path d="M 101,114 Q 112,105 116,92" stroke="#18181b" strokeWidth="1.5" fill="none" strokeLinecap="round" />
            <circle cx="116" cy="92" r="3" fill="#ffebd6" stroke="#18181b" strokeWidth="1.2" />

            {/* Blue laptop on table */}
            <path d="M 40,112 L 58,112 L 64,125 L 34,125 Z" fill="#3182ce" stroke="#18181b" strokeWidth="1.5" />
            <path d="M 40,112 L 42,97 L 56,97 L 58,112 Z" fill="#3182ce" stroke="#18181b" strokeWidth="1.5" />

            {/* Floating Doc (left) */}
            <rect x="25" y="32" width="20" height="26" fill="white" stroke="#18181b" strokeWidth="1.2" />
            <circle cx="35" cy="40" r="3" fill="none" stroke="#18181b" strokeWidth="1.2" />
            <line x1="29" y1="47" x2="41" y2="47" stroke="#18181b" strokeWidth="1" />
            <line x1="29" y1="51" x2="41" y2="51" stroke="#18181b" strokeWidth="1" />

            {/* Floating Chart (right) */}
            <rect x="152" y="34" width="18" height="22" fill="white" stroke="#18181b" strokeWidth="1.2" />
            <rect x="156" y="44" width="3" height="8" fill="none" stroke="#18181b" strokeWidth="1" />
            <rect x="160" y="38" width="3" height="14" fill="none" stroke="#18181b" strokeWidth="1" />
            <rect x="164" y="42" width="3" height="10" fill="none" stroke="#18181b" strokeWidth="1" />
          </svg>
        ) : (
          <svg width="100%" height="100%" viewBox="0 0 200 160" fill="none" className="w-full h-full">
            {/* Ground line & Ticks */}
            <line x1="15" y1="125" x2="185" y2="125" stroke="white" strokeWidth="1" opacity="0.15" />
            <line x1="25" y1="125" x2="25" y2="131" stroke="white" strokeWidth="1" opacity="0.15" />
            <line x1="50" y1="125" x2="50" y2="131" stroke="white" strokeWidth="1" opacity="0.15" />
            <line x1="75" y1="125" x2="75" y2="131" stroke="white" strokeWidth="1" opacity="0.15" />
            <line x1="100" y1="125" x2="100" y2="131" stroke="white" strokeWidth="1" opacity="0.15" />
            <line x1="125" y1="125" x2="125" y2="131" stroke="white" strokeWidth="1" opacity="0.15" />
            <line x1="150" y1="125" x2="150" y2="131" stroke="white" strokeWidth="1" opacity="0.15" />
            <line x1="175" y1="125" x2="175" y2="131" stroke="white" strokeWidth="1" opacity="0.15" />

            {/* Window behind her */}
            <rect x="55" y="38" width="90" height="72" fill="white" stroke="#18181b" strokeWidth="1.5" />
            <line x1="55" y1="58" x2="145" y2="58" stroke="#18181b" strokeWidth="1.5" />
            <line x1="100" y1="38" x2="100" y2="110" stroke="#18181b" strokeWidth="1.5" />

            {/* Clock top left */}
            <circle cx="50" cy="35" r="13" fill="white" stroke="#18181b" strokeWidth="1.5" />
            <line x1="50" y1="35" x2="50" y2="28" stroke="#18181b" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="50" y1="35" x2="57" y2="35" stroke="#18181b" strokeWidth="1.5" strokeLinecap="round" />

            {/* Person sitting */}
            {/* Body */}
            <path d="M 68,125 C 66,108 74,96 84,96 C 94,96 100,108 98,125 Z" fill="#ff7849" stroke="#18181b" strokeWidth="1.5" />
            {/* Neck */}
            <rect x="79" y="88" width="6" height="10" fill="#ffebd6" stroke="#18181b" strokeWidth="1.5" />
            {/* Head */}
            <path d="M 74,77 C 74,67 92,67 92,77 C 92,87 74,87 74,77 Z" fill="#ffebd6" stroke="#18181b" strokeWidth="1.5" />
            {/* Hair */}
            <path d="M 72,77 C 70,65 92,62 90,75 C 92,79 94,84 92,88 C 88,90 84,82 78,85" fill="#18181b" />
            {/* Arm holding phone */}
            <path d="M 93,108 Q 104,105 110,94" stroke="#18181b" strokeWidth="1.5" fill="none" strokeLinecap="round" />
            <circle cx="110" cy="94" r="3" fill="#ffebd6" stroke="#18181b" strokeWidth="1.2" />
            {/* Smartphone */}
            <rect x="108" y="85" width="5" height="10" rx="1" fill="#18181b" transform="rotate(15 108 85)" stroke="#18181b" strokeWidth="1" />

            {/* Coffee cup */}
            <rect x="144" y="112" width="10" height="13" rx="2" fill="#e53e3e" stroke="#18181b" strokeWidth="1.2" />
            <path d="M 154,115 A 3 3 0 0 1 154,122" fill="none" stroke="#18181b" strokeWidth="1.2" />
            <path d="M 146,107 Q 148,103 147,99" stroke="#18181b" strokeWidth="1" fill="none" />
            <path d="M 150,107 Q 152,103 151,99" stroke="#18181b" strokeWidth="1" fill="none" />

            {/* Envelope */}
            <rect x="124" y="114" width="16" height="11" fill="white" stroke="#18181b" strokeWidth="1.2" />
            <path d="M 124,114 L 132,120 L 140,114" stroke="#18181b" strokeWidth="1" fill="none" />

            {/* Floating symbols */}
            <text x="64" y="24" fill="white" fontSize="13" fontFamily="monospace" fontWeight="bold" opacity="0.8">@</text>
            <text x="80" y="26" fill="white" fontSize="13" fontFamily="monospace" fontWeight="bold" opacity="0.8">#</text>
          </svg>
        )}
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
