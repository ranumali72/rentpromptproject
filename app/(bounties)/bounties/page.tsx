import React from "react";
import Image from "next/image";
import { cookies } from "next/headers";
import { getServerSideUser } from "../../../lib/payload-utils";
import Container from "@/components/ui/container";
import CreateBountyForm from "./components/CreateBountyForm";
import BountyFiltersCards from "./components/BountyFiltersCards";

const Page = async () => {
  const nextCookies = cookies();
  const { user } = await getServerSideUser(nextCookies);
  const myBounties = user?.bounties || [];

  return (
    <Container>
      <CreateBountyForm user={user} />

      {/* ---------------------Search Bar and Filters ----------------*/}

      <BountyFiltersCards user={user} myBounties={myBounties} />

      <div className="relative w-11/12 md:w-9/12 mx-auto md:self-center h-full z-10 flex flex-col justify-center items-center bg-gradient-to-br from-indigo-600 to-indigo-700 border border-transparent text-white rounded focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 focus:ring-offset-white py-3 dark:focus:ring-offset-gray-800 transition-all ">
        <div className="absolute inset-0 flex justify-center items-center rounded">
          <Image
            height={400}
            width={1100}
            src="https://pub-8e6c4510cd754e5f87d370aeac8e4579.r2.dev/Image.png"
            alt=""
            className="object-cover w-full h-full rounded opacity-80 blur-md"
          />
        </div>
        <div className="mx-3 my-7 md:m-7 flex flex-col py-6 md:px-8 text-center gap-1.5 justify-center px-4 w-10/12 h-[80%] items-center rounded bg-[#FFFFFF1F] backdrop-blur-sm z-10">
          <p className="text-white md:text-lg lg:max-w-[70%] mt-6 text-center ">
            Welcome to our Generative AI Bounty Program, where clients with
            challenging AI problems meet skilled engineers ready to provide
            innovative solutions. Submit your AI problem statements and tap into
            our talented community for groundbreaking results. For engineers,
            this is your chance to tackle real-world AI issues, showcase your
            expertise, and earn rewards. Join us to transform challenges into
            opportunities and drive the future of generative AI.
          </p>
        </div>
      </div>
    </Container>
  );
};

export default Page;
