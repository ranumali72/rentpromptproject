'use client'

import { SplineScene } from "./splite";
import { Card } from "@/components/ui/card"

export function SplineSceneBasic() {
  return (
    <Card className="w-full h-screen  overflow-hidden">

      <div className="h-screen">
        {/* Left content */}
        <div className="pt-20 z-10 flex flex-col relative justify-center items-center text-center bg-dash">
          <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-b from-neutral-50 to-neutral-300">
            Welcome to Rentprompts
          </h1>
          <p className=" mt-4 text-neutral-300 max-w-lg ">
            It is a community-driven Gen
            AI marketplace and builder platform
            focused on human and AI colaboration.
          </p>

        </div>

        {/* Right content */}
        <div className="flex absolute top-60 bg-dash">
          <SplineScene
            scene="https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode"
            className="w-full h-full"
          />
        </div>
      </div>
    </Card>
  )
}