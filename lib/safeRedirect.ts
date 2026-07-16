// Client-safe internal-redirect validator.
//
// Mirrors the `isSafeCallback()` logic in pages/api/auth/oauth-complete.ts so we
// never navigate to an attacker-supplied `?from=` / `?redirect=` value (open
// redirect → phishing). Accepts:
//   - relative paths with a single leading "/" (same-origin), rejecting "//host"
//     and "/\host" protocol-relative / backslash tricks;
//   - absolute URLs whose hostname is (a sub-domain of) rentprompts.(ai|com) or
//     colabro.ai.
// Everything else falls back to "/".
//
// This is a pure function with no server-only dependencies, so it is safe to use
// from both client components and server code.
export function safeInternalPath(value: string | null | undefined): string {
  if (typeof value !== "string" || !value) return "/";
  // Relative same-origin path: single leading slash, and not "//" or "/\".
  if (/^\/(?!\/)/.test(value) && !value.startsWith("/\\")) return value;
  try {
    const host = new URL(value).hostname.toLowerCase();
    if (/(^|\.)(rentprompts\.(ai|com)|colabro\.ai)$/.test(host)) return value;
  } catch {
    // Not a parseable absolute URL — fall through to the safe default.
  }
  return "/";
}
