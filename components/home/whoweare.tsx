"use client";

import Image from "next/image";
import MaxWidthWrapper from "../MaxWidthWrapper";
import { Button } from "../ui/button";
import Link from "next/link";
import PortalSvg from "./portalSvg";
import { Heading, Subheading } from "../ui/typography";
import { InfoWidget } from "./InfoWidget";


const WhoWeAre = () => {
  return (
    <>
      <MaxWidthWrapper className="px-0 md:px-4 rounded md:rounded-lg">
        <InfoWidget/>
        <div className="relative mt-16 sm:mt-20 md:mt-24 lg:mt-28">
          <div
            className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80"
            aria-hidden="true"
          >
            <div
              className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-[#ff80b5] to-[#9089fc] opacity-30 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]"
              style={{
                clipPath:
                  "polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)",
              }}
            />
          </div>
          <section className="relative px-6 sm:px-8 md:px-4 pt-16 pb-1 md:pt-20 md:pb-6 lg:pt-40 lg:pb-2">
            <div className="mx-auto max-w-6xl">
              <div className="grid gap-12 md:grid-cols-2 md:gap-16">
                <div className="flex flex-col justify-center">
                  <Heading level={2} variant="gradient" className="mb-6">
                    The Ultimate AI
                    <span className="bg-gradient-to-r from-amber-500 to-pink-500 bg-clip-text text-transparent">
                      {" "}
                      Marketplace & Studio
                    </span>
                  </Heading>
                  <Subheading
                    variant="muted"
                    className="mb-8 text-lg md:text-xl"
                  >
                    Discover, create, and monetize AI assets. From prompts to
                    full applications, rentprompts is your one-stop platform for
                    generative AI innovation.
                  </Subheading>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Link prefetch={true} href="/marketplace">
                      <Button
                        variant="default"
                        size="lg"
                        className="w-full sm:w-auto text-sm sm:text-base px-4 sm:px-6 py-2 sm:py-3"
                      >
                        Explore Marketplace
                      </Button>
                    </Link>
                    <Link href="https://rentprompts.ai/">
                      <Button
                        variant="outline"
                        size="lg"
                        className="w-full sm:w-auto text-sm sm:text-base px-4 sm:px-6 py-2 sm:py-3 bg-muted text-muted-foreground border-2 border-border"
                      >
                        Launch AI Studio
                      </Button>
                    </Link>
                  </div>
                </div>
                <div className="relative flex flex-col items-center justify-center aspect-square md:aspect-auto">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="relative h-64 w-64 md:h-96 md:w-96">
                      <div className="absolute inset-0 animate-pulse rounded-full bg-primary/20 blur-3xl" />
                      <div className="absolute inset-0 animate-pulse rounded-full bg-accent/20 blur-3xl animation-delay-1000" />
                    </div>
                  </div>
                  <PortalSvg className="w-3/4 h-3/4" />
                </div>
              </div>
            </div>
          </section>
          <div
            className="absolute inset-x-0 top-[calc(100%-13rem)] -z-10 transform-gpu overflow-hidden blur-3xl sm:top-[calc(100%-30rem)]"
            aria-hidden="true"
          >
            <div
              className="relative left-[calc(50%+3rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 bg-gradient-to-tr from-[#ff80b5] to-[#9089fc] opacity-30 sm:left-[calc(50%+36rem)] sm:w-[72.1875rem]"
              style={{
                clipPath:
                  "polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)",
              }}
            />
          </div>
        </div>
      </MaxWidthWrapper>
    </>
  );
};

export default WhoWeAre;