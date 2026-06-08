import type { Metadata } from "next";
import AboutUsQueries from "@/components/aboutus/aboutusqueries";
import { ContactChannels } from "@/components/aboutus/ContactChannels";
import { ContactFaq } from "@/components/aboutus/ContactFaq";

export const metadata: Metadata = {
  title: "Support — Contact Us",
  description:
    "Need help or have a question? Reach the RentPrompts support team — write to us, drop a query, or find us on the map. We're here to help.",
  alternates: { canonical: "/contact-us" },
};

export default function ContactUsPage() {
  return (
    <main className="bg-background">
      {/* Hero */}
      <section className="relative overflow-hidden">
        {/* Aurora background */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10"
        >
          <div className="absolute left-1/2 top-[-30%] h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-primary/20 blur-[120px]" />
          <div className="absolute left-[15%] top-[10%] h-[260px] w-[260px] rounded-full bg-secondary/30 blur-[100px]" />
        </div>

        <div className="mx-auto max-w-[1280px] px-5 sm:px-6 pt-20 text-center md:pt-24">
          <p className="text-indigo-400 text-sm font-semibold uppercase tracking-[0.18em]">
            Support
          </p>
          <h1 className="text-foreground mt-3 text-3xl font-bold tracking-tight md:text-5xl">
            We&apos;re here to help
          </h1>
          <p className="text-muted-foreground mx-auto mt-4 max-w-xl text-base md:text-lg">
            Have a question, need a hand, or want to talk to the team? Pick a
            channel below or write to us — we read everything and get back fast.
          </p>
        </div>
      </section>

      {/* Quick channels */}
      <ContactChannels />

      {/* Write to us */}
      <section id="write-to-us" className="mt-12 md:mt-16">
        <AboutUsQueries showFields />
      </section>

      {/* FAQ */}
      <ContactFaq />
    </main>
  );
}
