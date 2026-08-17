// Display-only guest pricing for the Product Slug Page.
//
// Logged-in users always see the raw Joule price. These helpers localize the
// price for GUEST (not logged-in) visitors only — India → INR, elsewhere → USD.
// They are purely for display and do NOT affect the actual pricing, Joule
// calculations, or the checkout flow.

// Joules per 1 USD (kept in sync with lib/utils/joulesAsUSD.ts).
const JOULES_PER_USD = Number(process.env.NEXT_PUBLIC_USD_TO_JOULES_RATE) || 88;
// INR per 1 Joule.
const INR_PER_JOULE = Number(process.env.NEXT_PUBLIC_INR_PER_JOULE) || 1;

export type GuestCurrency = "INR" | "USD";

/** True when the ISO-3166 alpha-2 country code represents India. */
export function isIndiaCountry(code?: string | null): boolean {
  return (code || "").trim().toUpperCase() === "IN";
}

/**
 * Maps a country code to the guest display currency. India → INR. A confirmed
 * non-India country → USD. An undetected country (code is null/undefined,
 * i.e. IP lookup hasn't resolved yet) defaults to INR rather than USD, so
 * guests briefly see INR instead of flashing USD before detection completes.
 */
export function guestCurrencyForCountry(code?: string | null): GuestCurrency {
  if (code == null) return "INR";
  return isIndiaCountry(code) ? "INR" : "USD";
}

/**
 * Formats a Joule price into a localized currency string for guests.
 * INR is shown as a whole number (₹), USD keeps two decimals ($).
 */
export function formatGuestPrice(
  joules: number | string | undefined | null,
  currency: GuestCurrency
): string {
  const parsed = typeof joules === "string" ? parseFloat(joules) : joules ?? 0;
  const amount = Number.isFinite(parsed) ? (parsed as number) : 0;

  if (currency === "INR") {
    const inr = Math.round(amount * INR_PER_JOULE);
    return `₹${inr.toLocaleString("en-IN")}`;
  }

  const usd = amount / JOULES_PER_USD;
  return `$${usd.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
