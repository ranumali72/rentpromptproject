import type { Metadata } from "next";

// Not linked from anywhere on the site and not in the sitemap; without its own
// metadata it would be indexed with the site-wide default title and description.
// Remove this layout if the page is ever launched publicly.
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
