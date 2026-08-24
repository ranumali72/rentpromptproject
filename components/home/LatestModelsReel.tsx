"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import GlobalCard from "@/app/card";
import HorizontalScrollContainer from "@/components/ui/HorizontalScrollContainer";
import { PageHeader } from "@/components/ui/typography";
import { Badge } from "@/components/ui/badge";

interface ModelItem {
  id: string;
  name: string;
  description?: string;
  type: string;
  organization?: string;
  modelImage?: string | null;
  slug?: string;
  isFeatured?: boolean;
  createdAt?: string;
}

const FALLBACK_LIMIT = 10;

const LatestModelsReel = () => {
  const [models, setModels] = useState<ModelItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchModels = async () => {
      try {
        setIsLoading(true);
        const res = await axios.get(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/models/getAllModel?limit=0`
        );
        setModels(res.data?.data || []);
      } catch (err) {
        console.error("Error fetching models:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchModels();
  }, []);

  const latestModels = [...models]
    .sort(
      (a, b) =>
        new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime()
    )
    .slice(0, FALLBACK_LIMIT);

  const map: (ModelItem | null)[] =
    latestModels.length > 0
      ? latestModels
      : isLoading
      ? new Array<null>(FALLBACK_LIMIT).fill(null)
      : [];

  if (!isLoading && map.length === 0) {
    return null;
  }

  return (
    <section className="py-8 sm:py-16 md:py-20">
      <div className="max-w-7xl mx-auto max-md:px-12 sm:px-6 mb-6 sm:mb-8">
        <PageHeader
          title="Latest AI Models"
          subtitle="Freshly added models, ready to power your next AI app."
          titleLevel={2}
          titleVariant="default"
          className="space-y-1 max-md:pl-3"
          action={
            <Link href="/generate">
              <>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-transparent px-2.5 py-1 text-[13px] font-medium text-white/75 shadow-none transition-colors hover:text-white sm:hidden">
                  View all <ChevronRight className="h-4 w-4" />
                </span>
                <Badge
                  className="hidden items-center gap-1 px-4 py-1.5 text-sm font-medium shadow-sm sm:flex"
                  variant="default"
                >
                  View all <ChevronRight className="h-4 w-4" />
                </Badge>
              </>
            </Link>
          }
        />
      </div>

      <div className="mt-4">
        <div className="relative bg-background">
          <HorizontalScrollContainer
            cardWidth={320}
            gap={16}
            showGradients
            autoScroll
            autoScrollSpeed={0.8}
            pauseOnHover
            infiniteScroll
            className="relative"
          >
            {map.map((model, i) => {
              if (!model) {
                return (
                  <div
                    key={`model-placeholder-${i}`}
                    className="flex-none w-[calc(100vw-2rem)] min-w-[calc(100vw-2rem)] sm:w-[300px] sm:min-w-[300px] h-[350px] bg-card/30 animate-pulse rounded-xl border border-border/50 horizontal-scroll-item"
                  />
                );
              }

              return (
                <div
                  key={`model-${model.id}-${i}`}
                  className="flex-none w-[calc(0.7*(100vw))] min-w-[calc(0.7*(100vw-2rem))] sm:w-[300px] sm:min-w-[300px] horizontal-scroll-item"
                >
                  <GlobalCard
                    id={model.id}
                    isModel
                    showCostInfo={false}
                    isFeatured={model.isFeatured}
                    name={model.name}
                    description={model.description}
                    images={model.modelImage}
                    modelType={model.type}
                    modelName={model.organization}
                    href={`/generate/${model.type}/${model.slug}`}
                    footerClass="pb-0"
                    productCard
                    className="h-full"
                  />
                </div>
              );
            })}
          </HorizontalScrollContainer>
        </div>
      </div>
    </section>
  );
};

export default LatestModelsReel;
