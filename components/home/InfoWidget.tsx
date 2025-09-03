"use client"

import { cn } from "@/lib/utils" // if you're using className utility
import Image from "next/image"
import { Heading, Subheading } from "../ui/typography"

const info = [
  { name: "OpenAI", logo: "" },
<<<<<<< HEAD
=======
  { name: "Replicate", logo: "" },
  { name: "FalAI", logo: "" },
  { name: "Groq", logo: "" },
  { name: "OpenRouter", logo: "" },
>>>>>>> d2d9e7a92fd9c2bc1af17553cf5753216d87aa8e
  { name: "AWS", logo: "" },
  { name: "FalAI", logo: "" },
  { name: "Groq", logo: "" },
  { name: "OpenRouter", logo: "" },
  { name: "Replicate", logo: "" },
  { name: "Runway",logo:""},
]

export const InfoWidget = () => {
  return (
    <section className="py-16 bg-background text-center mt-10 mb-20">
        <div
                          className="text-xl md:text-[16px] text-secondary-foreground capitalize tracking-[3px]"
                        >
                          GENERATIVE AI PROVIDERS WE PARTNER WITH:
                        </div>
                        {/* <Subheading variant="muted" className="max-w-2xl text-lg">
                          Join our community of creators and innovators. Start building,
                          sharing, and monetizing your AI assets, Apps and Workflows
                          today.
                        </Subheading> */}

      <div className="flex flex-wrap justify-center items-center gap-3 px-4 mt-12">
        {info.map((info, idx) => (
          <div
            key={idx}
            className="bg-card/80 border border-border/60 relative flex items-center justify-center px-4 py-3 rounded-2xl hover:border-border/100 transition-all duration-100"
          >
             <span className="text-base font-semibold text-muted-foreground whitespace-nowrap">{info.name}</span>
            {/* {info.logo ? (
              <Image
                src={info.logo}
                alt={info.name}
                width={100}
                height={30}
                className="object-contain max-h-6"
              />
            ) : (

            )} */}
          </div>
        ))}
      </div>
    </section>
  )
}
