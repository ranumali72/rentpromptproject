"use client"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent } from "@/components/ui/card"

interface CurriculumLevel {
  id: number
  level: string
  duration: string
  title: string
  topics: string[]
  tools: string
}

interface InteractiveCurriculumProps {
  curriculum: CurriculumLevel[]
}

export default function InteractiveCurriculum({ curriculum }: InteractiveCurriculumProps) {
  const [activeLevel, setActiveLevel] = useState(0)
  const [isSticky, setIsSticky] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const leftNavRef = useRef<HTMLDivElement>(null)
  const rightContentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current || !leftNavRef.current) return

      const containerRect = containerRef.current.getBoundingClientRect()
      const containerTop = containerRect.top
      const containerBottom = containerRect.bottom

      const shouldBeSticky = containerTop <= 100 && containerBottom > 50
      setIsSticky(shouldBeSticky)
    }

    const observerOptions = {
      root: null, // Use viewport as root instead of component
      rootMargin: "-20% 0px -50% 0px", // Better margins for embedded component
      threshold: 0.1, // Changed to 0.2 for 20% visibility requirement
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const levelIndex = Number.parseInt(entry.target.getAttribute("data-level") || "0")
          setActiveLevel(levelIndex)
        }
      })
    }, observerOptions)

    // Observe all level cards
    const levelCards = rightContentRef.current?.querySelectorAll("[data-level]")
    levelCards?.forEach((card) => observer.observe(card))

    window.addEventListener("scroll", handleScroll)
    handleScroll() // Initial check

    return () => {
      window.removeEventListener("scroll", handleScroll)
      observer.disconnect()
    }
  }, [])

  const scrollToLevel = (index: number) => {
    const targetCard = rightContentRef.current?.querySelector(`[data-level="${index}"]`)
    if (targetCard) {
      targetCard.scrollIntoView({
        behavior: "smooth",
        block: "start",
        inline: "nearest",
      })
    }
  }

  // console.log(containerRef.current?.getBoundingClientRect())

  return (
    <div ref={containerRef} className="max-w-7xl  mx-auto py-8">
      <div className="flex flex-row gap-28 min-h-[600px]">
        {/* Left Navigation */}
        <div className="w-1/3">
          <div
            ref={leftNavRef}
            className={`transition-all duration-300 ${isSticky ? "sticky top-28 z-10" : "relative"}`}
          >
            <div className="bg-card p-6">
              <h3 className="text-xl font-semibold mb-6 text-card-foreground">Course Levels</h3>
              <nav className="space-y-3">
                {curriculum.map((level, index) => (
                  <button
                    key={level.id}
                    onClick={() => scrollToLevel(index)}
                    className={`w-full text-left py-3 pb-4 uppercase text-base transition-all duration-200 border-b-2 border-border ${
                      activeLevel === index
                        ? "text-primary-foreground font-semibold tracking-[0.2px]"
                        : "text-muted-foreground/80 hover:text-foreground/80"
                    }`}
                  >
                    <div>{level.level}</div>
                    {/* <div className="text-base opacity-80 mt-1">{level.duration}</div> */}
                  </button>
                ))}
              </nav>
            </div>
          </div>
        </div>

        {/* Right Content */}
        <div className="w-2/3">
          <div ref={rightContentRef} className="space-y-8 ">
            {curriculum.map((level, index) => (
              <Card
                key={level.id}
                data-level={index}
                className="scroll-mt-28 max-w-screen-md border border-border shadow-sm hover:shadow-md transition-shadow duration-200"
              >
                <CardContent className="p-8">
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-2xl font-bold text-card-foreground">{level.level}</h3>
                      <span className="text-sm text-muted-foreground bg-accent px-3 py-1 rounded-full">
                        {level.duration}
                      </span>
                    </div>
                    <h4 className="text-xl text-muted-foreground mb-4">{level.title}</h4>
                  </div>

                  <div className="mb-6">
                    <h5 className="text-lg font-semibold mb-3 text-card-foreground">What you&apos;ll learn:</h5>
                    <ul className="space-y-2">
                      {level.topics.map((topic, topicIndex) => (
                        <li key={topicIndex} className="flex items-start gap-3">
                          <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0" />
                          <span className="text-muted-foreground">{topic}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-border">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-card-foreground">Tools & Technologies:</span>
                      <span className="text-sm text-muted-foreground">{level.tools}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
