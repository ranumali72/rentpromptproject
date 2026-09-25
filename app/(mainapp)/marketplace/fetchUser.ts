
import { cookies } from "next/headers";

// Decode the user from the JWT cookie WITHOUT a network call — same technique
// as app/layout.tsx's getSeedUserFromCookie. This page only ever consumes
// `.id` downstream (RentPlace -> GlobalCard's `propUser`, used solely as a
// fallback for like-gating and the owner-view check), which the token
// already carries, so the blocking `meapi` round-trip this used to make on
// every SSR render was pure overhead for a logged-in visitor.
//
// SECURITY: this decode does NOT verify the JWT signature (that's meapi's
// job — useUser()'s real, backend-validated data always takes priority once
// it resolves client-side). Only `.id` is returned, deliberately — an
// attacker can forge an arbitrary payload-token cookie, so fields like
// `role`/`accountStatus` would be fully attacker-controlled if exposed here.
// Never add them back to this return value without backend validation.
export default async function fetchUser() {
  try {
    const token = (await cookies()).get("payload-token")?.value;
    if (!token) return null;
    const base64 = token.split(".")[1]?.replace(/-/g, "+").replace(/_/g, "/");
    if (!base64) return null;
    const payload = JSON.parse(Buffer.from(base64, "base64").toString("utf8"));
    if (!payload?.id) return null;
    // Treat expired tokens as logged-out — matches getServerSideUser's behavior.
    if (payload.exp && payload.exp * 1000 < Date.now()) return null;
    return { id: payload.id } as any;
  } catch {
    return null;
  }
}
