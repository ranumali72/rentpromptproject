'use client'

import { SplineScene } from "./splite";
import { Card } from "@/components/ui/card"

export function SplineSceneBasic() {
  return (
    <Card className="w-full h-full md:h-screen  overflow-hidden">

      <div className="h-full md:h-screen bg-dash mt-14 max-md:py-20 px-4">
        {/* Left content */}
        <div className="pt-10 md:pt-20 z-10 flex flex-col relative justify-center items-center text-center bg-dash">
          <h1 className="text-5xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-b from-neutral-50 to-neutral-300">
            Welcome to Rentprompts
          </h1>
          <p className=" mt-4 text-neutral-300 max-w-lg ">
            It is a community-driven Gen
            AI marketplace and builder platform
            focused on human and AI collaboration.
          </p>

        </div>

        {/* Right content */}
        <div className="flex md:absolute md:top-70 lg:top-64 bg-dash">
          <SplineScene
            scene="https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode"
            className="w-full h-full"
          />
        </div>
      </div>
    </Card>
  )
}