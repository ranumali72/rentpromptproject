import Link from "next/link"
import { ChevronDown } from "lucide-react"

import type { AiGamesFaqItem } from "./aiGamesFaqData"

interface AiGamesFaqProps {
  items: AiGamesFaqItem[]
  title: string
  intro: string
  // Distinct per page so aria-labelledby ids stay unique if two ever share a route.
  idPrefix: string
}

// Server Component on purpose, so the answers are in the initial HTML for crawlers.
// Native <details>/<summary> gives a keyboard- and screen-reader-accessible
// accordion with no JS.
export default function AiGamesFaq({
  items,
  title,
  intro,
  idPrefix,
}: AiGamesFaqProps) {
  const headingId = `${idPrefix}-faq-heading`
  return (
    <section
      aria-labelledby={headingId}
      className="mx-auto mt-16 max-w-4xl px-4 pb-16 text-foreground"
    >
      <div className="mb-8 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
          FAQ
        </p>
        <h2
          id={headingId}
          className="mt-2 text-3xl font-black tracking-tight md:text-4xl"
        >
          {title}
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-base text-muted-foreground">
          {intro}
        </p>
      </div>

      <div className="space-y-3">
        {items.map((item) => (
          <details
            key={item.question}
            className="group overflow-hidden rounded-lg border border-border bg-card"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4 text-left font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
              <h3 className="text-base font-medium">{item.question}</h3>
              <ChevronDown
                aria-hidden="true"
                className="h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180"
              />
            </summary>
            <div className="border-t border-border px-4 pb-4 pt-3">
              <p className="leading-relaxed text-foreground/80">{item.answer}</p>
              {item.links && item.links.length > 0 && (
                <p className="mt-3 text-sm text-muted-foreground">
                  Related:{" "}
                  {item.links.map((link, i) => (
                    <span key={link.href}>
                      {i > 0 && " · "}
                      <Link
                        href={link.href}
                        className="font-medium text-primary underline-offset-4 hover:underline"
                      >
                        {link.label}
                      </Link>
                    </span>
                  ))}
                </p>
              )}
            </div>
          </details>
        ))}
      </div>
    </section>
  )
}
