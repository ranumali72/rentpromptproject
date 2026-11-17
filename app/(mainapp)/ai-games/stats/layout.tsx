import type { Metadata } from "next";

// Utility / transactional / per-user route: never belongs in a search index.
// (Where robots.txt also disallows the path, this is the backstop if that rule
// is ever relaxed — a crawler blocked by robots.txt can never see this tag.)
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function NoIndexLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
