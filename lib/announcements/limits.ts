/**
 * Copy limits — mirror of payload-backend `src/lib/announcements/constants.ts` TEXT_LIMITS.
 * The backend refuses longer copy on save and clips its API response; this clips again before
 * rendering, so no response (old, cached, or from a misbehaving API) can overflow the one-line
 * bar or stretch the pop-up.
 *
 * Kept free of imports so tests/announcements/*.test.mjs can load it with plain `node --test`.
 */

export const TEXT_LIMITS = {
  title: { bar: 60, modal: 90 },
  message: { bar: 120, modal: 600 },
  ctaLabel: { bar: 24, modal: 32 },
  couponCode: 20,
  icon: 16,
  /** First name used for {{name}}. */
  name: 20,
} as const;

/** Clip to `max` characters (emoji count as one), ending with "…". */
export function clip(value: string, max: number): string {
  const chars = Array.from(value);
  return chars.length <= max ? value : chars.slice(0, Math.max(1, max - 1)).join("").trimEnd() + "…";
}

const oneLine = (v: string) => v.replace(/\s+/g, " ").trim();

type Cta = { label: string; url: string; openInNewTab: boolean; external: boolean } | null;
type Clippable = {
  placement: "bar" | "modal";
  title: string;
  message: string;
  icon: string | null;
  couponCode: string | null;
  primaryCta: Cta;
  secondaryCta: Cta;
};

export function clampAnnouncement<T extends Clippable>(a: T): T {
  const place = a.placement === "modal" ? "modal" : "bar";
  const cta = (c: Cta): Cta => (c ? { ...c, label: clip(oneLine(String(c.label ?? "")), TEXT_LIMITS.ctaLabel[place]) } : null);
  const message = String(a.message ?? "");
  return {
    ...a,
    title: clip(oneLine(String(a.title ?? "")), TEXT_LIMITS.title[place]),
    message: clip(place === "modal" ? message.trim() : oneLine(message), TEXT_LIMITS.message[place]),
    icon: a.icon ? clip(String(a.icon).trim(), TEXT_LIMITS.icon) : null,
    couponCode: a.couponCode ? String(a.couponCode).trim().slice(0, TEXT_LIMITS.couponCode) : null,
    primaryCta: cta(a.primaryCta),
    secondaryCta: cta(a.secondaryCta),
  };
}
