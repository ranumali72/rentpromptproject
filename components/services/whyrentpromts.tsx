import { CheckCircle, CheckIcon, MoveRight } from "lucide-react";
import Image from "next/image";
import React from "react";
import MaxWidthWrapper from "../MaxWidthWrapper";
import { Icons } from "../Icons";
import { Description } from "@radix-ui/react-dialog";

export default function WhyrentPromts() {
  const sections = [
    {
      title: "Collaborative community of prompt engineers?",
      description: "Rentprompts boasts a thriving community of generative AI engineers, facilitating the sharing of knowledge and resources. This collaborative environment accelerates innovation and problem-solving capabilities.",
    },
    {
      title: "Rapid MVP development?",
      description:"The platform can deliver a proof of concept in a week and a minimum viable product in a month. This includes building complex conversational chatbots and recommendation systems rapidly..",
    },
    {
      title: "Affordable and Relevant generative AI solutions?",
      description: "Rentprompts offers cost-effective AI applications that are both user-friendly and easy to integrate into your workflow. This makes advanced generative AI technology accessible to a wider audience, including individuals and businesses alike.",
    },
  ];

  return (
    <>
      <MaxWidthWrapper className="md:px-10 rounded md:rounded-lg">
        <div className="mt-100 md:mt-4 mb-12 text-center">
          <h1 className="text-3xl mb-4 font-bold tracking-tight sm:text-3xl">
            Why Rentprompts?
          </h1>
          <p className=" ">
            At Rentprompts, we believe that the transformative power of
            generative AI should be accessible to everyone. Our platform is
            designed to offer affordable, user-friendly, and accurate AI
            solutions that cater to both novices and experts alike. Whether you
            re an individual creator or a large enterprise, Rentprompts empowers
            you to harness advanced AI technology with ease.
          </p>

          <div className="bg-gradient-to-br from-indigo-600 to-indigo-700 mt-6 border border-transparent text-white rounded z-10 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 focus:ring-offset-white py-3 px-6 dark:focus:ring-offset-gray-800 transition-all relative h-auto ">
            <div className="absolute inset-0">
              <Image
                height={400}
                width={1100}
                src="/img/aitoolimg/mounten.svg"
                alt=""
                className="object-cover w-full h-full"
              />
            </div>
            <div className="mx-auto max-w-2xl pb-8 px-4 sm:px-6 sm:pb-5 md:grid md:max-w-7xl md:grid-cols-1 md:gap-x-8 md:px-8">
              {/* Product images */}
              <div className="md:self-center z-10 h-full">
                {/* <div className="aspect-square rounded-lg">
                  <Icons.logo className="h-[200px] fill-transparent w-60 stroke-4 dark:stroke-white stroke-white" />
                </div> */}
                <div className="max-w-xl mx-auto ">
                  <div className="grid divide-y divide-neutral-200 max-w-xl mx-auto mt-2">
                    {sections.map((section, index) => (
                      <div key={index} className="py-5">
                        <details className="group">
                          <summary className="flex justify-between items-center font-medium cursor-pointer list-none">
                            <span>{section.title}</span>
                            <span className="transition group-open:rotate-180">
                              <svg
                                fill="none"
                                height="24"
                                shape-rendering="geometricPrecision"
                                stroke="currentColor"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                stroke-width="1.5"
                                viewBox="0 0 24 24"
                                width="24"
                              >
                                <path d="M6 9l6 6 6-6"></path>
                              </svg>
                            </span>
                          </summary>
                          <p className="text-white text-start mt-3 group-open:animate-fadeIn">
                            {section.description}
                          </p>
                        </details>
                      </div>
                    ))}
                  </div>
                </div>

                {/* <script>
	// ...
	// extend: {
    //   keyframes: {
    //     fadeIn: {
    //       "0%": { opacity: 0 },
    //       "100%": { opacity: 100 },
    //     },
    //   },
    //   animation: {
    //     fadeIn: "fadeIn 0.2s ease-in-out forwards",
    //   },
    // },
    // ...
</script> */}
              </div>

              {/* Product Details */}
              {/* <div className="md:max-w-lg md:self-end h-full">
                <div>
                  <div className="mt-2 md:mt-4">
                    <h1 className="text-3xl font-bold tracking-tight sm:text-3xl">
                      Who We are
                    </h1>
                  </div>

                  <section className="mt-2 md:mt-4">
                    At Rentprompts, we are a community-driven platform powered
                    by a team of innovative generative AI engineers who are
                    dedicated to simplifying the production and monetization of
                    generative AI applications. By offering a user-friendly
                    marketplace and central hub of prompts, we empower users to
                    explore the transformative potential of generative AI
                    effortlessly.
                  </section>
                </div>
              </div> */}
            </div>
          </div>
        </div>
      </MaxWidthWrapper>
      {/* <MaxWidthWrapper>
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
                    {/* <p className="text-indigo-300 text-sm">description</p> 
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </MaxWidthWrapper> */}
    </>
  );
}
