"use client";
import Image from "next/image";
import { Icons } from "../Icons";
import MaxWidthWrapper from "../MaxWidthWrapper";
import { Button } from "@/components/ui/button";
import {
  Facebook,
  Instagram,
  Linkedin,
  LinkedinIcon,
  Twitter,
} from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

// import logo from "../../public/img/aitoolimg/nft-stonks-up.png"

const JoinOurCommunity = () => {
  const router = useRouter();

  const ViewServices = () => {
    router.push("/services");
  };
  return (
    <>
      <MaxWidthWrapper className="px-8 md:px-10">
        <div className="relative mb-20  h-auto ">
          <div className="mx-auto pt-[50px] pb-8 px-0 sm:pb-5 md:grid lg:grid-cols-2 md:gap-x-8">
            <div className="relative md:self-center h-full z-10 flex flex-col justify-center items-center bg-gradient-to-br from-indigo-600 to-indigo-700 border border-transparent text-white rounded focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 focus:ring-offset-white py-3 px-6 dark:focus:ring-offset-gray-800 transition-all ">
              <div className="absolute inset-0 flex justify-center items-center rounded">
                <Image
                  height={400}
                  width={1100}
                  src="/img/community3.jpg"
                  alt=""
                  className="object-cover w-full h-full rounded"
                />
              </div>
              <div className="m-7 flex flex-col py-6 md:px-8 text-center gap-1.5 justify-center px-4 w-10/12 h-[80%] items-center rounded bg-[#FFFFFF1F] backdrop-blur-sm z-10">
                <h3 className="text-4xl font-medium">
                  {/* Do you have any questions?{" "} */}
                  Our Services
                </h3>
                <p className="text-base">Click View All to see more services</p>
                <Button
                  size="sm"
                  className="bg-gradient-to-r from-blue-600 to-violet-600 rounded text-white hover:text-white hover:-translate-y-1 scale-105 py-4 px-5 text-md mt-2 rounded transition-transform duration-300"
                  onClick={ViewServices}
                >
                  View All
                </Button>
              </div>
            </div>

            <div className="bg-gradient-to-br from-indigo-600 to-indigo-700 border border-transparent text-white rounded z-10 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-800 transition-all text-center mt-5 md:mt-0  border-slate-800 md:self-end h-full px-4 md:px-8 py-8">
              <div className="flex flex-col py-6 px-8 text-center gap-1.5 justify-center">
                <h2 className="font-bold text-center tracking-tight text-4xl">
                  Join our community
                </h2>
                <span className="text-base py-2">
                  Connect with us on discord
                  <span className="transition-transform duration-300">
                    <Link
                      href="javascript:;"
                      className="text-muted-foreground ms-2 font-semibold border-b border-transparent transition-border border-opacity-0 hover:border-opacity-100 hover:border-muted-foreground hover:-translate-y-1 scale-105"
                    >
                      Click Here
                    </Link>
                  </span>
                  {/* <Button
                    size="sm"
                    className="ms-2 bg-gradient-to-r from-blue-600 to-violet-600 rounded text-white hover:text-white hover:-translate-y-1 scale-105 py-4 px-5 text-md mt-2 rounded transition-transform duration-300"
                  >
                    Click
                  </Button> */}
                </span>
                <span className="text-base ">
                  Join our social networks and stay updated with all the latest
                  news!
                </span>
                {/* <ul className="list-disc mt-4">
                    <li>List some key features of your product.</li>
                    <li>Highlight any unique selling points.</li>
                  </ul> */}
                <ul className="mt-3 flex justify-center gap-4 md:gap-6">
                  <li>
                    <a
                      href="#"
                      rel="noreferrer"
                      target="_blank"
                      className="text-primary transition hover:text-gray-700/75"
                    >
                      <span className="sr-only">Facebook</span>

                      <Facebook />
                    </a>
                  </li>

                  <li>
                    <a
                      href="#"
                      rel="noreferrer"
                      target="_blank"
                      className="text-primary transition hover:text-gray-700/75"
                    >
                      <span className="sr-only">Instagram</span>

                      <Instagram />
                    </a>
                  </li>

                  <li>
                    <a
                      href="#"
                      rel="noreferrer"
                      target="_blank"
                      className="text-primary transition hover:text-gray-700/75"
                    >
                      <span className="sr-only">Twitter</span>

                      <Twitter />
                    </a>
                  </li>
                  <li>
                    <a
                      href="#"
                      rel="noreferrer"
                      target="_blank"
                      className="text-primary transition hover:text-gray-700/75"
                    >
                      <span className="sr-only">Twitter</span>
                      <LinkedinIcon />
                    </a>
                  </li>
                  <li>
                    <a
                      href="#"
                      rel="noreferrer"
                      target="_blank"
                      className="text-primary transition hover:text-gray-700/75"
                    >
                      <span className="sr-only">GitHub</span>
                      <svg
                        className="h-6 w-6"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path
                          fillRule="evenodd"
                          d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </a>
                  </li>

                  {/* <li>
            <a
            href="#"
            rel="noreferrer"
            target="_blank"
            className="text-primary transition hover:text-gray-700/75"
            >
            <span className="sr-only">Dribbble</span>
            <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path
                fillRule="evenodd"
                d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10c5.51 0 10-4.48 10-10S17.51 2 12 2zm6.605 4.61a8.502 8.502 0 011.93 5.314c-.281-.054-3.101-.629-5.943-.271-.065-.141-.12-.293-.184-.445a25.416 25.416 0 00-.564-1.236c3.145-1.28 4.577-3.124 4.761-3.362zM12 3.475c2.17 0 4.154.813 5.662 2.148-.152.216-1.443 1.941-4.48 3.08-1.399-2.57-2.95-4.675-3.189-5A8.687 8.687 0 0112 3.475zm-3.633.803a53.896 53.896 0 013.167 4.935c-3.992 1.063-7.517 1.04-7.896 1.04a8.581 8.581 0 014.729-5.975zM3.453 12.01v-.26c.37.01 4.512.065 8.775-1.215.25.477.477.965.694 1.453-.109.033-.228.065-.336.098-4.404 1.42-6.747 5.303-6.942 5.629a8.522 8.522 0 01-2.19-5.705zM12 20.547a8.482 8.482 0 01-5.239-1.8c.152-.315 1.888-3.656 6.703-5.337.022-.01.033-.01.054-.022a35.318 35.318 0 011.823 6.475 8.4 8.4 0 01-3.341.684zm4.761-1.465c-.086-.52-.542-3.015-1.659-6.084 2.679-.423 5.022.271 5.314.369a8.468 8.468 0 01-3.655 5.715z"
                clipRule="evenodd"
                />
            </svg>
            </a>
        </li> */}
                </ul>

                {/* <div className="text-base flex flex-col gap-1.5 justify-center mt-4">
                  Connect with us on discord
                  <Button
                    size="sm"
                    className="w-auto md:w-1/4 mx-auto mt-2 bg-gradient-to-r from-blue-600 to-violet-600 rounded text-white hover:text-white hover:-translate-y-1 scale-105 py-4 px-5 text-md rounded transition-transform duration-300"
                  >
                    Click
                  </Button>
                </div> */}
              </div>
            </div>
          </div>
        </div>
      </MaxWidthWrapper>
    </>
  );
};
export default JoinOurCommunity;
