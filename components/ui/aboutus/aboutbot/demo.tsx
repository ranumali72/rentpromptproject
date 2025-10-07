'use client'

import { Card } from "@/components/ui/card"
// import dynamic from 'next/dynamic'
// import { Suspense } from 'react'

// // Dynamically import Spline with no SSR
// const Spline = dynamic(() => import('@splinetool/react-spline'), {
//   ssr: false,
//   loading: () => <div className="w-full h-full bg-gray-200" />,
// })

export function SplineSceneBasic() {
  return (
    <section className="w-full bg-background py-20 px-4 mt-20">
      <div className="text-center flex flex-col items-center justify-center">
        <h1 className=" text-4xl md:text-7xl font-bold bg-clip-text text-transparent bg-gradient-to-b from-card-foreground to-muted-foreground">
          Welcome to Rentprompts
        </h1>
        <p className="mt-4 max-w-xl text-xl md:text-2xl text-muted-foreground/80 leading-relaxed">
          It is a community-driven Gen AI marketplace and builder platform
          focused on human and AI collaboration.
        </p>
      </div>

      {/* Optional: Uncomment when using the Spline scene */}
      {/*
      <div className="mt-10">
        <Suspense fallback={<div className="w-full h-64 bg-gray-200" />}>
          <Spline
            scene="https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode"
            className="w-full h-full"
          />
        </Suspense>
      </div>
      */}
    </section>
  );
}
