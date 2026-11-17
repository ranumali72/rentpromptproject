import { ChevronDown } from "lucide-react";
import { normalizeFaq } from "@/lib/faq";

interface FaqAccordionProps {
  faqs?: unknown;
  className?: string;
}

/**
 * Page FAQ section. A server component on native <details>/<summary>: every answer is in the
 * initial HTML, and toggling, keyboard (Enter/Space) and screen-reader state come from the
 * browser with no client JS. Renders nothing when there is no usable FAQ — never an empty shell.
 * Text is rendered as plain text (escaped), never as HTML.
 */
const FaqAccordion = ({ faqs, className = "" }: FaqAccordionProps) => {
  const items = normalizeFaq(faqs);
  if (items.length === 0) return null;

  return (
    <section
      aria-labelledby="page-faq-heading"
      className={`bg-card rounded-lg py-6 shadow-lg text-left ${className}`}
    >
      <h2
        id="page-faq-heading"
        className="text-2xl font-bold text-foreground mb-6 text-center"
      >
        Frequently Asked Questions
      </h2>
      <div className="space-y-4">
        {items.map((faq) => (
          <details
            key={faq.question}
            className="group border border-border rounded-lg overflow-hidden"
          >
            <summary className="flex w-full cursor-pointer list-none items-center justify-between gap-4 p-4 text-left font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
              <span className="min-w-0 break-words">{faq.question}</span>
              <ChevronDown
                aria-hidden="true"
                className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
              />
            </summary>
            <div className="px-4 pt-3 pb-4 border-t border-border">
              <p className="text-foreground/80 leading-relaxed whitespace-pre-line break-words">
                {faq.answer}
              </p>
            </div>
          </details>
        ))}
      </div>
    </section>
  );
};

export default FaqAccordion;
