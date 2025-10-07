
'use client';

import Image from 'next/image';
import { Icons } from '../Icons';
import dynamic from 'next/dynamic';
import React from 'react';
import { CardTitle } from './BounceCard';

const BounceCard = dynamic(() => import('./BounceCard'), { ssr: false });

const InfoSection = React.memo(() => {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 text-indigo-400">
      <div className="mb-8 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end md:px-8">
        <h2 className="bg-gradient-to-r from-amber-500 to-pink-500 bg-clip-text text-transparent text-4xl text-center font-bold md:text-5xl w-full">
          Grow faster
          <span className="text-primary/90"> with our all in one </span>
          solution
        </h2>
        {/* <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="whitespace-nowrap rounded-lg bg-slate-900 px-4 py-2 font-medium text-white shadow-xl transition-colors hover:bg-slate-700"
        >
          Learn more
        </motion.button> */}
      </div>
      <div className="mb-4 grid grid-cols-12 gap-4">
      <BounceCard className="col-span-12 md:col-span-4 relative group overflow-hidden">
  <CardTitle>Pay-as-you Go</CardTitle>
  <div className="absolute bottom-0 left-4 right-4 top-16 translate-y-8 rounded-t-2xl bg-gradient-to-br from-violet-400 to-indigo-400 p-4 transition-transform duration-[250ms] group-hover:translate-y-4 group-hover:rotate-[2deg]">
    {/* Responsive Background Image */}
    <Image
      fill
      src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/vz1.webp`}
      alt="image"
      className="-z-10 object-cover object-top rounded-t-2xl transition-transform duration-[250ms]"
    />
    {/* Text Overlay with Background Change */}
    
  </div>
  <div className="absolute bottom-4 left-4 right-4 pb-6 translate-y-8 rounded-t-2xl bg-gradient-to-br from-violet-400 p-2 to-indigo-400 transition-transform duration-[250ms] group-hover:translate-y-6 group-hover:rotate-[-2deg]">
            <span className="block text-center font-semibold text-emerald-50">
            Buy and sell prompts, models, and complete AI applications
            </span>
          </div>
  {/* <span className="absolute -bottom-1 left-2 right-2 text-center group-hover:scale-110 transition-all duration-200 font-semibold text-indigo-600 bg-white/70 backdrop-blur-sm p-2 rounded-md  duration-[250ms] group-hover:opacity-100 group-hover:text-indigo-800 ">
      Buy and sell prompts, models, and complete AI applications
    </span> */}
</BounceCard>
    <BounceCard className="col-span-12 md:col-span-8">
          <CardTitle>Launch your Ideas with a One click</CardTitle>
          <div className="absolute bottom-0 left-4 right-4 top-16 translate-y-8 rounded-t-2xl bg-gradient-to-br from-violet-400 to-indigo-400 p-4 transition-transform duration-[250ms] group-hover:translate-y-4 group-hover:rotate-[2deg]">
    {/* Responsive Background Image */}
    <Image
      fill
      src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/aiclick.webp`}
      alt="image"
      className="-z-10 object-cover object-right-top rounded-t-2xl transition-transform duration-[250ms]"
    />
    {/* Text Overlay with Background Change */}
    
  </div>
  <div className="absolute bottom-4 left-4 right-4 pb-6 translate-y-8 rounded-t-2xl bg-gradient-to-br from-amber-400 to-orange-400 transition-transform duration-[250ms] group-hover:translate-y-6 group-hover:rotate-[-2deg]">
            <span className="block text-center font-semibold text-emerald-50">
            Create and deploy AI applications with our powerful tools
            </span>
          </div>
         
        </BounceCard>
      </div>
      <div className="grid grid-cols-12 gap-4">
        <BounceCard className="col-span-12 md:col-span-8">
          <CardTitle>Share your Work. Get Paid.</CardTitle>
          <div className="absolute bottom-0 left-4 right-4 top-16 translate-y-8 rounded-t-2xl bg-gradient-to-br from-violet-400 to-indigo-400 p-4 transition-transform duration-[250ms] group-hover:translate-y-4 group-hover:rotate-[2deg]">
          <Image
      fill
      src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/shareEarn.webp`}
      alt="image"
      className="-z-10 object-cover object-right-top rounded-t-2xl transition-transform duration-[250ms]"
    /> 
          </div>
          <div className="absolute bottom-4 left-4 right-4 pb-6 translate-y-8 rounded-t-2xl bg-gradient-to-br from-green-400 to-emerald-400 transition-transform duration-[250ms] group-hover:translate-y-6 group-hover:rotate-[-2deg]">
            <span className="block text-center font-semibold text-emerald-50">
            Build and train AI agents for your specific needs
            </span>
          </div>
        </BounceCard>
        <BounceCard className="col-span-12 md:col-span-4">
          <CardTitle>Seamless Integration</CardTitle>
          <div className="absolute bottom-0 left-4 right-4 top-16 translate-y-8 rounded-t-2xl bg-gradient-to-br from-gray-950 to-indigo-400 p-4 transition-transform duration-[250ms] group-hover:translate-y-4 group-hover:rotate-[2deg]">
          <Icons.easyIng className="w-full"/>
          </div>
          <div className="absolute bottom-4 pb-6 left-4 right-4 translate-y-8 rounded-t-2xl bg-gradient-to-br from-pink-400 to-red-400 transition-transform duration-[250ms] group-hover:translate-y-6 group-hover:rotate-[-2deg]">
          
            <span className="block text-center font-semibold text-red-50">
            Integrate AI capabilities directly into your applications
            </span>
          </div>
        </BounceCard>
      </div>
    </section>
  );
});

export default InfoSection;