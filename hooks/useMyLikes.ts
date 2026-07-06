"use client";

import { useEffect, useState } from "react";
import { useUser } from "@/app/context/UserContext";

type LikeCollection = "rapps" | "products";

const SERVER = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL;

// Module-level cache so the same (collection, user, id) is never re-fetched
// across components / re-renders within a session.
// key = `${collection}:${userId}:${id}` -> boolean (liked or not)
const likeCache = new Map<string, boolean>();

const cacheKey = (collection: LikeCollection, userId: string, id: string) =>
  `${collection}:${userId}:${id}`;

/**
 * Returns the subset of `ids` that the logged-in user has liked, as a Set.
 *
 * The public list endpoints are CDN-cached and no longer ship the likes
 * user-id arrays. This hook fetches only the current user's own liked ids
 * (POST /api/<collection>/my-likes, never cached) and merges them in.
 *
 * - Anonymous users => always an empty Set (no request fired).
 * - Already-known ids are served from the module cache (no duplicate calls).
 */
export function useMyLikes(
  collection: LikeCollection,
  ids: Array<string | number | null | undefined>,
): Set<string> {
  const { user } = useUser();
  const userId = user?.id;

  // Stable, de-duped list of string ids.
  const normalizedIds = Array.from(
    new Set(
      ids
        .filter((id): id is string | number => id !== null && id !== undefined)
        .map((id) => String(id)),
    ),
  );
  const idsKey = normalizedIds.join(",");

  const [likedSet, setLikedSet] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    if (!userId || normalizedIds.length === 0) {
      setLikedSet(new Set());
      return;
    }

    // Seed from cache; collect the ids we still need to ask the server about.
    const known = new Set<string>();
    const missing: string[] = [];
    for (const id of normalizedIds) {
      const key = cacheKey(collection, userId, id);
      if (likeCache.has(key)) {
        if (likeCache.get(key)) known.add(id);
      } else {
        missing.push(id);
      }
    }

    if (missing.length === 0) {
      setLikedSet(known);
      return;
    }

    let cancelled = false;
    fetch(`${SERVER}/api/${collection}/my-likes`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: missing }),
    })
      .then((r) => (r.ok ? r.json() : { likedIds: [], counts: {} }))
      .then((data: { likedIds?: string[]; counts?: Record<string, number> }) => {
        if (cancelled) return;
        const liked = new Set((data?.likedIds ?? []).map(String));
        for (const id of missing) {
          const isLiked = liked.has(id);
          likeCache.set(cacheKey(collection, userId, id), isLiked);
          if (isLiked) known.add(id);
        }
        // Seed the shared count cache with the server's LIVE counts so lists show
        // a fresh number despite the CDN-cached list payload (see setCachedLikeCount).
        if (data?.counts) {
          for (const [id, count] of Object.entries(data.counts)) {
            setCachedLikeCount(collection, id, count);
          }
        }
        setLikedSet(new Set(known));
      })
      .catch(() => {
        // Fail soft: leave hearts unfilled, don't break the list.
        if (!cancelled) setLikedSet(known);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collection, userId, idsKey]);

  return likedSet;
}

/**
 * Imperatively update the like cache after a like/unlike toggle so that
 * navigating back to a list reflects the new state without a refetch.
 */
export function setCachedLike(
  collection: LikeCollection,
  userId: string | undefined | null,
  id: string | number,
  liked: boolean,
) {
  if (!userId) return;
  likeCache.set(cacheKey(collection, userId, String(id)), liked);
}

// Authoritative like-count overrides, set after a like/unlike toggle. The public
// list endpoints are CDN-cached (s-maxage), so the count they ship can lag behind
// a fresh like. Lists prefer this override (when present) so the count reflects
// the user's own action immediately on back-navigation, without a refetch.
// key = `${collection}:${id}` -> count
const likeCountCache = new Map<string, number>();
const countKey = (collection: LikeCollection, id: string) =>
  `${collection}:${id}`;

export function setCachedLikeCount(
  collection: LikeCollection,
  id: string | number,
  count: number | undefined | null,
) {
  if (count === undefined || count === null || Number.isNaN(count)) return;
  likeCountCache.set(countKey(collection, String(id)), count);
}

export function getCachedLikeCount(
  collection: LikeCollection,
  id: string | number,
): number | undefined {
  return likeCountCache.get(countKey(collection, String(id)));
}
