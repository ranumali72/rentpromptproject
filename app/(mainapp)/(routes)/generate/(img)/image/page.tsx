"use client";

import Container from "@/components/ui/container";
import React, { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import GlobalCard from "@/app/card";
import { ArrowLeft, ImageIcon, Loader2 } from "lucide-react";
import { fetchModelsByType } from "@/services/models/modelServices";
import { useInfiniteScroll } from "@/app/hooks/useInfiniteScroll";
import { Skeleton } from "@/components/ui/skeleton";

const Imgen = () => {
  const router = useRouter();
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
      const data = await fetchModelsByType("image", page); // pass page + limit
      return {
        data: data.data, // API returns { data, pagination }
        pagination: data.pagination,
      };
    },
  });

  return (
    <>
      {/* <Loader /> */}
      <Container>
        <div className="px-4 py-8 relative mt-10 md:mt-12">
          <div className="flex flex-col items-start gap-2">
            <div className="self-start mb-2">
              <button
                onClick={() => router.push("/generate")}
                className="card-border-enhanced bg-card text-card-foreground !px-3 !py-2 rounded-lg shadow-md hover:bg-secondary transition-all duration-200 card-title !min-h-0"
                style={{ boxShadow: "0 2px 8px 0 rgba(0,0,0,0.10)" }}
                aria-label="Back"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            </div>
            <h2 className="text-3xl md:text-5xl font-bold text-[hsl(var(--foreground))]">
              Explore AI Models
            </h2>
            <p className="text-[hsl(var(--muted-foreground))] md:text-lg mt-2">
              Generate content using advanced AI models with ease.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 px-4 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-8">
          {loading || !model || model.length === 0 ? (
            Array.from({ length: 8 }).map((_, index) => (
              <div
                key={`video-model-skeleton-${index}`}
                className="w-full h-[350px] bg-card/30 animate-pulse rounded-xl border border-border/50"
              />
            ))
          ) : (
            model?.map((model: any) => (
                <GlobalCard
                  key={model.id}
                  id={model.id}
                  isModel={true}
                  isFeatured={model.isFeatured}
                  name={model.name}
                  description={model.description}
                  images={model?.modelImage}
                  modelType={model.type}
                  organization={model.organization}
                  href={`/generate/image/${model?.slug}`}
                  totalCost={model.cost}
                  productCard={true}
                />
              )))}
        </div>

        {hasMore && (
          <div
            ref={observerRef}
            className="h-10 flex justify-center items-center"
          >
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

export default Imgen;
