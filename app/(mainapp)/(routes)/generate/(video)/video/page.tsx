"use client";

import { ArrowLeft, Loader2 } from "lucide-react";
import React, { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Container from "@/components/ui/container";
import Loader from "@/components/Loader";
import GlobalCard from "@/app/card";
import { useInfiniteScroll } from "@/app/hooks/useInfiniteScroll";
import { fetchModelsByType } from "@/services/models/modelServices";

const Video = () => {
  // const [model, setModel] = useState<any>([]);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  // useEffect(() => {
  //   const fetchModels = async () => {
  //     try {
  //       // const res = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/models/getAllModel?type=video`);
  //       const data = await fetchModelsByType("video");
  //       console.log("data>>>", data);
  //       setModel(data.data);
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
      const data = await fetchModelsByType("video", page); // pass page + limit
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

        <div className="grid grid-cols-1 sm:grid-cols-2 px-4 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-8 ">
          {model?.map((model: any) => (
             <GlobalCard
                key={model.id}
                id={model.id}
                isModel={true}
                isFeatured={model.isFeatured}
                name={model.name}
                description={model.description}
                images={model.modelImage}
                modelType={model.type}
                organization={model.organization}
                href={`/generate/video/${model?.slug}`}
                totalCost={model.cost}
              />
              ))}

          
            {/* <Link prefetch href={`/generate/video/${model.id}`} key={model.id} className="h-full">
              <CardContainer className="p-2 w-full">
                <CardBody className="relative border rounded-xl overflow-hidden border-[hsl(var(--border))] bg-[hsl(var(--card))] shadow-md flex flex-col h-auto w-full cursor-pointer transition">
                  <div className="relative">
                    <Image
                      src={
                        model?.modelImage[0]?.image?.url ||
                        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSU_deW0kRi7dabGk6lVHIdhzKsgnHgad5MOt6A8FZkiVtiZx9UTbSyh0gmCQ3plai6jVw&usqp=CAU"
                      }
                      alt={model.name}
                      width={100}
                      height={80}
                      objectFit="cover"
                      className="w-full h-60 sm:h-52 md:h-44 object-cover aspect-video"
                    />

                    {model?.isFeatured && (
                      <div className="absolute top-0 -left-0 z-20">
                      <div className="relative bg-gradient-to-r from-[hsl(var(--primary))] to-[hsl(var(--accent))] text-white text-xs font-extrabold px-2 py-1 rounded-tl-lg rounded-br-lg shadow-lg overflow-hidden animate-pulse-glow">
                        FEATURED
                        <span className="absolute inset-0 bg-gradient-to-r from-transparent to-white opacity-80 w-full h-full transform translate-x-full animate-slide-glow" />
                      </div>
                    </div>


                    )}
                  </div>

                  <div className="relative z-10 flex flex-col p-4 bg-gradient-to-br from-[hsl(var(--card))] via-[hsl(var(--muted))] to-[hsl(var(--card))] h-40">

                    <CardItem
                                          translateZ="40"
                                          className="text-lg font-bold text-foreground line-clamp-1 capitalize"
                                        >
                      {model.organization}/{model.name}
                    </CardItem>

                    <CardItem
                      as="p"
                      translateZ="40"
                      className="text-[hsl(var(--muted-foreground))] text-sm mt-2 line-clamp-3 first-letter:uppercase"
                    >
                      {model.description ||
                        "Effortlessly generate stunning images using our AI model."}
                    </CardItem>

                    <CardItem
                                          as="p"
                                          translateZ="40"
                                          className="text-[hsl(var(--muted-foreground))] absolute bottom-2 text-sm flex items-center bg-white/10 px-2 py-1 rounded-lg"
                                        >
                      <span className="font-bold">Cost: </span>
                      {model.cost === 0 ? (
                        <span className="ml-1">Free</span>
                      ) : (
                        <span className="ml-1 flex items-center">
                          {model.cost}
                          <Image
                            src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                            alt="Coin"
                            width={16}
                            height={16}
                            className="ml-1 w-4 h-4"
                          />
                        </span>
                      )}
                    </CardItem>

                    <div className="absolute bottom-0 right-0 p-2 flex justify-end">
<CardItem
                        translateZ={40}
                        className="flex items-center justify-center px-4 py-2 rounded-lg bg-[hsl(var(--primary)/0.1)] text-[hsl(var(--primary))] hover:text-white text-xs font-bold hover:bg-[hsl(var(--primary))]"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </CardItem>
</div>

                  </div>
                </CardBody>
              </CardContainer>
            </Link>
  ))} */}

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

export default Video;
