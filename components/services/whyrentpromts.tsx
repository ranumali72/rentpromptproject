import { CheckCircle, CheckIcon, MoveRight } from "lucide-react";
import Image from "next/image";
import React from "react";
import MaxWidthWrapper from "../MaxWidthWrapper";

export default function WhyrentPromts() {
  const sections = [
    {
      title: "Democratizing Generative AI",
    },
    {
      title: "Comprehensive Marketplace",
    },
    {
      title: "Simplified Development with AI Lab",
    },
    {
      title: "Seamless Integration",
    },
    {
      title: "Community and Support",
    },
    {
      title: "Tailored Consulting Services",
    },
    {
      title: "Unique Opportunities for Monetization",
    },
    {
      title: "Rapid Prototyping and Deployment",
    },
    {
      title: "Security and Ethical AI",
    },
  ];

  return (
    <>
      <MaxWidthWrapper>
        <div className="container">
          <div className="mt-100 md:mt-4 mb-12 text-center">
            <h1 className="text-3xl mb-4 font-bold tracking-tight sm:text-3xl">
              Why Rentprompts?
            </h1>
            <p className=" ">
              At Rentprompts, we believe that the transformative power of
              generative AI should be accessible to everyone. Our platform is
              designed to offer affordable, user-friendly, and accurate AI
              solutions that cater to both novices and experts alike. Whether
              you re an individual creator or a large enterprise, Rentprompts
              empowers you to harness advanced AI technology with ease.
            </p>
          </div>
          <div className="flex">
            <div className="w-1/2 flex items-center justify-center px-5 ">
              <Image
                width={400}
                height={300}
                src="/img/bg-services3.jpg"
                alt="Example"
                className="h-full w-full"
              />
            </div>
            <div className="w-1/2 px-5 items-center ">
              {sections.map((section, index) => (
                <div
                  key={index}
                  className="flex gap-3 my-2"
                >
                  <div className="flex items-center justify-center rounded-full p-1">
                    <CheckCircle className="text-sm text-white" />
                  </div>
                  <div >
                    <div className="text-white text-md">
                      {section.title}
                    </div>
                    {/* <p className="text-indigo-300 text-sm">description</p> */}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </MaxWidthWrapper>
    </>
  );
}
