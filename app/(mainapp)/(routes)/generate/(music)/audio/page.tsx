"use client";

import * as z from "zod";
//import { useState, useEffect } from 'react';
import { ArrowLeft, ArrowRight, Loader2, Music } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import React, { useCallback, useEffect } from "react";

import { formSchema } from "./constants";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { SpacesHeading } from "@/components/SpacesHeading";
import Container from "@/components/ui/container";
import Loader from "@/components/Loader";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import { fetchModelsByType } from "@/services/models/modelServices";
import { useInfiniteScroll } from "@/app/hooks/useInfiniteScroll";
import GlobalCard from "@/app/card";

const MusicGen = () => {
  // const [model, setModel] = useState<any>([]);
  // const [page, setPage] = useState(1);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  // const fetchModels = useCallback(
  //   async (pageNumber: number) => {
  //     try {
  //       setLoading(true);
  //       const data = await fetchModelsByType("audio", pageNumber, 8); // 8 items per page
  //       setModel((prev) => [...prev, ...data.data]);

  //       // stop fetching if last page
  //       if (pageNumber >= data.pagination.totalPages) {
  //         setHasMore(false);
  //       }
  //     } catch (err) {
  //       console.error(err);
  //     } finally {
  //       setLoading(false);
  //     }
  //   },
  //   []
  // );
  // useEffect(() => {
  //   fetchModels(1);
  // }, [fetchModels]);
  // useEffect(() => {
  //   const fetchModels = async () => {
  //     try {

  //       const data = await fetchModelsByType("audio");
  //       console.log("data>>>",data)
  //       setModel(data?.data);
  //     } catch (err) {
  //       console.error(err);
  //     }
  //   };
  //   fetchModels();
  // }, []);
  const {
    items: model,
    loading,
    hasMore,
    observerRef,
  } = useInfiniteScroll({
    fetchFn: async (page: number) => {
      const data = await fetchModelsByType("audio", page); // pass page + limit
      return {
        data: data.data, // API returns { data, pagination }
        pagination: data.pagination,
      };
    },
  });

  return (
    <>
      <Loader />
      <Container>
        <div className="px-4 py-8 relative mt-10 md:mt-12">
          <div className="flex flex-col items-start gap-2">
            <div className="self-start mb-2">
              <button
                onClick={() => router.push("/generate")}
                className="card-border-enhanced bg-card text-card-foreground px-3 py-2 rounded-lg shadow-md hover:bg-secondary transition-all duration-200 card-title"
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

        <div className="grid grid-cols-1 sm:grid-cols-2 px-0 sm:px-4 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-8">
          {model?.map((model: any) => (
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
              href={`/generate/audio/${model?.slug}`}
              price={model.cost}
              productCard={true}
            />
          ))}
        </div>
        {hasMore && (
          <div
            ref={observerRef}
            className="h-10 flex justify-center items-center"
          >
            {loading && <Loader2 className="mr-2 h-4 w-4 spin-animation" />}
          </div>
        )}
      </Container>
    </>
  );
};

export default MusicGen;
