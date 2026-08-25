import { Skeleton } from "@/components/ui/skeleton";

// Placeholder for DescriptionToggle, which must stay ssr:false — it pulls
// sanitizeRichText -> isomorphic-dompurify, whose jsdom fallback throws on the
// server. Everything around it is server-rendered, so without a placeholder the
// description area is blank until hydration and then shifts the page when it lands.
//
// bg-secondary, not the Skeleton primitive's default bg-muted: this app's dark
// theme (app/globals.css) sets --background/--card/--muted to the same value, so
// bg-muted is invisible against the page — confirmed in browser, the skeleton was
// rendering but unseeable. --secondary is visibly lighter in that same palette.
const DescriptionToggleSkeleton = () => (
  <div className="w-full space-y-3" aria-hidden="true">
    <Skeleton className="h-4 w-full bg-secondary" />
    <Skeleton className="h-4 w-[92%] bg-secondary" />
    <Skeleton className="h-4 w-[97%] bg-secondary" />
    <Skeleton className="h-4 w-[65%] bg-secondary" />
  </div>
);

export default DescriptionToggleSkeleton;
