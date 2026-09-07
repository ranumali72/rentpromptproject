"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import GlobalCard from "@/app/card";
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

const FALLBACK_LIMIT = 12;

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
      <div className="max-w-[80rem] mx-auto max-md:px-4 sm:px-6 mb-6 sm:mb-8">
        <PageHeader
          title="Latest AI Models"
          subtitle="Freshly added models, ready to power your next AI app."
          titleLevel={2}
          titleVariant="default"
          className="space-y-1 max-md:pl-3"
          action={
            <Link href="/generate" className="sm:hidden">
              <Badge
                className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium shadow-sm"
                variant="default"
              >
                View All <ChevronRight className="h-3.5 w-3.5" />
              </Badge>
            </Link>
          }
        />
      </div>

      {/* Card grid with faded bottom row + overlapping "View all" button */}
      <div className="max-w-[80rem] mx-auto max-md:px-4 sm:px-6">
        <div className="relative">
          <div className="flex overflow-x-auto snap-x snap-mandatory scrollbar-hide -mx-4 px-4 pb-1 gap-4 sm:mx-0 sm:px-0 sm:pb-0 sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:gap-3.5">
            {map.slice(0, 12).map((model, i) => {
              if (!model) {
                return (
                  <div
                    key={`model-placeholder-${i}`}
                    className="shrink-0 w-[78%] max-w-[320px] snap-start sm:w-auto sm:max-w-none sm:shrink"
                  >
                    <div className="h-[350px] w-full bg-card/30 animate-pulse rounded-xl border border-border/50" />
                  </div>
                );
              }

              return (
                <div
                  key={`model-${model.id}-${i}`}
                  className="shrink-0 w-[78%] max-w-[320px] snap-start sm:w-auto sm:max-w-none sm:shrink"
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
                    imageFillMode="blur"
                    disableHoverLift
                  />
                </div>
              );
            })}
          </div>

          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 sm:h-52 bg-gradient-to-t from-background via-background/85 to-transparent hidden sm:block" />
          <div className="absolute inset-x-0 bottom-4 sm:bottom-6 hidden sm:flex justify-center">
            <Link href="/generate">
              <Badge
                className="inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-sm font-medium shadow-sm"
                variant="default"
              >
                View All Models <ChevronRight className="h-4 w-4" />
              </Badge>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LatestModelsReel;
