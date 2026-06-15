import { getPageMetadata } from "@/app/utils/getPageMetadata";
import AboutHero from "./_components/AboutHero";
import PortraitBase from "./_components/PortraitBase";
import EditorialTestimonials from "./_components/EditorialTestimonials";
import { Reveal, Marquee } from "../business/_components/motion";
import { Eyebrow, LongArrowRight } from "../business/_components/ui";
import CtaButton from "../business/_components/CtaButton";

export async function generateMetadata() {
  return await getPageMetadata(
    "aboutus",
    "About Us — RentPrompts",
    "Learn about RentPrompts, our mission, core values, leadership team, and our global community of AI creators and builders on demand.",
    "/aboutus"
  );
}

const WRAP = "mx-auto max-w-[1180px] px-8 max-[720px]:px-5";

const SECTION_HEAD =
  "font-display font-normal text-[clamp(30px,4vw,48px)] leading-[1.06] tracking-[-0.03em] text-[#f5f1ea]";

const VALUES = [
  { t: "Own the stack", d: "Self-host, white-label, fork when you need to. Your data and keys stay yours." },
  { t: "Ship what we run", d: "Products come from our own recruiting, coaching, and sales workflows — not slide decks." },
  { t: "Community economics", d: "Builders maintain the platform together so capability does not mean enterprise rent." },
  { t: "Production bar", d: "Uptime, cost per outcome, and deploy time — not demo metrics." },
];

const TEAM = [
  {
    name: "Rahul Singh Tomar",
    role: "Co-Founder & CMO",
    initials: "RT",
    accent: "violet" as const,
    src: "https://assets.rentprompts.com/rahul_tomar-6fb9c9972fd3.webp",
    onlyImage: true,
    linkedin: "https://www.linkedin.com/in/singhrahultomar/",
  },
  {
    name: "Vishal Patidar",
    role: "Co-Founder & CEO",
    initials: "VP",
    accent: "amber" as const,
    src: "https://assets.rentprompts.com/vishal_patidar-6e14bb8fc90d.webp",
    onlyImage: true,
    linkedin: "https://www.linkedin.com/in/vishal-patidar-cofounder-rentprompts/",
  },
  {
    name: "Ankur Gujar",
    role: "Co-Founder & CTO",
    initials: "AG",
    accent: "violet" as const,
    src: "https://assets.rentprompts.com/ankur_gujar-e8810c85694c.webp",
    onlyImage: true,
    linkedin: "https://www.linkedin.com/in/aliveankur/",
  },
];

const PROOF_LOGOS = [
  "Mercedes-Benz",
  "Punjab University",
  "Medanta",
  "Fairfax Group",
  "APTECH",
  "Odyssey Group",
  "Quantic Cloud",
  "Alphanexis",
];

