import type { Metadata } from "next";
import { Suspense } from "react";
import UnsubscribeClient from "./UnsubscribeClient";

export const metadata: Metadata = {
  title: "Email preferences",
  robots: { index: false, follow: false },
  // The token lives in the query string: never leak it via the Referer header.
  referrer: "no-referrer",
};

export default function UnsubscribePage() {
  return (
    <main className="container flex min-h-[70vh] items-center justify-center px-4 py-12">
      <Suspense
        fallback={
          <p role="status" className="text-sm text-muted-foreground">
            Loading...
          </p>
        }
      >
        <UnsubscribeClient />
      </Suspense>
    </main>
  );
}
