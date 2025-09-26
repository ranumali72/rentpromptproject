// utils/redirectIfNotLoggedIn.ts
"use client";

import { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { use } from "react";

export async function redirectIfNotLoggedIn(
  router: AppRouterInstance,
  targetPath: string,
  isAuthenticated: boolean
) {
  try {
    // 🔎 call your API to check logged-in user

    if (isAuthenticated) {
      // ✅ user exists → go to target
      router.push(targetPath);
    } else {
      // ❌ no user → redirect to sign-in
      router.push(`/sign-in?from=${encodeURIComponent(targetPath)}`);
    }
  } catch (err) {
    // console.error("Auth check failed:", err);
    router.push(`/sign-in?from=${encodeURIComponent(targetPath)}`);
  }
}
