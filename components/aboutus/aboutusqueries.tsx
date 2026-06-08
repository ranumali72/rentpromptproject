"use client";
import { Clock, MapPin, Sparkles, ShieldCheck } from "lucide-react";
import { QuerieForm } from "./querieform";

const HIGHLIGHTS = [
  {
    icon: <Clock className="h-5 w-5" />,
    title: "Fast replies",
    desc: "We typically respond within 24 hours on business days.",
  },
  {
    icon: <ShieldCheck className="h-5 w-5" />,
    title: "Billing first",
    desc: "Payment and account-access issues are always prioritised.",
  },
  {
    icon: <Sparkles className="h-5 w-5" />,
    title: "Real humans",
    desc: "A person on the team reads every message you send.",
  },
];

const AboutUsQueries = ({ showFields }: { showFields?: boolean }) => {
  return (
    <section className="px-5 sm:px-6 py-4 md:p-6 lg:py-12 bg-card">
      <div className="py-6 mx-auto max-w-[1280px]">
        <div className="flex flex-col-reverse md:flex-row gap-6 items-stretch">
          {/* Support info panel */}
          <div className="w-full md:w-1/2 flex flex-col rounded-2xl p-6 md:p-8 bg-gradient-to-br from-card to-secondary/20 border border-border/80 hover:border-border transition-colors shadow-sm">
            <h2 className="text-foreground text-2xl md:text-3xl lg:text-4xl font-bold tracking-tight">
              What to expect
            </h2>
            <p className="text-muted-foreground mt-2 text-sm">
              Send us a message and here&apos;s how we&apos;ll handle it.
            </p>

            <div className="mt-6 flex flex-col gap-4">
              {HIGHLIGHTS.map((h) => (
                <div key={h.title} className="flex items-start gap-3">
                  <span className="bg-primary/10 text-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
                    {h.icon}
                  </span>
                  <div className="text-left">
                    <p className="text-foreground text-sm font-semibold">
                      {h.title}
                    </p>
                    <p className="text-muted-foreground text-sm">{h.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-auto pt-6">
              <div className="overflow-hidden rounded-xl border border-border/60 bg-background/40">
                <div className="flex items-start gap-3 p-4 text-left">
                  <MapPin className="text-primary mt-0.5 h-5 w-5 shrink-0" />
                  <div>
                    <p className="text-foreground text-sm font-semibold">
                      RentPrompts
                    </p>
                    <p className="text-muted-foreground text-sm">
                      221 W 9th St, Wilmington, DE 19801, USA
                    </p>
                  </div>
                </div>
                <iframe
                  title="RentPrompts location"
                  src="https://www.google.com/maps?q=221+W+9th+St,+Wilmington,+DE+19801&output=embed"
                  className="block h-[200px] w-full border-0 grayscale-[0.2] transition-all duration-300 hover:grayscale-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                ></iframe>
              </div>
            </div>
          </div>

          <QuerieForm />
        </div>
      </div>
    </section>
  );
};
export default AboutUsQueries;
