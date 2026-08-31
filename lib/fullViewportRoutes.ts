/**
 * Routes that own the entire viewport: a compact header plus one internally
 * scrolling pane, and no footer.
 *
 * These pages size themselves to the viewport, so anything that adds height below
 * them (a footer) or above them (the taller multi-row header) makes the *body*
 * scrollable — which drags the header off-screen and exposes the footer behind the
 * chat. The predicate lives here because three separate places need to agree on it
 * (the header's compact variant, LayoutWrapper's footer + height, and
 * ConditionalFooter); when they were three independent hardcoded lists they
 * drifted, and each gap showed up as its own layout bug.
 */
export function isFullViewportRoute(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  return (
    pathname.startsWith("/generate/ai-chat") ||
    pathname.startsWith("/generate/shared")
  );
}
