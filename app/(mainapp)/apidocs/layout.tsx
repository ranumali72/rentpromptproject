import type { Metadata } from "next";

// The page is a client component, so its metadata lives in this layout.
const title = "RentPrompts API Documentation";
const description =
  "Developer documentation for the RentPrompts API: authenticate with an API key, run text, image, video and audio models over HTTP, and see per-model pricing, with Python, JavaScript, Java and cURL examples.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/apidocs" },
  openGraph: {
    title,
    description,
    url: "/apidocs",
    siteName: "RentPrompts",
    type: "website",
  },
  twitter: { card: "summary_large_image", title, description },
};

export default function ApiDocsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
