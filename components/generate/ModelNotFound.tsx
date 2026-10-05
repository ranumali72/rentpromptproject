import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SearchX, Home, Sparkles } from "lucide-react";

/**
 * Shown when a /generate/<kind>/<slug> page resolves no model.
 *
 * The three model pages each rendered a single centred line ("No model found."),
 * which left the footer sitting directly under one line of text and read as a
 * broken page rather than an empty state. This fills the viewport the same way
 * the site's top-level not-found page does, so the footer lands below it.
 */
const ModelNotFound = ({ kind = "model" }: { kind?: string }) => {
  return (
    // Centered both axes in the space below the header. min-h-[80vh] fills most of
    // the viewport under the header so justify-center lands the block at the true
    // visual centre rather than floating it high or low.
    <div className="min-h-[80vh] flex flex-col items-center justify-center px-4 py-16">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="flex justify-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full border border-border/60 bg-card">
            <SearchX className="h-9 w-9 text-muted-foreground" />
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">
            This {kind} isn&apos;t available
          </h1>
          <p className="text-muted-foreground">
            It may have been renamed, unpublished, or the link could be out of
            date. Browse the other {kind}s and pick one to run.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center items-center pt-2">
          <Link href="/generate/models">
            <Button size="lg" className="gap-2 min-w-[190px]">
              <Sparkles className="w-4 h-4" />
              Browse models
            </Button>
          </Link>
          <Link href="/">
            <Button size="lg" variant="outline" className="gap-2 min-w-[190px]">
              <Home className="w-4 h-4" />
              Back to Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ModelNotFound;
