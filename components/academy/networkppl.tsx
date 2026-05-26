"use client";

import React from "react";
import Image from "next/image";

const people = [
  {
    name: "Pilar Lazzati",
    cohort: "AIGF Cohort 1",
    title: "CMO, Dalai Group",
    country: "USA",
    experience: "35+ years of experience",
    languages: "Spanish, English",
    consulting: true,
    linkedin: "#",
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/pilar-lazzati.png`,
  },
  {
    name: "Kit Webster",
    cohort: "AIGF Cohort 1",
    title: "Founder, Effective AI Solutions",
    country: "USA",
    experience: "35+ years of experience",
    languages: "English",
    consulting: true,
    linkedin: "#",
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/kit-webster.png`,
  },
  {
    name: "Luis Lanca",
    cohort: "AIGF Cohort 1",
    title: "Solopreneur-Researcher, Lisbon",
    country: "Portugal",
    experience: "35+ years of experience",
    languages: "Protugese, English",
    consulting: true,
    linkedin: "#",
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/luis-lanca.png`,
  },
];

const NetworkSection = () => (
  <section className="w-full bg-transparent py-16 pb-12">
    <div className="max-w-[1400px] mx-auto px-6">
      <h2 className="heading-2 text-left mb-10 text-secondary-foreground">Curated AI-First Talent Network</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-10 justify-center">
        {people.map((person) => (
          <div
            key={person.name}
            className="card-border-enhanced bg-card text-card-foreground rounded-2xl flex flex-col w-full min-h-[480px] relative overflow-hidden p-0 shadow-lg"
          >
            {/* Top: Image and Name */}
            <div className="flex items-center gap-5 px-6 pt-6 pb-2 w-full">
              <Image
                src={person.img}
                alt={person.name}
                width={70}
                height={70}
                className="w-[70px] h-[70px] rounded-xl object-cover bg-muted"
              />
              <div className="flex flex-col gap-1 w-full">
                <div className="card-title text-lg leading-tight">{person.name}</div>
                <span className="bg-primary text-primary-foreground font-bold rounded-full px-5 py-2 text-base inline-block my-1 w-fit">{person.cohort}</span>
                <div className="card-subtitle text-base">{person.title}</div>
              </div>
            </div>
            <div className="border-t mt-4" />
            {/* Middle: Details */}
            <div className="px-6 pt-5 pb-2 flex-1 flex flex-col gap-2">
              <div className="card-subtitle flex items-center gap-2 text-base">
                <span role="img" aria-label="location">📍</span> {person.country}
              </div>
              <div className="card-subtitle flex items-center gap-2 text-base">
                <span role="img" aria-label="experience">💼</span> {person.experience}
              </div>
              <div className="card-subtitle flex items-center gap-2 text-base">
                <span role="img" aria-label="languages">🌐</span> {person.languages}
              </div>
              {person.consulting && (
                <div className="card-subtitle flex items-center gap-2 text-base">
                  <span role="img" aria-label="consulting">📋</span> Open for consulting
                </div>
              )}
            </div>
            {/* Connect Button */}
            <div className="px-6 pb-5">
              <a
                href={person.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="card-title flex items-center gap-2 bg-card text-card-foreground border border-border rounded-lg px-5 py-2 font-semibold text-lg no-underline mt-2 transition-colors duration-200 hover:bg-primary hover:text-primary-foreground hover:border-primary"
              >
                <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/linkedin-icon.png`} alt="LinkedIn" width={22} height={22} className="w-[22px] h-[22px] rounded bg-white" />
                Connect
              </a>
            </div>
            <div className="border-t" />
            {/* Bottom: 1v1 Text */}
            <div className="card-subtitle text-center text-base font-medium py-4">
              Connect 1v1 with {person.name.split(" ")[0]}
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default NetworkSection;
