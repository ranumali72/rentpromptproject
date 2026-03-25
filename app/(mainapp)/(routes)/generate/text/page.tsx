"use client";

import Container from "@/components/ui/container";
import React, { useEffect } from "react";
import { usePathname } from "next/navigation";
import GlobalCard from "@/app/card";
import { Loader2 } from "lucide-react";
import { fetchModelsByType } from "@/services/models/modelServices";
import { useInfiniteScroll } from "@/app/hooks/useInfiniteScroll";
import { BackButton } from "@/components/ui/helper/backbutton";

const TextModelsPage = () => {
  const pathname = usePathname();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const {
    items: model,
    loading,
    hasMore,
    observerRef,
  } = useInfiniteScroll({
    fetchFn: async (page: number) => {
      const data = await fetchModelsByType("text", page);
      return {
        data: data.data,
        pagination: data.pagination,
      };
    },
  });

  return (
    <>
      <Container>
        <div className="px-4 py-8 relative mt-10 md:mt-12">
          <div className="flex flex-col items-start gap-2">
            <div>
              <BackButton className="mb-0 sm:mb-2" fallbackUrl="/generate" />
            </div>
            <h2 className="text-3xl md:text-5xl font-bold text-[hsl(var(--foreground))]">
              Text AI Models
            </h2>
            <p className="text-[hsl(var(--muted-foreground))] md:text-lg mt-2">
              Generate articles, stories, code, and more with powerful AI language models.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 px-0 md:px-4 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-8">
          {loading || !model || model.length === 0
            ? Array.from({ length: 8 }).map((_, index) => (
                <div
                  key={`text-model-skeleton-${index}`}
                  className="w-full h-[350px] bg-card/30 animate-pulse rounded-xl border border-border/50"
                />
              ))
            : model?.map((m: any) => (
                <GlobalCard
                  key={m.id}
                  id={m.id}
                  isModel={true}
                  isFeatured={m.isFeatured}
                  name={m.name}
                  description={m.description}
                  images={m?.modelImage}
                  modelType={m.type}
                  organization={m.organization}
                  href={`/generate/text/${m?.slug}`}
                  totalCost={m.cost}
                  productCard={true}
                />
              ))}
        </div>

        {hasMore && (
          <div ref={observerRef} className="h-10 flex justify-center items-center">
            {loading && (
              <div className="col-span-full w-full text-center py-4">
                <Loader2 className="h-8 w-8 animate-spin font-normal mx-auto" />
              </div>
            )}
          </div>
        )}

        {!hasMore && model && model.length > 0 && (
          <div className="w-full">
            <div className="flex justify-center items-center py-4">
              <p className="text-[hsl(var(--muted-foreground))]">
                No more models to fetch.
              </p>
            </div>
          </div>
        )}
      </Container>
    </>
  );
};

export default TextModelsPage;
