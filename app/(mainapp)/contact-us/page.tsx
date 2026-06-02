import type { Metadata } from "next";
import AboutUsQueries from "@/components/aboutus/aboutusqueries";

export const metadata: Metadata = {
  title: "Support — Contact Us",
  description:
    "Need help or have a question? Reach the RentPrompts support team — write to us, drop a query, or find us on the map. We're here to help.",
  alternates: { canonical: "/contact-us" },
};

export default function ContactUsPage() {
  return (
    <main className="bg-background">
      <section className="mx-auto max-w-5xl px-4 pt-10 text-center md:pt-16">
        <p className="text-primary text-sm font-semibold uppercase tracking-[0.18em]">Support</p>
        <h1 className="text-secondary-foreground mt-3 text-3xl font-bold tracking-tight md:text-5xl">
          We&apos;re here to help
        </h1>
        <p className="text-muted-foreground mx-auto mt-4 max-w-xl text-base md:text-lg">
          Have a question, need a hand, or want to talk to the team? Write to us below — or reach out
          directly. We read everything and get back fast.
        </p>
      </section>

      <section id="write-to-us">
        <AboutUsQueries showFields />
      </section>
    </main>
  );
}