export default function AboutPage() {
  return (
    <>
      <AboutHero />

      {/* Who we are */}
      <section id="who" className="py-20 max-[720px]:py-14">
        <div className={WRAP}>
          <Reveal className="max-w-[720px]">
            <Eyebrow>Who we are</Eyebrow>
            <h2 className={`mt-4 ${SECTION_HEAD}`}>
              Operators who built the tools they{" "}
              <em className="not-italic italic text-[#a78bfa]">could not buy.</em>
            </h2>
          </Reveal>

          <div className="mt-12 grid gap-14 lg:grid-cols-[1fr_0.42fr] lg:gap-20">
            <Reveal>
              <div className="space-y-5 text-[17px] leading-[1.65] text-[#cdc8e0]">
                <p>
                  RentPrompts started in real businesses — recruiting, coaching, sales — when off-the-shelf AI meant too
                  many subscriptions and no path to on-prem or ownership.
                </p>
                <p className="text-[#f5f1ea]">
                  Today we are a global community of creators and builders on one side, and a catalogue of
                  self-hostable products and execution services on the other. Same stack, two audiences.
                </p>
              </div>
            </Reveal>
            <Reveal delay={0.08}>
              <blockquote className="border-l-2 border-[#a78bfa]/50 pl-6">
                <p className="font-display text-[clamp(20px,2.2vw,26px)] font-normal leading-[1.35] tracking-[-0.01em] text-[#f5f1ea]">
                  Wilmington HQ · India product & ops · global builder network
                </p>
              </blockquote>
            </Reveal>
          </div>
        </div>
      </section>

      {/* What we do — editorial columns, no cards */}
      <section id="what" className="py-20 max-[720px]:py-14">
        <div className={WRAP}>
          <Reveal className="mb-14 max-w-[640px]">
            <Eyebrow accent="amber">What we do</Eyebrow>
            <h2 className={`mt-4 ${SECTION_HEAD}`}>Creators and businesses, one foundation.</h2>
          </Reveal>

          <div className="grid gap-16 md:grid-cols-2 md:gap-12 lg:gap-24">
            <Reveal>
              <div>
                <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#a78bfa]">For creators</p>
                <h3 className="mb-4 font-display text-[26px] font-normal tracking-[-0.02em] text-[#f5f1ea]">
                  Learn, publish, earn
                </h3>
                <p className="mb-6 text-[15px] leading-[1.6] text-[#8a85a0]">
                  Marketplace, 100+ models, Academy, AI games, and Joules — turn prompts and apps into income.
                </p>
                <ul className="space-y-3 border-t border-white/[0.08] pt-6">
                  {[
                    { label: "Marketplace", href: "/marketplace" },
                    { label: "RentPrompts Academy", href: "/ai-academy" },
                    { label: "Generate & models", href: "/generate" },
                  ].map((l) => (
                    <li key={l.href}>
                      <a
                        href={l.href}
                        className="group inline-flex items-center gap-2 text-[15px] text-[#cdc8e0] transition-colors hover:text-[#f5f1ea]"
                      >
                        <span className="font-mono text-[#a78bfa]/60 group-hover:text-[#a78bfa]">→</span>
                        {l.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>

            <Reveal delay={0.06}>
              <div>
                <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#f59e0b]">For businesses</p>
                <h3 className="mb-4 font-display text-[26px] font-normal tracking-[-0.02em] text-[#f5f1ea]">
                  Deploy what you own
                </h3>
                <p className="mb-6 text-[15px] leading-[1.6] text-[#8a85a0]">
                  Six self-hostable products and six service tracks — hiring, learning, model ops, channel agents, custom
                  builds. Your cloud or ours.
                </p>
                <ul className="space-y-3 border-t border-white/[0.08] pt-6">
                  {[
                    { label: "Business home", href: "/business" },
                    { label: "Products", href: "/business/products" },
                    { label: "Services", href: "/business/services" },
                  ].map((l) => (
                    <li key={l.href}>
                      <a
                        href={l.href}
                        className="group inline-flex items-center gap-2 text-[15px] text-[#cdc8e0] transition-colors hover:text-[#f5f1ea]"
                      >
                        <span className="font-mono text-[#f59e0b]/60 group-hover:text-[#f59e0b]">→</span>
                        {l.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Values */}
      <section id="values" className="py-20 max-[720px]:py-14">
        <div className={WRAP}>
          <Reveal className="mb-12">
            <Eyebrow>What we believe</Eyebrow>
            <h2 className={`mt-4 ${SECTION_HEAD}`}>Four lines we do not cross.</h2>
          </Reveal>

          <ul className="divide-y divide-white/[0.08]">
            {VALUES.map((v, i) => (
              <Reveal key={v.t} delay={i * 0.04} as="li">
                <div className="grid gap-4 py-8 sm:grid-cols-[7rem_1fr] sm:gap-10 sm:py-9">
                  <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#a78bfa]/70">
                    {(i + 1).toString().padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="font-display text-[22px] font-normal tracking-[-0.01em] text-[#f5f1ea]">{v.t}</h3>
                    <p className="mt-2 max-w-[560px] text-[15px] leading-[1.6] text-[#8a85a0]">{v.d}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* Team */}
      <section id="team" className="py-20 max-[720px]:py-14">
        <div className={WRAP}>
          <Reveal className="mb-12 max-w-[600px]">
            <Eyebrow accent="amber">Team</Eyebrow>
            <h2 className={`mt-4 ${SECTION_HEAD}`}>The people behind the platform.</h2>
            <p className="mt-4 text-[15px] leading-[1.6] text-[#8a85a0]">
              The core leadership building a community-driven future for AI development and deployment.
            </p>
          </Reveal>

          <ul className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-3 lg:gap-x-8 max-w-[900px] mx-auto">
            {TEAM.map((member, i) => (
              <Reveal key={member.name} delay={i * 0.05} as="li" className="w-full flex justify-center">
                <article className="group w-full max-w-[260px]">
                  <div className="relative">
                    <PortraitBase
                      initials={member.initials}
                      src={member.src}
                      alt={member.name}
                      accent={member.accent}
                      onlyImage={"onlyImage" in member ? member.onlyImage : undefined}
                      className="mb-5 transition-transform duration-500 ease-out group-hover:scale-[1.02] group-hover:ring-[#a78bfa]/35"
                    />
                    {member.linkedin && (
                      <a
                        href={member.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="absolute right-3 top-3 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-[#120822]/80 text-[#8a85a0] opacity-0 ring-1 ring-white/10 backdrop-blur-sm transition-all duration-300 hover:bg-[#a78bfa] hover:text-[#0a0414] group-hover:opacity-100"
                        title="LinkedIn Profile"
                      >
                        <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path
                            fillRule="evenodd"
                            d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </a>
                    )}
                  </div>
                  <h3 className="font-display text-[20px] font-normal tracking-[-0.01em] text-[#f5f1ea] transition-colors duration-300 group-hover:text-[#a78bfa]">
                    {member.name}
                  </h3>
                  <p className="mt-1.5 text-[14px] leading-snug text-[#8a85a0]">{member.role}</p>
                </article>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* Proof — light */}
      <section id="proof" className="py-20 max-[720px]:py-14">
        <div className={WRAP}>
          <Reveal className="mb-10">
            <Eyebrow>Proof</Eyebrow>
            <h2 className={`mt-4 ${SECTION_HEAD}`}>Trusted in production.</h2>
          </Reveal>

          <Reveal>
            <div className="mb-14 border-y border-white/[0.08] py-6">
              <p className="mb-4 text-center font-mono text-[10px] uppercase tracking-[0.18em] text-[#8a85a0]">
                Teams already running on RentPrompts
              </p>
              <Marquee duration={32}>
                {PROOF_LOGOS.map((name) => (
                  <span
                    key={name}
                    className="whitespace-nowrap font-display text-[18px] text-[#cdc8e0] opacity-55 transition-opacity hover:opacity-100"
                  >
                    {name}
                  </span>
                ))}
              </Marquee>
            </div>
          </Reveal>

          <Reveal>
            <EditorialTestimonials />
          </Reveal>
        </div>
      </section>

      {/* CTA */}
      <section id="cta" className="py-24 max-[720px]:py-16">
        <div className={`${WRAP} max-w-[720px] text-center`}>
          <Reveal>
            <Eyebrow accent="amber">Work with us</Eyebrow>
            <h2 className={`mt-4 ${SECTION_HEAD}`}>
              Thirty minutes.{" "}
              <em className="not-italic italic text-[#f59e0b]">Clear next step.</em>
            </h2>
            <p className="mx-auto mt-5 max-w-[440px] text-[16px] leading-[1.55] text-[#8a85a0]">
              Marketplace launch or enterprise rollout — we map your stack and point at the right product or service.
            </p>
            <div className="mt-9 flex flex-wrap justify-center gap-3.5">
              <CtaButton variant="primary" interest="About us — walkthrough">
                Book a walkthrough <LongArrowRight />
              </CtaButton>
              <CtaButton variant="ghost" interest="About us — catalogue">
                Browse catalogue <LongArrowRight />
              </CtaButton>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
