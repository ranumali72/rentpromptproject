/**
 * AppFacts — a visible, server-rendered "About this app" section.
 *
 * The interactive app UI is a client-only island, so crawlers (and answer
 * engines, which quote visible text) otherwise see only the name and the
 * creator's description. This states the checkable facts of the record: what it
 * outputs, which model runs it, what the user must provide, what it costs.
 * Built by lib/seo/appFacts.ts from real fields only.
 */
import Link from "next/link";
import type { AppFacts as AppFactsData } from "@/lib/seo/appFacts";

export default function AppFacts({
  name,
  data,
}: {
  name: string;
  data: AppFactsData | null;
}) {
  if (!data) return null;
  const { intro, facts, inputs } = data;

  return (
    <section
      aria-labelledby="about-this-app"
      className="mx-auto w-full max-w-5xl px-4 pb-12 pt-4 sm:px-6"
    >
      <h2 id="about-this-app" className="text-xl font-semibold text-foreground">
        About {name}
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">{intro}</p>

      {facts.length > 0 && (
        <dl className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                {fact.label}
              </dt>
              <dd className="text-sm text-foreground">
                {fact.href ? (
                  <Link href={fact.href} className="underline underline-offset-2">
                    {fact.value}
                  </Link>
                ) : (
                  fact.value
                )}
              </dd>
            </div>
          ))}
        </dl>
      )}

      {inputs.length > 0 && (
        <div className="mt-5">
          <h3 className="text-sm font-semibold text-foreground">What you provide</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
            {inputs.map((input) => (
              <li key={input.name}>
                <span className="text-foreground">{input.name}</span>
                {input.description ? `: ${input.description}` : ""}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
