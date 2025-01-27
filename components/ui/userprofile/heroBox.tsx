
import { ArrowRight } from "lucide-react"
import { CardBody, CardContainer, CardItem } from "../3d-card"
import Image from 'next/image';
import Link from 'next/link';

interface PlanCardProps {
  name: string
  companyName: string
  description: string
  type?: string
  className?: string
  modelImage?: string
  onClick?: () => void
}

function PlanCard({
  name,
  companyName,
  modelImage,
  description,
  type,
  className,
}: PlanCardProps) {
  return (
    <Link href={`/generate/video/${name}`} className="h-full">
             <CardContainer className=" p-2 max-lg:min-w-80">
               <CardBody className="relative border shadow-sm rounded-xl overflow-hidden dark:border-neutral-700 cursor-pointer flex flex-col h-auto w-full">
                 {/* Background Image */}
                 <div className="relative">
                   <Image
                     src={modelImage || "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSU_deW0kRi7dabGk6lVHIdhzKsgnHgad5MOt6A8FZkiVtiZx9UTbSyh0gmCQ3plai6jVw&usqp=CAU"} // Use m.image or a placeholder
                     alt={name}
                     width="100"
                     height="80"
                     objectFit="cover"
                     className="w-full h-60 sm:h-52 md:h-44 object-cover aspect-video"
                   />
                   <CardItem
                     as="p"
                     translateZ="40"
                     className="text-gray-300 absolute bottom-2 right-2 text-sm flex items-center bg-white/20 px-2 py-1 rounded-lg"
                   >
                     <span className="font-bold">{type}</span>
                   </CardItem>
                   {/* Overlay */}
                   {/* <div className="absolute inset-0 bg-gradient-to-b from-gray-900/80 to-transparent" /> */}
                 </div>
           
                 {/* Card Content (Below Image) */}
                 <div className="relative z-10 flex flex-col p-4 bg-gradient-to-br from-indigo-950 via-indigo-900 to-indigo-950 h-40">
                   {/* Card Title */}
                   <CardItem translateZ="40" className="text-lg font-bold text-white line-clamp-1">
                     {name}
                   </CardItem>
           
                   {/* Card Description */}
                   <CardItem
                     as="p"
                     translateZ="40"
                     className="text-gray-300 text-sm mt-2 line-clamp-3 break-words whitespace-normal"
                   >
                     {description || "Effortlessly generate stunning images using our AI model."}
                   </CardItem>

                   
                   <CardItem
                     as="p"
                     translateZ="40"
                     className="text-gray-300 absolute bottom-3 text-sm flex items-center bg-white/20 px-2 py-1 rounded-lg"
                   >
                     <span className="font-bold">{companyName}</span>
                   </CardItem>

                   {/* Arrow Button */}
                 <div className="mt-auto absolute bottom-0 right-0 p-2 flex justify-end">
                   <CardItem
                     translateZ={40}
                     className="flex items-center justify-center px-4 py-2 rounded-lg bg-indigo-100 text-indigo-700 hover:text-white text-xs font-bold hover:bg-indigo-600"
                   >
                     <ArrowRight className="w-4 h-4" />
                   </CardItem>
                 </div>
                 </div>
           
                 
               </CardBody>
             </CardContainer>
           </Link>
  )
}

function HeroBoxes() {

  return (
    <div className="px-4 py-8 mx-auto">

      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-4xl font-semibold bg-gradient-to-r from-amber-500 to-pink-500 bg-clip-text text-transparent">Featured Models</h2>
      </div>

      <div className="">
        <div className="flex overflow-x-auto no-scrollbar whitespace-nowrap flex-nowrap gap-4 lg:grid lg:grid-cols-4">
          <PlanCard
            type="Text"
            name="Model A"
            companyName="ABC Investments"
            description="Track Premium helps you start saver investments insights covering."
            className="bg-dash hover:bg-dash-foreground w-full"
          />
          <PlanCard
            type="Video"
            name="Model B"
            companyName="XYZ Holdings"
            description="Create a vision. To get started, imagine your dream life."
            className="bg-dash hover:bg-dash-foreground"
          />
          <PlanCard
            type="Music"
            name="Model C"
            companyName="FinFocus"
            description="Be focused Life planning, however, can serve as a roadmap or guide."
            className="bg-dash hover:bg-dash-foreground"
          />
          <PlanCard
            type="Image"
            name="Model D"
            companyName="Secure Returns Co."
            description="Get multiple benefits, and lumpsum option & Guaranteed Returns"
            className="bg-dash hover:bg-dash-foreground"
          />
        </div>
      </div>

    </div>
  )
}

export default HeroBoxes
