"use client";
import { ArrowRight } from "lucide-react";
import { CardBody, CardContainer, CardItem } from "../3d-card";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, useRef } from "react";
import GlobalCard from "@/app/card";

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
      const speed = 3;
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
        <div className="mb-2 flex flex-col max-w-lg">
          <h2 className="text-2xl md:text-4xl font-semibold text-secondary-foreground">
            Featured Models
          </h2>
          <p className="text-muted-foreground max-sm:text-sm">
            Explore top-tier AI models handpicked for exceptional performance
            and versatility across various creative and professional tasks.
          </p>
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
                className="w-full h-[350px] bg-card/30 animate-pulse rounded-xl border border-border/50"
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
                href={
                  m.type === "text"
                    ? `/generate/${m.type}?id=${m.id}`
                    : `/generate/${m.type}/${m?.slug}`
                }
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

          <div className="border-t-2 border-pink-600 mt-4 relative">
            <div
              ref={scrollRefNew}
              className="flex gap-6 overflow-x-hidden py-6"
              style={{ scrollBehavior: "auto" }}
            >
              {!loopedNew || loopedNew.length === 0 ? (
            Array.from({ length: 8 }).map((_, index) => (
              <div
                key={`new-model-skeleton-${index}`}
                className="w-full h-[350px] bg-card/30 animate-pulse rounded-xl border border-border/50"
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
                    href={
                      m.type === "text"
                        ? `/generate/${m.type}?id=${m.id}`
                        : `/generate/${m.type}/${m?.slug}`
                    }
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
