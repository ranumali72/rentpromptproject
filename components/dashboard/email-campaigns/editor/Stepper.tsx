"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface StepperStep {
  key: string;
  label: string;
  hint: string;
}

/**
 * Numbered progress for the campaign editor. Every step stays clickable (moving forward still validates); a step with
 * an error shows a red ring so the admin can see where the problem is without opening each step.
 */
export function Stepper({
  steps,
  current,
  visited,
  withErrors,
  onSelect,
}: {
  steps: readonly StepperStep[];
  current: number;
  /** Highest step index the admin has reached. */
  visited: number;
  withErrors: ReadonlySet<number>;
  onSelect: (index: number) => void;
}) {
  return (
    <nav aria-label="Campaign steps" className="min-w-0">
      <p className="pb-3 text-xs font-medium text-muted-foreground sm:hidden">
        Step {current + 1} of {steps.length}: {steps[current].label}
      </p>
      <ol className="flex items-start">
        {steps.map((s, i) => {
          const isCurrent = i === current;
          const done = i < current || (i <= visited && i !== current);
          const error = withErrors.has(i);
          return (
            <li key={s.key} className="relative flex min-w-0 flex-1 flex-col items-center">
              {i > 0 ? (
                <span aria-hidden="true" className={cn("absolute right-1/2 top-4 h-px w-full -translate-y-1/2", i <= visited ? "bg-primary" : "bg-border")} />
              ) : null}
              <button
                type="button"
                onClick={() => onSelect(i)}
                aria-current={isCurrent ? "step" : undefined}
                className="group relative z-10 flex min-w-0 flex-col items-center gap-1.5 rounded-md px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 bg-background text-xs font-semibold transition-colors",
                    isCurrent && "border-primary bg-primary text-primary-foreground",
                    !isCurrent && done && "border-primary text-primary",
                    !isCurrent && !done && "border-border text-muted-foreground group-hover:border-foreground/40",
                    error && "ring-2 ring-destructive ring-offset-2 ring-offset-background",
                  )}
                >
                  {done && !isCurrent && !error ? <Check className="h-4 w-4" aria-hidden="true" /> : i + 1}
                </span>
                <span aria-hidden="true" className="hidden min-w-0 text-center sm:block">
                  <span className={cn("block truncate text-sm", isCurrent ? "font-semibold" : "text-muted-foreground")}>{s.label}</span>
                  <span className="block truncate text-xs text-muted-foreground">{s.hint}</span>
                </span>
                <span className="sr-only">
                  Step {i + 1}: {s.label}
                  {error ? " (has a problem)" : done ? " (done)" : ""}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
