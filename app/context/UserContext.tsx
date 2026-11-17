"use client";

import { User } from "../../server/payload-types";
import React, {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  useEffect,
} from "react";
import { useQuery, useQueryClient, type QueryClient, type QueryKey } from "@tanstack/react-query";
import { usePathname } from "next/navigation";
import EmailVerificationModal from "@/components/EmailVerificationModal";

interface UserContextType {
  user: User | null;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
  /** Re-fetches /meapi (shared with every other caller) and resolves with the
   *  fresh profile, or null if the request failed. Never rejects. */
  refreshUser: () => Promise<User | null>;
  isLoadingUser: boolean;
  /** True once `user` is the backend-verified profile (from /meapi or a login
   *  response) rather than the JWT-decoded placeholder shown on first paint.
   *  Gate anything that must not trust an unverified cookie on this. */
  isUserVerified: boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

// Single cache entry for "the current user" — every component that calls
// useUser() reads this SAME query. Only the first caller within `staleTime`
// triggers a network request; every other mount/component gets the cached
// result for free. Exported so future call sites can key off it directly
// (e.g. queryClient.invalidateQueries({ queryKey: USER_QUERY_KEY })) instead
// of re-implementing their own fetch to "/api/users/meapi".
export const USER_QUERY_KEY: QueryKey = ["me"];
// Liveness (accountStatus) is now handled by the dedicated session-status query
// below, so the full profile no longer needs to double as a security check —
// it only needs to be roughly fresh for display purposes.
const USER_QUERY_STALE_TIME_MS = 5 * 60_000;

// The ONE thing every page actually needs to know cheaply: is this session
// still valid. Separate query, separate (tiny) endpoint, polled on its own
// schedule — completely decoupled from the heavy full-profile fetch above.
export const SESSION_STATUS_QUERY_KEY: QueryKey = ["session-status"];
const SESSION_STATUS_POLL_INTERVAL_MS = 5 * 60_000;
// A verified /meapi profile already carries accountStatus, so the session-status
// answer it implies is seeded into the cache instead of being fetched again in
// the same page load. The seed counts as fresh for this long; after that (and
// after the first real poll) window-focus re-checks work exactly as before.
const SESSION_STATUS_SEED_FRESH_MS = 60_000;
// See the cookie self-upgrade effect in UserProvider.
const COOKIE_REFRESH_MIN_AGE_MS = 12 * 60 * 60_000;

class MeApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

interface SessionStatus {
  active: boolean;
  accountStatus?: string;
  /** Set only on the entry seeded from a verified /meapi profile. */
  fromProfile?: boolean;
}

// Runs `fn` once the browser is idle (or after `timeoutMs` at the latest), so
// bookkeeping requests don't compete with the page's own data on load.
function whenIdle(fn: () => void, timeoutMs = 2_000): () => void {
  if (typeof window === "undefined") return () => {};
  if ("requestIdleCallback" in window) {
    const id = window.requestIdleCallback(fn, { timeout: timeoutMs });
    return () => window.cancelIdleCallback(id);
  }
  const id = setTimeout(fn, 1);
  return () => clearTimeout(id);
}

/** A verified /meapi profile already answers "is this session active?" — seed the
 *  liveness query with it so it isn't asked again right away. Blocked/suspended
 *  profiles are not seeded: UserProvider's effect on the profile ends those
 *  sessions, and the liveness query then checks for itself. */
function seedSessionStatusFromProfile(queryClient: QueryClient, me: User | null | undefined) {
  const accountStatus = (me as any)?.accountStatus;
  if (!me || accountStatus === "blocked" || accountStatus === "suspended") return;
  const seed: SessionStatus = {
    active: true,
    accountStatus: accountStatus ?? "active",
    fromProfile: true,
  };
  queryClient.setQueryData(SESSION_STATUS_QUERY_KEY, seed);
}

/** Single-field liveness check — no media join, no write, no profile data.
 * This is what should be polled/re-checked, NOT fetchMe(). */
async function fetchSessionStatus(): Promise<SessionStatus> {
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/session-status`,
    { credentials: "include", cache: "no-store" },
  );
  if (response.status === 401) {
    return { active: false };
  }
  if (!response.ok) {
    throw new MeApiError(`session-status request failed (${response.status})`, response.status);
  }
  return response.json();
}

/** Fetches the current user from the heavy /meapi endpoint. Never call this
 * directly from feature code — use useUser()'s `user` (already cached) or
 * `refreshUser()` (explicitly re-fetches, deduped by React Query). */
export async function fetchMe(): Promise<User> {
  const storedToken =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  // No Content-Type: this GET has no body, and the header would force a CORS
  // preflight (an extra round trip) before every /meapi call. Authorization
  // (a non-simple header) is only sent when a token was stored at login.
  const headers: Record<string, string> = {};
  if (storedToken) {
    headers["Authorization"] = `Bearer ${storedToken}`;
  }

  const response = await fetch(
    `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`,
    { credentials: "include", headers, cache: "no-store" },
  );

  if (!response.ok) {
    throw new MeApiError(`meapi request failed (${response.status})`, response.status);
  }

  const data = await response.json();
  return (data.data ?? data.user ?? data) as User;
}

/**
 * Track login analytics + check if verification modal should show
 */
async function recordLoginAndCheck(
  serverUrl: string,
): Promise<{ isFirstLoginToday: boolean; authProvider: string } | null> {
  try {
    const res = await fetch(`${serverUrl}/api/users/record-login`, {
      method: "POST",
      credentials: "include",
    });

    if (!res.ok) return null;

    const data = await res.json();

    return {
      isFirstLoginToday: data.isFirstLoginToday === true,
      authProvider: data.authProvider ?? "email",
    };
  } catch {
    return null;
  }
}

export const UserProvider: React.FC<{
  children: React.ReactNode;
  initialUser?: User | null;
}> = ({ children, initialUser = null }) => {
  const queryClient = useQueryClient();
  const [showVerificationModal, setShowVerificationModal] = useState(false);

  const pathname = usePathname();
  const isOnboarding = pathname?.startsWith("/onboarding");

  const hasRecordedLogin = useRef(false);
  const hasEvaluatedVerificationModal = useRef(false);
  const hasRequestedCookieUpgrade = useRef(false);
  const [loginCheckResult, setLoginCheckResult] = useState<{
    isFirstLoginToday: boolean;
    authProvider: string;
  } | null>(null);
  // The SSR seed as it was decoded from the cookie — used to detect a token
  // that predates the profileImageUrl JWT claim so we can upgrade it in place.
  const seedUserRef = useRef<User | null>(initialUser);

  // One shared query for the whole app. `placeholderData` paints the
  // JWT-seeded user instantly (no loading flicker) while a real fetch still
  // runs in the background — it does NOT skip the network call, it only
  // avoids showing a blank/loading state for a user we can already guess.
  // `staleTime` is what actually kills the "fires again on every page" bug:
  // any component mounting within the window just reads this cached result.
  const {
    data,
    isPending,
    isPlaceholderData,
    error,
    isError,
    refetch,
  } = useQuery<User, MeApiError>({
    queryKey: USER_QUERY_KEY,
    queryFn: async () => {
      const me = await fetchMe();
      // meapi just answered "is this session active?" — seed the liveness
      // query with it so it doesn't fire a duplicate request right away.
      seedSessionStatusFromProfile(queryClient, me);
      return me;
    },
    ...(initialUser ? { placeholderData: initialUser } : {}),
    staleTime: USER_QUERY_STALE_TIME_MS,
    retry: false,
    refetchOnWindowFocus: false,
  });

  const user = (data ?? null) as User | null;

  // An explicit 401 always means "not logged in" — force the cache to null
  // and drop the stale local token, even if a previous good value is cached.
  useEffect(() => {
    if (!isError) return;
    if (error?.status === 401) {
      queryClient.setQueryData(USER_QUERY_KEY, null);
      if (typeof window !== "undefined") localStorage.removeItem("token");
    }
    // Any other error (network hiccup, 5xx) is left alone: React Query keeps
    // showing the last known-good user instead of bouncing them to logged-out.
  }, [isError, error, queryClient]);

  // Shared by both the full-profile check (below) and the lightweight
  // session-status poll — one place that knows how to end a blocked/
  // suspended session, regardless of which query noticed it first.
  const forceLogoutBlocked = useCallback(
    async (accountStatus: string) => {
      queryClient.setQueryData(USER_QUERY_KEY, null);
      if (typeof window !== "undefined") localStorage.removeItem("token");
      // Await (with keepalive so it survives the navigation below) so the
      // HttpOnly cookie is actually cleared server-side before we redirect —
      // otherwise the hard navigation can abort the request mid-flight, the
      // cookie survives, and the next load re-seeds a "logged in" user whose
      // session-status poll immediately re-triggers this same redirect.
      try {
        await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/logout`, {
          method: "POST",
          credentials: "include",
          keepalive: true,
        });
      } catch {
        // Best-effort — local state is already cleared above regardless.
      }
      const msg =
        accountStatus === "blocked"
          ? "Your account has been permanently blocked due to a violation of our terms of service."
          : "Your account has been temporarily suspended.";
      window.location.replace(`/sign-in?error=login_failed&message=${encodeURIComponent(msg)}`);
    },
    [queryClient],
  );

  // Cheap, frequent liveness check — polls only the single field that can go
  // stale (accountStatus), on its own schedule, completely independent of the
  // full-profile fetch above. This is the mechanism that actually answers
  // "is the session still active", not fetchMe().
  const { data: sessionStatus } = useQuery<SessionStatus>({
    queryKey: SESSION_STATUS_QUERY_KEY,
    queryFn: fetchSessionStatus,
    // Starts once the real profile has loaded (not the JWT-decoded placeholder):
    // on page load meapi performs the same accountStatus check, and the effect
    // on `data` below ends a blocked/suspended session from it.
    enabled: !!user && !isPlaceholderData,
    staleTime: (query) =>
      (query.state.data as SessionStatus | undefined)?.fromProfile
        ? SESSION_STATUS_SEED_FRESH_MS
        : 0,
    refetchInterval: SESSION_STATUS_POLL_INTERVAL_MS,
    refetchOnWindowFocus: true,
    retry: false,
  });

  useEffect(() => {
    if (!sessionStatus || sessionStatus.active) return;
    // Only show the alarming "blocked/suspended" messaging + forced redirect
    // when the backend actually said so. A plain inactive session (e.g. the
    // 401/no-token case, which reports `active:false` with no accountStatus)
    // just means "not logged in" — that's a quiet sign-out, not an account
    // action, and should never be mislabeled as a suspension.
    if (sessionStatus.accountStatus === "blocked" || sessionStatus.accountStatus === "suspended") {
      forceLogoutBlocked(sessionStatus.accountStatus);
      return;
    }
    queryClient.setQueryData(USER_QUERY_KEY, null);
    if (typeof window !== "undefined") localStorage.removeItem("token");
  }, [sessionStatus, forceLogoutBlocked, queryClient]);

  // Runs on the placeholder immediately (catches an already-stale JWT claim)
  // and again once the real fetch resolves — a defense-in-depth duplicate of
  // the session-status check above (this one only runs once per profile
  // fetch, not periodically, so the poll above is what actually keeps a
  // mid-session block from lingering for up to 3 days).
  useEffect(() => {
    if (!data) return;
    const userData = data as any;

    if (userData.accountStatus === "blocked" || userData.accountStatus === "suspended") {
      forceLogoutBlocked(userData.accountStatus);
      return;
    }

    // Cookie self-upgrade: if the SSR seed came from a token whose avatar
    // claim is missing (issued before the claim existed) or stale (avatar
    // changed since login), re-issue the cookie once. The next full page
    // load then paints the current avatar straight from the SSR HTML.
    // Avatar-less accounts (profileImageUrl null) never trigger it.
    // The seed (app/layout.tsx) carries the token's claim as `profileImageUrl`;
    // this used to compare `seed.profileImage`, which the seed never has, so the
    // cookie was re-issued (/api/auth/refresh-cookie → backend refresh-token) on
    // every page load for every user with an avatar. As a side effect those
    // users' 3-day sessions kept sliding forward; that is preserved, but paced:
    // a token older than COOKIE_REFRESH_MIN_AGE_MS is still re-issued, a fresh
    // one only when its avatar claim is actually missing or stale.
    const seed = seedUserRef.current as any;
    const claimUrl = userData?.profileImageUrl;
    const claimIsStale = seed?.profileImageUrl !== claimUrl;
    const tokenIsAging =
      typeof seed?.iat !== "number" ||
      Date.now() - seed.iat * 1000 > COOKIE_REFRESH_MIN_AGE_MS;
    if (
      !hasRequestedCookieUpgrade.current &&
      seed?.id &&
      claimUrl &&
      (claimIsStale || tokenIsAging)
    ) {
      hasRequestedCookieUpgrade.current = true;
      fetch("/api/auth/refresh-cookie", { method: "POST" }).catch(() => {});
    }
  }, [data, forceLogoutBlocked]);

  /**
   * Login tracking.
   * sessionStorage persists across page refreshes within the same tab but clears
   * when the tab is closed — so we only call record-login once per tab session.
   * This only records the login and stashes the result; it deliberately does
   * NOT decide whether to show the verification modal, since `user` here may
   * still be the JWT-seeded placeholder (which has no `isVerified` claim).
   */
  useEffect(() => {
    const userId = (user as any)?.id;
    if (!userId) return;

    if (hasRecordedLogin.current) return;
    hasRecordedLogin.current = true;

    const sessionKey = `login_recorded_${userId}`;
    if (typeof window !== "undefined" && sessionStorage.getItem(sessionKey)) return;

    const serverUrl = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL ?? "";

    // Bookkeeping, not page content: sent once the page is idle so it doesn't
    // compete with the page's own requests. The tab is marked as recorded only
    // when the request is actually sent, so a reload before then still records.
    // (UserProvider lives in the root layout and never unmounts, so the idle
    // callback is intentionally not cancelled.)
    whenIdle(() => {
      if (sessionStorage.getItem(sessionKey)) return;
      sessionStorage.setItem(sessionKey, "1");
      recordLoginAndCheck(serverUrl).then((result) => {
        if (!result) return;
        setLoginCheckResult(result);
      });
    });
  }, [(user as any)?.id]);

  /**
   * Verification modal decision — split out from the recording effect above
   * so it only evaluates `isVerified` once the REAL /meapi data has landed
   * (isPlaceholderData: false). The seed user decoded straight from the JWT
   * cookie has no `isVerified` claim, so checking it against the placeholder
   * always read `undefined` and showed the modal for already-verified users
   * on their first login of the day.
   */
  useEffect(() => {
    if (!loginCheckResult) return;
    if (isPlaceholderData) return;
    if (hasEvaluatedVerificationModal.current) return;

    const userId = (user as any)?.id;
    if (!userId) return;

    hasEvaluatedVerificationModal.current = true;

    const { isFirstLoginToday, authProvider } = loginCheckResult;
    const isVerified = (user as any)?.isVerified;
    const isEmailUser = !authProvider || authProvider === "email";

    if (isFirstLoginToday && !isVerified && isEmailUser) {
      setShowVerificationModal(true);
    }
  }, [loginCheckResult, isPlaceholderData, user]);

  // Explicit re-fetch (post-login, post-profile-edit, etc). Deduped by React
  // Query: if a refetch for this query is already in flight, callers share
  // the same promise instead of firing a second request.
  const refreshUser = useCallback(async (): Promise<User | null> => {
    const result = await refetch();
    return result.isSuccess ? ((result.data ?? null) as User | null) : null;
  }, [refetch]);

  const setUser = useCallback<React.Dispatch<React.SetStateAction<User | null>>>(
    (valueOrUpdater) => {
      queryClient.setQueryData<User | null>(USER_QUERY_KEY, (prev) =>
        typeof valueOrUpdater === "function"
          ? (valueOrUpdater as (prev: User | null) => User | null)(prev ?? null)
          : valueOrUpdater,
      );
    },
    [queryClient],
  );

  return (
    <UserContext.Provider
      value={{
        user,
        setUser,
        refreshUser,
        isLoadingUser: isPending,
        isUserVerified: !!user && !isPlaceholderData,
      }}
    >
      {children}

      {!isOnboarding &&
        showVerificationModal &&
        (user as any)?.id &&
        !(user as any)?.isVerified && (
          <EmailVerificationModal
            isOpen={showVerificationModal}
            email={(user as any)?.email}
            onClose={() => setShowVerificationModal(false)}
          />
        )}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
};
