"use client";

import { usePathname } from "next/navigation";
import { isFullViewportRoute } from "@/lib/fullViewportRoutes";

/**
 * Wraps every main-app page, between the header and the footer.
 *
 * The footer used to be the page's next sibling, directly under whatever the page had
 * rendered so far. Two things followed from that:
 *   - while a page was still loading (a short skeleton, or a client section with no data
 *     yet) the footer sat right under the header, so the site appeared to load
 *     "bottom-up": footer first, then content pushing it down;
 *   - Next.js scrolls a new page to its first visible element, skipping fixed / sticky /
 *     zero-size ones by walking to the next sibling. A page whose first elements were
 *     skipped handed that walk to the footer, and the navigation scrolled to the footer.
 *
 * One screen of minimum height keeps the footer below the fold until real content is
 * there, and being the footer's parent-sibling (not the page's) keeps it out of that walk.
 * Full-viewport routes size themselves to the viewport and have no footer, so there the
 * frame only passes the flex column through.
 */
export default function PageFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div className={isFullViewportRoute(pathname) ? "flex min-h-0 flex-1 flex-col" : "min-h-[100dvh]"}>
      {children}
    </div>
  );
}
