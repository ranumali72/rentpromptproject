import React from 'react'

function HeroSection1() {
  return (
    <>
      <section className="dark:bg-gray-100 dark:text-gray-800 mt-5 z-10">
          <div className="container flex flex-col justify-center items-center p-6 mx-auto sm:py-12 lg:py-24 lg:flex-row mt-5">
            <div className="w-full md:w-1/2 text-center md:text-left md:px-10">
              <h1 className="text-5xl font-bold bg-gradient-to-r from-amber-500 to-pink-500 bg-clip-text text-transparent mb-4">About RentPrompts</h1>
              <p className="text-2xl md:text-3xl mb-2">
              Rentprompts is a community-driven Gen
              AI marketplace and builder platform
              focused on human and AI collaboration.

              </p>
              <p className="text-2xl md:text-3xl">
              We have opened up endless creative
              possibilities worldwide to turn ideas into
              reality using Generative AI.

              </p>
            </div>

            <div className="flex items-center justify-center p-6 mt-8 lg:mt-0 h-72 sm:h-80 lg:h-96 xl:h-112 2xl:h-128">
              <img
                src="/img/aboutus-rentprompts.png"
                alt="aboutus-rentprompts"
                className="object-contain h-72 sm:h-80 lg:h-96 xl:h-112 2xl:h-128 rounded-xl"
                 loading="lazy"
              />
            </div>
          </div>
        </section>
    </>
  )
}

export default HeroSection1