"use client";
import { useEffect, useState, useRef } from "react";
import GlobalCard from "@/app/card";
import Link from "next/link";
import { Button } from '@/components/ui/button'

function HeroBoxes() {
  const [model, setModel] = useState<any>([]);
  const scrollRefFeatured = useRef<HTMLDivElement>(null);
  const scrollRefNew = useRef<HTMLDivElement>(null);
  const [pausedFeatured, setPausedFeatured] = useState(false);
  const [pausedNew, setPausedNew] = useState(false);

  useEffect(() => {
    const fetchModels = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/models/getAllModel?limit=0`,
          { credentials: "include" }
        );
        const getdata = await res.json();
        setModel(getdata.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchModels();
  }, []);

  // ✅ Reusable auto-scroll hook
  const useAutoScroll = (
    scrollRef: React.RefObject<HTMLDivElement>,
    paused: boolean,
    deps: any[]
  ) => {
    useEffect(() => {
      const scrollContainer = scrollRef.current;
      if (!scrollContainer) return;

      let scrollAmount = 0;
      const speed = 1;
      let frameId: number;

      const scrollStep = () => {
        if (!scrollContainer) return;
        if (!paused) {
          scrollAmount += speed;
          if (scrollAmount >= scrollContainer.scrollWidth / 2) {
            scrollAmount = 0;
          }
          scrollContainer.scrollLeft = scrollAmount;
        }
        frameId = requestAnimationFrame(scrollStep);
      };

      frameId = requestAnimationFrame(scrollStep);

      return () => cancelAnimationFrame(frameId);
      // Explicitly list dependencies instead of spreading
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [scrollRef, paused, ...deps]);
  };

  // ✅ Auto-scroll for Featured
  useAutoScroll(scrollRefFeatured, pausedFeatured, [model, pausedFeatured]);

  // ✅ Auto-scroll for New
  useAutoScroll(scrollRefNew, pausedNew, [model, pausedNew]);

  // Featured Models
  const featuredModels = model.filter((m) => m.isFeatured).slice(0, 8);
  const loopedFeatured = [...featuredModels, ...featuredModels];

  // New Models (latest by created_at)
  const newModels = [...model]
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )
    .slice(0, 8);
  const loopedNew = [...newModels, ...newModels];

  return (
    <div className="px-4 py-6 md:py-10 mx-auto relative">
      {/* --- Featured Models --- */}
      <div className="mb-2 flex items-end justify-between gap-4 flex-wrap">
        <div className="flex flex-col max-w-lg">
          <h2 className="text-2xl md:text-4xl font-semibold text-secondary-foreground">
            Featured Models
          </h2>
          <p className="text-muted-foreground max-sm:text-sm">
            Explore top-tier AI models handpicked for exceptional performance
            and versatility across various creative and professional tasks.
          </p>
        </div>

        {/* View All Models — pill button (purple border style) */}

        <Link
          href="/generate/all-models">
          <Button
              variant="outline"
              size="lg"
              className="inline-flex items-center text-center justify-center gap-2 font-semibold transition-all duration-200 ease-in-out transform hover:-translate-y-1">
                   View All
              <span className="absolute inset-x-0 w-1/2 mx-auto -bottom-px bg-gradient-to-r from-transparent via-indigo-500 to-transparent h-px" />
               <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>

            </Button>

          
          {/* // className=" inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium md:font-bold transition-all border flex-none bg-secondary-foreground/10 border-secondary-foreground text-secondary-foreground shadow-[0_0_10px_rgba(167,139,250,0.2)]" */}
           
        
          {/* View All Models */}
          {/* <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg> */}
        </Link>
      </div>

      <div className="border-t-2 border-indigo-600 mt-4 relative">
        <div
          ref={scrollRefFeatured}
          className="flex gap-6 overflow-x-hidden py-6"
          style={{ scrollBehavior: "auto" }}
        >
          {!loopedFeatured || loopedFeatured.length === 0 ? (
            Array.from({ length: 8 }).map((_, index) => (
              <div
                key={`featured-model-skeleton-${index}`}
                className="w-full h-[350px] bg-card/30 animate-pulse rounded-xl border border-border/50 min-w-[280px] sm:min-w-[300px] lg:min-w-[320px]"
              />
            ))
          ) : (loopedFeatured.map((m, idx) => (
            <div
              key={`featured-${m.id}-${idx}`}
              className="min-w-[280px] sm:min-w-[300px] lg:min-w-[320px]"
              onMouseEnter={() => setPausedFeatured(true)}
              onMouseLeave={() => setPausedFeatured(false)}
              onMouseDown={() => setPausedFeatured(true)}
              onMouseUp={() => setPausedFeatured(false)}
            >
              <GlobalCard
                id={m.id}
                isModel={true}
                showCostInfo={false}
                isFeatured={m.isFeatured}
                name={m.name}
                description={m.description}
                images={m.modelImage}
                modelType={m.type}
                modelName={m.organization}
                href={`/generate/${m.type}/${m?.slug}`}
                footerClass="pb-0"
                productCard={true}
              />
            </div>
          )))}
        </div>
      </div>

      {/* --- New Models --- */}
        <div className="mt-12">
          <div className="mb-2 flex flex-col max-w-lg">
            <h2 className="text-2xl md:text-4xl font-semibold text-secondary-foreground">
              New Models
            </h2>
            <p className="text-muted-foreground max-sm:text-sm">
              Discover the latest AI models recently added to our collection,
              showcasing fresh innovation and cutting-edge capabilities.
            </p>
          </div>

          <div className="border-t-2 border-indigo-600 mt-4 relative">
            <div
              ref={scrollRefNew}
              className="flex gap-6 overflow-x-hidden py-6"
              style={{ scrollBehavior: "auto" }}
            >
              {!loopedNew || loopedNew.length === 0 ? (
            Array.from({ length: 8 }).map((_, index) => (
              <div
                key={`new-model-skeleton-${index}`}
                className="w-full h-[350px] bg-card/30 animate-pulse rounded-xl border border-border/50 min-w-[280px] sm:min-w-[300px] lg:min-w-[320px]"
              />
            ))
          ) : (loopedNew.map((m, idx) => (
                <div
                  key={`new-${m.id}-${idx}`}
                  className="min-w-[280px] sm:min-w-[300px] lg:min-w-[320px]"
                  onMouseEnter={() => setPausedNew(true)}
                  onMouseLeave={() => setPausedNew(false)}
                  onMouseDown={() => setPausedNew(true)}
                  onMouseUp={() => setPausedNew(false)}
                >
                  <GlobalCard
                    id={m.id}
                    isModel={true}
                    showCostInfo={false}
                    isFeatured={m.isFeatured}
                    name={m.name}
                    description={m.description}
                    images={m.modelImage}
                    modelType={m.type}
                    modelName={m.organization}
                    href={`/generate/${m.type}/${m?.slug}`}
                    footerClass="pb-1"
                    productCard={true}
                  />
                </div>
              )))}
            </div>
          </div>
        </div>
    
    </div>
  );
}

export default HeroBoxes;
