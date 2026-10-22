"use client";

import { useQuery } from "@tanstack/react-query";

/**
 * The full public model catalogue (`GET /api/models/getAllModel?limit=0`, ~200 KB),
 * shared through the app's React Query cache so the home "Latest AI Models" reel and
 * the /generate model grid reuse one response instead of each downloading it again
 * on every mount / client-side navigation.
 *
 * The response is identical with and without auth for regular users (verified
 * against the backend), so it is requested WITHOUT credentials — an authenticated
 * request costs an extra auth round trip and, in production, skips the edge cache.
 * The one exception is admins: the endpoint also returns not-yet-approved models to
 * them, so callers that used to send credentials pass `withCredentials` for admins
 * only, and that variant is cached under its own key.
 */
export function useAllModels<T = any>({
  enabled = true,
  withCredentials = false,
}: {
  enabled?: boolean;
  withCredentials?: boolean;
} = {}) {
  return useQuery<T[]>({
    queryKey: ["models", "getAllModel", "limit=0", withCredentials ? "credentials" : "public"],
    queryFn: async () => {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/models/getAllModel?limit=0`,
        withCredentials ? { credentials: "include" } : undefined
      );
      if (!res.ok) {
        throw new Error(`getAllModel request failed (${res.status})`);
      }
      const data = await res.json();
      return (data?.data || []) as T[];
    },
    enabled,
    // The backend caches this list too; within a session it only changes when an
    // admin approves a model.
    staleTime: 5 * 60_000,
    // Both callers previously made exactly one attempt and showed their empty state
    // on failure; keep that instead of React Query's default 3 retries.
    retry: false,
    refetchOnWindowFocus: false,
  });
}

/** Mirrors the backend's `user?.role?.includes('admin')` check. */
export function isAdminUser(user: any): boolean {
  const role = user?.role;
  if (Array.isArray(role)) return role.includes("admin");
  return typeof role === "string" && role.includes("admin");
}
