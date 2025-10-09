"use client";
import { ArrowRight } from "lucide-react";
import { CardBody, CardContainer, CardItem } from "../3d-card";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, useRef } from "react";
import GlobalCard from "@/app/card";

// interface PlanCardProps {
//   id: string;
//   name: string;
//   organization: string;
//   description: string;
//   type?: string;
//   className?: string;
//   modelImage?: string;
//   onClick?: () => void;
// }

// function PlanCard({
//   id,
//   name,
//   organization,
//   modelImage,
//   description,
//   type,
//   className,
// }: PlanCardProps) {
  
//   return (
//    <Link prefetch={true}
//       href={type === "text" ? `/generate/${type}?id=${id}` : `/generate/${type}/${id}`} 
//       className="h-full"
//     >
//       <CardContainer className=" p-2 max-lg:min-w-80">
//         <CardBody className="relative border shadow-sm rounded-xl overflow-hidden dark:border-neutral-700 cursor-pointer flex flex-col h-auto w-full">
//           {/* Background Image */}
//           <div className="relative">
//             <Image
//               src={
//                 modelImage ||
//                 "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSU_deW0kRi7dabGk6lVHIdhzKsgnHgad5MOt6A8FZkiVtiZx9UTbSyh0gmCQ3plai6jVw&usqp=CAU"
//               } // Use m.image or a placeholder
//               alt={name}
//               width="100"
//               height="80"
//               objectFit="cover"
//               className="w-full h-60 sm:h-52 md:h-44 object-cover aspect-video"
//             />
//             <div className="absolute top-0 -left-2 w-auto px-2 z-20 text-sm font-bold text-indigo-700 rounded-xl flex justify-center items-center">
//               <div className="relative bg-gradient-to-r from-amber-500 to-pink-500 text-white text-xs font-extrabold px-2 py-1 rounded-tl-lg rounded-br-lg shadow-lg overflow-hidden animate-pulse-glow">
//                 FEATURED
//                 <span className="absolute inset-0 bg-gradient-to-r from-transparent to-white opacity-80 w-full h-full transform translate-x-full animate-slide-glow" />
//               </div>
//             </div>
//             <CardItem
//               as="p"
//               translateZ="40"
//               className="text-gray-300 absolute bottom-2 right-2 text-sm flex items-center bg-indigo-600 px-2 py-1 rounded-lg"
//             >
//               <span className="font-bold uppercase">{type}</span>
//             </CardItem>
//           </div>

//           {/* Card Content (Below Image) */}
//           <div className="relative z-10 flex flex-col p-4 bg-gradient-to-br from-indigo-950 via-indigo-900 to-indigo-950 h-40">
//             <CardItem
//               translateZ="40"
//               className="text-lg font-bold text-white line-clamp-1 break-words whitespace-normal capitalize"
//             >
//              {organization}/{name}
//             </CardItem>

//             <CardItem
//               as="p"
//               translateZ="40"
//               className="text-gray-300 text-sm mt-2 line-clamp-3 break-words whitespace-normal first-letter:upercase"
//             >
//               {description ||
//                 "Effortlessly generate stunning images using our AI model."}
//             </CardItem>

//             <CardItem
//               as="p"
//               translateZ="40"
//               className="text-gray-300 absolute bottom-3 text-sm flex items-center bg-white/20 px-2 py-1 rounded-lg"
//             >
//               <span className="font-bold first-letter:uppercase">{organization}</span>
//             </CardItem>

//             <div className="mt-auto absolute bottom-0 right-0 p-2 flex justify-end">
//               <CardItem
//                 translateZ={40}
//                 className="flex items-center justify-center px-4 py-2 rounded-lg bg-indigo-100 text-indigo-700 hover:text-white text-xs font-bold hover:bg-indigo-600"
//               >
//                 <ArrowRight className="w-4 h-4" />
//               </CardItem>
//             </div>
//           </div>
//         </CardBody>
//       </CardContainer>
//      </Link>
//   );
// }

function HeroBoxes() {
  const [model, setModel] = useState<any>([]);
  const scrollRefFeatured = useRef<HTMLDivElement>(null);
  const scrollRefNew = useRef<HTMLDivElement>(null);
  const [pausedFeatured, setPausedFeatured] = useState(false);
  const [pausedNew, setPausedNew] = useState(false);

  useEffect(() => {
    const fetchModels = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/models/getAllModel?limit=0`, { credentials: 'include'});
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
      {model.length > 0 && (
        <div className="mb-2 flex flex-col max-w-lg">
          <h2 className="text-2xl md:text-4xl font-semibold text-secondary-foreground">
            Featured Models
          </h2>
          <p className="text-muted-foreground max-sm:text-sm">
            Explore top-tier AI models handpicked for exceptional performance
            and versatility across various creative and professional tasks.
          </p>
        </div>
      )}

      <div className="border-t-2 border-indigo-600 mt-4 relative">
        <div
          ref={scrollRefFeatured}
          className="flex gap-6 overflow-x-hidden py-6"
          style={{ scrollBehavior: "auto" }}
        >
          {loopedFeatured.map((m, idx) => (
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
                    : `/generate/${m.type}/${m.id}`
                }
              />
            </div>
          ))}
        </div>
      </div>

      {/* --- New Models --- */}
      {newModels.length > 0 && (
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
              {loopedNew.map((m, idx) => (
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
                        : `/generate/${m.type}/${m.id}`
                    }
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default HeroBoxes;