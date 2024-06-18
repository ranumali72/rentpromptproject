"use Client";
import Link from "next/link";
import { Button } from "../ui/button";
import Image from "next/image";
import MaxWidthWrapper from "../MaxWidthWrapper";
import { GetInTouch } from "./getintouch";
import { Home, HomeIcon, MailOpenIcon, PhoneCallIcon } from "lucide-react";

const WriteToUs = () => {
  return (
    <>
      <MaxWidthWrapper className="px-8 md:px-10" >
        <div id="connect-us" className="text-white flex min-h-screen  flex-col items-center pt-16 sm:justify-center sm:pt-0">
          <div className="my-4 md:my-8 mb-12 text-center"></div>
          <div className="grid grid-cols-1 md:flex md:flex-row gap-6 w-full">
            {/* First Column: Form (8/12 width on medium screens and above) */}
            <div className="relative w-full md:w-8/12 mx-auto bg-card border dark:border-b-white/50 border-b-white/20 sm:border-t-white/20 shadow-[20px_0_20px_20px] shadow-slate-500/10 dark:shadow-white/20 rounded-lg border-white/20 border-l-white/20 border-r-white/20 sm:shadow-sm lg:rounded-xl lg:shadow-none">
              {/* <div className="relative -mb-px h-px w-full bg-gradient-to-r from-transparent via-sky-300 to-transparent"></div> */}
              <GetInTouch />
            </div>
            {/* Second Column: Image (4/12 width on medium screens and above) */}
            <div className="relative md:md:w-4/12 w-full mx-auto bg-card border dark:border-b-white/50 border-b-white/20 sm:border-t-white/20 shadow-[20px_0_20px_20px] shadow-slate-500/10 dark:shadow-white/20 rounded-lg border-white/20 border-l-white/20 border-r-white/20 sm:shadow-sm lg:rounded-xl lg:shadow-none">
              {/* <!-- Add your image here --> */}
              <div className="w-3/4 h-full m-auto py-4 md:py-8">
                <div className="mb-3">
                  <h1 className="text-3xl font-bold tracking-tight sm:text-3xl text-center mb-8">
                    Connect to us
                  </h1>
                  <div className="bg-[#FFFFFF0F] flex gap-3 m-auto rounded-lg py-5 px-5">
                    <PhoneCallIcon className="text-base" />
                    <div className="flex flex-col">
                      <h2>
                        <span className="inline-flex mb-0 font-semibold bg-clip-text text-transparent text-white mb-2">
                          Phone
                        </span>
                      </h2>
                      <a
                        href="tel:0000000000000"
                        className="text-sm text-slate-500"
                      >
                        0000000000000
                      </a>
                    </div>
                  </div>
                </div>
                <div className="mb-3">
                  <div className="bg-[#FFFFFF0F] flex gap-3 m-auto rounded-lg py-5 px-5">
                    <MailOpenIcon className="text-medium" />
                    <div className="flex flex-col">
                      <h2>
                        <span className="inline-flex mb-0 font-semibold bg-clip-text text-transparent text-white mb-2">
                          Mail
                        </span>
                      </h2>
                      <a
                        href="mailto:example@gmail.com"
                        className="text-sm text-slate-500"
                      >
                        example@gmail.com
                      </a>
                    </div>
                  </div>
                </div>
                <div className="mb-3">
                  <div className="bg-[#FFFFFF0F] flex gap-3 m-auto rounded-lg py-5 px-5">
                    <Home className="text-medium" />
                    <div className="flex flex-col">
                      <h2>
                        <span className="inline-flex mb-0 font-semibold bg-clip-text text-transparent text-white mb-2">
                          Address
                        </span>
                      </h2>
                      <p className="text-sm text-slate-500">
                        John Doe 123 Main Street Anytown, USA Postal Code: 12345
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </MaxWidthWrapper>
    </>
  );
};
export default WriteToUs;
