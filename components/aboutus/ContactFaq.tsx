import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    q: "How quickly will I get a reply?",
    a: "We typically respond within 24 hours on business days. Billing and account-access issues are prioritised.",
  },
  {
    q: "I have a billing or payment problem — what do you need?",
    a: "Pick “Billing & Payments” as the inquiry type and include the email on your account plus the approximate date of the charge. That lets us find the transaction fast.",
  },
  {
    q: "How do earnings and payouts work?",
    a: "Creators earn when people use or buy their prompts and apps. You can track balances and request payouts from your dashboard. For anything unexpected, reach out with “Billing & Payments”.",
  },
  {
    q: "Can I get help building or publishing a prompt/app?",
    a: "Yes. Choose “Technical Support” and describe what you’re trying to do. Our AI Academy also has step-by-step guides for getting started.",
  },
  {
    q: "Do you offer partnerships or business plans?",
    a: "We do. Select “Partnership / Business” and tell us about your organisation and what you’re looking for, and the team will follow up.",
  },
  {
    q: "Where can I reach the community?",
    a: "Our Discord is the fastest place to ask other builders and the team. You’ll find the invite in the support channels above.",
  },
];

export function ContactFaq() {
  return (
    <section className="mx-auto max-w-3xl px-5 sm:px-6 py-14 md:py-20">
      <div className="text-center">
        <p className="text-indigo-400 text-sm font-semibold uppercase tracking-[0.18em]">
          FAQ
        </p>
        <h2 className="text-foreground mt-3 text-2xl font-bold tracking-tight md:text-4xl">
          Answers before you ask
        </h2>
        <p className="text-muted-foreground mx-auto mt-3 max-w-xl text-sm md:text-base">
          A few of the things people ask us most. Still stuck? Send a message
          above.
        </p>
      </div>

      <div className="mt-8 flex flex-col gap-3">
        {FAQS.map((faq, i) => (
          <details
            key={i}
            className="group rounded-xl border border-border/80 bg-card px-5 py-4 transition-colors open:border-border hover:border-border [&_summary::-webkit-details-marker]:hidden"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4">
              <span className="text-foreground text-sm font-medium md:text-base">
                {faq.q}
              </span>
              <ChevronDown className="text-muted-foreground h-5 w-5 shrink-0 transition-transform duration-200 group-open:rotate-180" />
            </summary>
            <p className="text-muted-foreground mt-3 text-sm leading-relaxed">
              {faq.a}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
