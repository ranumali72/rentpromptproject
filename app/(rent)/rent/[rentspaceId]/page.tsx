// page.tsx
import Image from "next/image";
import ImageSlider from "@/components/ImageSlider";
import { BadgeCheck, Star, Info, History } from "lucide-react";
import { getPayloadClient } from "@/server/get-payload";
import { notFound } from "next/navigation";
import Link from "next/link";
import PromptInput from "@/components/rent/PromptInput";

interface PageProps {
  params: {
    rentspaceId: string;
  };
}

const BREADCRUMBS = [
  { id: 1, name: "Home", href: "/" },
  { id: 2, name: "Rent", href: "/rent" },
];

const Page = async ({ params }: PageProps) => {
  const { rentspaceId } = params;

  const payload = await getPayloadClient();

  const { docs: rapps } = await payload.find({
    collection: "rapps",
    limit: 1,
    depth: 3,
    where: {
      id: {
        equals: rentspaceId,
      },
    },
  });

  const [rapp] = rapps;

  if (!rapp) return notFound();

  const validUrls = rapp?.images
    .map(({ image }) => (typeof image === "string" ? image : image.url))
    .filter(Boolean) as string[];

  const type = rapp.modelType;

  const modelName = typeof rapp.model !== "string" ? rapp.model?.name : "Unknown ID";

  return (
    <div className="flex flex-col md:flex-row justify-center gap-10 text-white p-6">
      <div className="w-auto md:w-1/2">
        <div className="flex flex-col mb-4">
          <Image
            width="500"
            height="500"
            src={validUrls[0]}
            alt="App Icon"
            className="w-96 h-60 object-cover rounded mr-3 mb-4"
          />
          <div>
            <h1 className="text-3xl font-bold">{rapp.name}</h1>
            <div className="flex flex-row items-center">
              <p className="text-white">{rapp.modelType}</p>
            </div>
          </div>
        </div>
        <div className="flex items-center mb-4">
          <Image
            width="500"
            height="500"
            src="/img/prompt6.png"
            alt="User Avatar"
            className="w-10 h-10 rounded-full mr-2"
          />
          <span className="bg-white text-indigo-600 px-2 py-1 rounded">@ango0410</span>
          <span className="ml-4 flex items-center">
            <svg
              aria-hidden="true"
              className="w-4 h-4 text-zinc-400 mr-1"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>{" "}
            15
          </span>
          <div className="flex flex-row items-center">
            <p className="ml-4 flex items-center">5.0</p>
            <Star className="w-4 ml-1 fill-white" />
          </div>
          <span className="ml-4 text-zinc-400">1 rating</span>
        </div>
        <p className="text-gray-200 mb-4">{rapp.description}</p>
        <p className="text-gray-200 mb-4">1 hour ago</p>
        <p className="mb-4">Click an example to load it into the app</p>
        <div className="flex overflow-x-scroll space-x-4 mb-4">
          {validUrls.map((url, i) => (
            <div key={i}>
              <Image
                width="500"
                height="500"
                src={url}
                alt="Example 1"
                className="w-36 h-36 rounded-lg"
              />
            </div>
          ))}
        </div>
        <div className="bg-indigo-600 p-4 rounded-lg">
          <h2 className="text-xl mb-2">Related prompt</h2>
          <div className="flex items-center">
            <Image
              width="500"
              height="500"
              src="/img/prompt6.png"
              alt="Related Prompt Image"
              className="w-32 h-20 object-cover rounded mr-3"
            />
            <div>
              <h3 className="text-lg">Artists Fashion Collages</h3>
              <p className="text-zinc-400">{modelName}</p>
              <p className="text-zinc-400">{rapp.price}</p>
            </div>
          </div>
        </div>
      </div>

      <div>
        <PromptInput rapp={rapp} />
      </div>
    </div>
  );
};

export default Page;
