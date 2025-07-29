
'use client';

import { Card, CardContent } from '../ui/card';
import { Icons } from '../Icons';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import React from 'react';
import { Button } from '../ui/button';

const MagneticButton = dynamic(() => import('./MagnaticButton'), { ssr: false });
// import MagneticButton from './MagnaticButton';

const CTASection = React.memo(() => {
  return (
    <section className="">
        <div className="mx-auto">
          <Card className="overflow-hidden bg-transparent backdrop-blur-xl transition-all">          
            <CardContent className="flex flex-col items-center gap-6 py-20 text-center">
            <Icons.communityLogo />
            <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative h-64 w-64 md:h-96 md:w-96">
                  <div className="absolute inset-0 animate-pulse rounded-full bg-amber-500/20 blur-3xl" />
                  <div className="absolute inset-0 animate-pulse rounded-full bg-pink-500/20 blur-3xl animation-delay-1000" />
                </div>
          </div>
              <h2 className="text-3xl font-bold md:text-4xl">
                Ready to Start Your AI Journey?
              </h2>
              <p className="max-w-2xl text-lg text-gray-300">
                Join our community of creators and innovators. Start building, sharing, and monetizing your
                AI assets, Apps and Workflows today.
              </p>
              <Link href="https://discord.gg/kPkYbzMvN3" target="_blank">
                <MagneticButton>
                  <Button className="bg-gradient-to-r from-amber-500 to-pink-500 font-bold px-2 py-1 sm:py-2 sm:px-3 rounded text-xs sm:text-lg transform transition duration-200 hover:scale-105 hover:shadow-xl text-white">
                   Get Started Now
                   </Button>
                </MagneticButton>
                </Link>
            </CardContent>
          </Card>
        </div>
      </section>
  );
});

export default CTASection;