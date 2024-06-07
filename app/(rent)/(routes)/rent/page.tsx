import RentProduct from "@/components/RentProducts"
import { Vortex } from "@/components/ui/vortex"
import DropdownCategory from "@/components/ui/dropdownCategory"
import FilterSearch from "@/components/ui/filterSearch";
import { rentCardData } from "@/constants";
import { RentCard } from "@/components/ui/rentcard";
import Link from "next/link";

const categories = [
  { id: 0, name: 'Image Generation', url: '#' },
  { id: 1, name: 'Video Generation', url: '#' },
  { id: 2, name: 'Music Generation', url: '#' },
  { id: 3, name: '3D Generation', url: '#' },
];

const RentPage = () => {
  return (
    <div>
      <div className="w-[calc(100%)] mx-auto rounded-md  h-[20rem] overflow-hidden">
        <Vortex
          backgroundColor="black"
          className="flex items-center flex-col justify-center px-2 md:px-10 w-full h-full"
        >
          <h2 className="text-white text-4xl md:text-6xl font-bold text-center">
            Rent your Generative Spaces
          </h2>
          <p className="text-white text-lg md:text-2xl max-w-xl mt-6 text-center">
            we will help you to rent your prompts
          </p>
          <div className="flex flex-row  items-center gap-4 mt-6">
            <button className="text-sm font-extrabold text-primary-muted  md:block bg-white border border-transparent text-indigo-600 rounded z-10 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 focus:ring-offset-white py-3 px-6 dark:focus:ring-offset-gray-800 transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-blue-gray-500/20 focus:scale-[1.02] focus:opacity-[0.85] focus:shadow-none active:scale-100 active:opacity-[0.85] active:shadow-none disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none">
              Explore
            </button>
            <button className="text-sm font-extrabold text-primary-muted  md:block bg-gradient-to-br from-indigo-600 to-indigo-700 border border-transparent text-white rounded z-10 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 focus:ring-offset-white py-3 px-6 dark:focus:ring-offset-gray-800 transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-blue-gray-500/20 focus:scale-[1.02] focus:opacity-[0.85] focus:shadow-none active:scale-100 active:opacity-[0.85] active:shadow-none disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none ">
              <Link href="/rent/rentplace">Rent Now</Link>
            </button>
          </div>
        </Vortex>
      </div>
      <div>
      <h1 className="text-2xl font-bold sm:text-3xl px-24 py-4">
        Top Featured
      </h1>
      <div className="px-24">
      <div className="overflow-x-auto no-scrollbar whitespace-nowrap border-t-2 border-indigo-600 py-6">
      {rentCardData.map((card, index) => (
        <RentCard
          key={index}
          mainImage={card.mainImage}
          additionalImages={card.additionalImages}
          username={card.username}
          prompt={card.prompt}
          category={card.category}
          rating={card.rating}
          description={card.description}
          label={card.label}
          price={card.price}
          className="inline-block w-72 mx-2"
        />
      ))}
    </div>
      </div>
      </div>
      <div>
      <h1 className="text-2xl font-bold sm:text-3xl px-24 py-4">
        Newest App
      </h1>
      <div className="px-24">
      <div className="overflow-x-auto no-scrollbar whitespace-nowrap border-t-2 border-indigo-600 py-6">
      {rentCardData.map((card, index) => (
        <RentCard
          key={index}
          mainImage={card.mainImage}
          additionalImages={card.additionalImages}
          username={card.username}
          prompt={card.prompt}
          category={card.category}
          rating={card.rating}
          description={card.description}
          label={card.label}
          price={card.price}
          className="inline-block w-72 mx-2"
        />
      ))}
    </div>
      </div>
      </div>
    </div>
  );
}

export default RentPage