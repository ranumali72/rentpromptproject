
// page.tsx
import Image from "next/image";
import { BadgeCheck, Star, Info, History } from "lucide-react";
import { getPayloadClient } from "@/server/get-payload";
import { notFound } from "next/navigation";
import { Input } from "@/components/ui/input";

import { extractVariablesInBrackets } from "@/app/utils/extractVariables";
import { Label } from "@/components/ui/label";
import RentForm from "../../../../components/rent/RentForm";
import image from "next/image";
import { any } from "zod";
import RentProduct from "@/components/RentProducts";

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

  const [rapp]: any = rapps;

  if (!rapp) return notFound();

  const validUrls = rapp.images
  .map(({ image } :any) => (typeof image === "string" ? image : image.url))

    .filter(Boolean) as string[];

  const type = rapp.modelType;

  const modelName =
    typeof rapp.model !== "string" ? rapp.model?.name : "Unknown ID";

  const positiveVariables = extractVariablesInBrackets(
    rapp.textSettings?.positivePrompt
  ).map((variable, i) => (
    <div key={i} className="mb-4">
      <Label className="block text-md font-medium ml-1">{variable}:</Label>
      <Input
        type="text"
        name={variable}
        className="w-full p-2 bg-indigo-600 rounded-lg"
        placeholder="Enter keyword"
      />
    </div>
  ));

  const negativeVariables = extractVariablesInBrackets(
    rapp.textSettings?.negativePrompt
  ).map((variable, i) => (
    <div key={i} className="mb-4">
      <Label className="block text-md font-medium ml-1">{variable}:</Label>
      <Input
        type="text"
        name={variable}
        className="w-full p-2 bg-indigo-600 rounded-lg"
        placeholder="Enter keyword"
      />
    </div>
  ));

  const instructVariables = extractVariablesInBrackets(
    rapp.textSettings?.promptInstructions
  ).map((variable, i) => (
    <div key={i} className="mb-4">
      <Label className="block text-md font-medium ml-1">{variable}:</Label>
      <Input
        type="text"
        name={variable}
        className="w-full p-2 bg-indigo-600 rounded-lg"
        placeholder="Enter keyword"
      />
    </div>
  ));

  return (
    <div className="flex flex-col md:flex-row justify-center gap-10 text-white p-6">
      <div className="w-full md:w-1/2 bg-indigo-800 h-fit border-2 border-indigo-600 text-white px-6 py-4 max-w-xl mx-auto md:mx-0 rounded-lg shadow-lg">
        <div className="flex flex-col mb-4">
          <Image
            width="500"
            height="500"
            src={validUrls[0]}
            alt="App Icon"
            className="h-60 object-cover rounded mr-3 mb-3"
          />
          <div>
            <h1 className="text-3xl font-bold">{rapp.name}</h1>
            <p className="text-zinc-400 mb-4">{rapp.description}</p>
            {/* <div className="flex flex-row items-center">
               <BadgeCheck
                      aria-hidden="true"
                      className="w-5 mr-1 flex-shrink-0 text-white"
                    /> 
              <p className="text-white">{rapp.modelType}</p>
            </div> */}
          </div>
        </div>
        <div className="flex flex-row gap-2">
          <h1 className="bg-white w-fit text-indigo-600 px-2 py-1 rounded">
            {rapp.modelType}
          </h1>
          <h1 className="bg-white w-fit text-indigo-600 px-2 py-1 rounded">
            {modelName}
          </h1>
        </div>
        <div className="flex items-center mt-4 mb-4">
          <Image
            width="500"
            height="500"
            src="/img/prompt6.png"
            alt="User Avatar"
            className="w-10 h-10 rounded-full mr-2"
          />
          <span className="bg-white text-indigo-600 px-2 py-1 rounded">
            @{rapp?.user?.user_name}
          </span>
          <div className="flex flex-row items-center">
            <p className="ml-4 flex items-center">5.0</p>
            <Star className="w-4 ml-1 fill-white" />
          </div>
          <span className="ml-4 text-zinc-400">1 rating</span>
        </div>
        <p className="text-zinc-400 mb-4">1 hour ago</p>
        <p className="mb-4">Click an example to load it into the app</p>
        <div className="flex overflow-x-scroll whitespace-nowrap space-x-4 mb-4">
          {validUrls.map((url, i) => (
            <div key={i}>
              <Image
                width="500"
                height="500"
                src={url}
                alt="Example 1"
                className="object-cover min-w-36 h-28"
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
        <div className="bg-indigo-800 border-2 border-indigo-600 text-white px-6 py-4 rounded-lg shadow-lg w-full md:w-96 lg:w-[500px] md:max-w-md lg:max-w-none mx-auto">
          <div className="flex justify-between items-center mb-2">
            <h2 className="text-lg font-bold">Try this Prompt</h2>
            <div className="flex space-x-2">
              <History className="text-white" />
              <Info className="text-white" />
            </div>
          </div>
          <RentForm rapp={rapp} />
          <div className="flex justify-center items-center">
          </div>
        </div>
      </div>
    </div>
  );
};

export default Page;
