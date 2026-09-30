import type { AnnouncementTemplate, AnnouncementVariant } from "@/lib/announcements/types";

/**
 * Colour per variant. Every text/background pair clears WCAG AA (4.5:1) for body text:
 *   info     white on blue-700      #1d4ed8   6.7:1
 *   success  white on emerald-800   #065f46   7.7:1
 *   warning  zinc-950 on amber-300  #fcd34d  13.4:1
 *   critical white on red-700       #b91c1c   6.5:1
 *   promo    white on violet-700 → fuchsia-800 (#6d28d9 7.1:1, #86198f 8.3:1 — the worse end is still AA)
 *   neutral  white on zinc-900      #18181b  17.1:1
 * The primary button inverts the pair, so it has the same contrast. Admins pick a variant,
 * never a free colour, which is what keeps this guarantee true for every announcement.
 *
 * Buttons use bg-[#fff], not bg-white: app/globals.css forces `.bg-white` to the dark card
 * colour site-wide (!important), which put dark-blue text on near-black.
 */
export type VariantTheme = {
  bar: string;
  text: string;
  muted: string;
  button: string;
  link: string;
  focus: string;
  chip: string;
  accent: string;
};

const LIGHT_ON_DARK = {
  text: "text-white",
  muted: "text-white/90",
  link: "text-white underline underline-offset-2 hover:no-underline",
  focus: "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white",
  chip: "border-white/60 bg-white/10 text-white",
};

export const VARIANT_THEMES: Record<AnnouncementVariant, VariantTheme> = {
  info: { ...LIGHT_ON_DARK, bar: "bg-blue-700", button: "bg-[#fff] text-blue-800 hover:bg-[#eff6ff]", accent: "bg-blue-700" },
  success: { ...LIGHT_ON_DARK, bar: "bg-emerald-800", button: "bg-[#fff] text-emerald-900 hover:bg-[#ecfdf5]", accent: "bg-emerald-800" },
  warning: {
    bar: "bg-amber-300",
    text: "text-zinc-950",
    muted: "text-zinc-900",
    button: "bg-zinc-950 text-amber-200 hover:bg-zinc-800",
    link: "text-zinc-950 underline underline-offset-2 hover:no-underline",
    focus: "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950",
    chip: "border-zinc-950/60 bg-zinc-950/10 text-zinc-950",
    accent: "bg-amber-300",
  },
  critical: { ...LIGHT_ON_DARK, bar: "bg-red-700", button: "bg-[#fff] text-red-800 hover:bg-[#fef2f2]", accent: "bg-red-700" },
  promo: {
    ...LIGHT_ON_DARK,
    bar: "bg-gradient-to-r from-violet-700 via-purple-700 to-fuchsia-800",
    button: "bg-[#fff] text-violet-800 hover:bg-[#f5f3ff]",
    accent: "bg-gradient-to-r from-violet-700 to-fuchsia-800",
  },
  neutral: { ...LIGHT_ON_DARK, bar: "bg-zinc-900 border-b border-white/10", button: "bg-[#fff] text-zinc-900 hover:bg-[#f4f4f5]", accent: "bg-zinc-800" },
};

export function themeFor(variant: string | null | undefined): VariantTheme {
  return VARIANT_THEMES[variant as AnnouncementVariant] ?? VARIANT_THEMES.info;
}

/** Short label shown as a badge by each template ("" = no badge). */
export const TEMPLATE_BADGES: Record<AnnouncementTemplate, string> = {
  standard: "",
  discount: "Limited offer",
  model_launch: "New model",
  model_update: "Model update",
  feature_launch: "New",
  maintenance: "Maintenance",
};

export function badgeFor(template: string | null | undefined): string {
  return TEMPLATE_BADGES[template as AnnouncementTemplate] ?? "";
}
