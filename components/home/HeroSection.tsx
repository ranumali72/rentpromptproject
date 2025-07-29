
'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Button } from '../ui/button';
import dynamic from 'next/dynamic';
import React from 'react';
import { useRouter } from 'next/navigation';
import PortalSvg from './portalSvg';
//const PortalSvg = dynamic(() => import('./portalSvg'), { ssr: false });
const router = useRouter();

const HeroSection = React.memo(() => {
  return (
    <div className="relative pt-6">
      <div
        className="absolute inset-x-0 -top-40 -z-10 overflow-hidden sm:-top-80"
        style={{ contain: 'paint' }}
        aria-hidden="true"
      >
        <div
          className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-[url('/gradient-bg.webp')] opacity-30 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]"
          style={{
            clipPath:
              'polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)',
          }}
        />
      </div>
      <section role="region" aria-label="Who We Are Introduction" className="relative md:px-4 py-16">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-12 md:grid-cols-2 md:gap-16">
            <div className="flex flex-col justify-center">
              <h2 className="mb-6 text-4xl font-bold tracking-tight md:text-6xl">
                The Ultimate AI
                <span className="bg-gradient-to-r from-amber-500 to-pink-500 bg-clip-text text-transparent">
                  {' '}
                  Marketplace & Studio
                </span>
              </h2>
              <p className="mb-8 text-lg text-gray-300 md:text-xl">
                Discover, create, and monetize AI assets. From prompts to full applications, RentPrompts is your one-stop platform for generative AI innovation.
              </p>
              <div className="flex flex-row gap-4">
                <Link 
                onMouseEnter={() => router.prefetch(`/marketplace`)}
                 href="/marketplace">
                  <Button variant="white" aria-label="Explore the AI Marketplace">
                    Explore Marketplace
                  </Button>
                </Link>
                <Link href="https://rentprompts.ai/">
                  <Button variant="gradient" aria-label="Launch AI Studio">
                    Launch AI Studio
                  </Button>
                </Link>
              </div>
            </div>
            <div className="relative flex flex-col items-center justify-center aspect-square md:aspect-auto">
              <PortalSvg className="w-3/4 h-3/4" />
            </div>
          </div>
        </div>
      </section>
      <div
        className="absolute inset-x-0 top-[calc(100%-13rem)] -z-10 overflow-hidden sm:top-[calc(100%-30rem)]"
        style={{ contain: 'paint' }}
        aria-hidden="true"
      >
        <div
          className="relative left-[calc(50%+3rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 bg-[url('/gradient-bg.webp')] opacity-30 sm:left-[calc(50%+36rem)] sm:w-[72.1875rem]"
          style={{
            clipPath:
              'polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)',
          }}
        />
      </div>
    </div>
  );
});

export default HeroSection;
