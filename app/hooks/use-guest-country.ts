"use client";

import { useEffect, useState } from "react";

const CACHE_KEY = "rp_guest_country";

/**
 * Detects a guest visitor's country (ISO-3166 alpha-2 code, e.g. "IN") so the
 * Product Slug Page can localize the displayed price for logged-out users.
 *
 * Resolution order:
 *   1. `initialCountry` — a value read server-side from CDN geo headers
 *      (Cloudflare `cf-ipcountry` / `x-vercel-ip-country`), available instantly.
 *   2. A per-session cached value from a prior detection.
 *   3. A client-side IP lookup as a fallback when no header is present.
 *
 * Only runs when `enabled` is true (i.e. for guests). Logged-in users keep the
 * Joule price and never trigger detection. Returns `null` until resolved; the
 * caller treats `null` as "India" (INR) so guests default to INR until IP
 * tracking confirms otherwise.
 */
export function useGuestCountry(
  enabled: boolean,
  initialCountry?: string | null
): string | null {
  const [country, setCountry] = useState<string | null>(
    initialCountry ? initialCountry.trim().toUpperCase() : null
  );

  useEffect(() => {
    if (!enabled) return;
    if (country) return; // already resolved (server header or prior run)

    // Reuse a value detected earlier this session.
    try {
      const cached = sessionStorage.getItem(CACHE_KEY);
      if (cached) {
        setCountry(cached);
        return;
      }
    } catch {
      // sessionStorage may be unavailable (privacy mode) — ignore and fetch.
    }

    let cancelled = false;
    const controller = new AbortController();

    fetch("https://ipapi.co/country/", { signal: controller.signal })
      .then((res) => (res.ok ? res.text() : null))
      .then((code) => {
        if (cancelled || !code) return;
        const normalized = code.trim().toUpperCase();
        if (!/^[A-Z]{2}$/.test(normalized)) return; // guard against error bodies
        try {
          sessionStorage.setItem(CACHE_KEY, normalized);
        } catch {
          // ignore storage failures
        }
        setCountry(normalized);
      })
      .catch(() => {
        // Network/detection failure — leave country null; caller defaults to USD.
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [enabled, country]);

  return country;
}
