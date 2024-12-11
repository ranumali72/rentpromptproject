import React from 'react'

function HeroSection1() {
  return (
    <>
       <section className="dark:bg-gray-100 dark:text-gray-800 mt-5 z-10">
          <div className="container flex flex-col justify-center p-6 mx-auto sm:py-12 lg:py-24 lg:flex-row mt-5">
            <div className="w-full md:w-1/2 text-center md:text-left">
              <h1 className="text-3xl font-bold mb-4">About RentPrompts</h1>
              <p className="text-lg">
                Welcome to RentPrompts – where creativity meets cutting-edge
                technology. We pride ourselves on being different, on standing
                out. Thats why we live by the tagline:{" "}
                <strong>We are rare.</strong>
              </p>
              <p className="text-lg">
                At RentPrompts, we harness the power of Generative AI to
                transform the way businesses and creators engage with content.
                Whether you are looking for unique AI-generated text, creative
                prompts for storytelling, or innovative tools for content
                development, we provide it all with precision and creativity.
              </p>
              <p className="text-lg">
                Our mission is to empower individuals and brands with AI-driven
                solutions that are not only efficient but also tailored to your
                specific needs. We believe in pushing the boundaries of whats
                possible, offering customized AI experiences that inspire and
                deliver results.
              </p>
            </div>

            <div className="flex items-center justify-center p-6 mt-8 lg:mt-0 h-72 sm:h-80 lg:h-96 xl:h-112 2xl:h-128">
              <img
                src="/img/aboutus-rentprompts.png"
                alt=""
                className="object-contain h-72 sm:h-80 lg:h-96 xl:h-112 2xl:h-128 rounded-md"
                 loading="lazy"
              />
            </div>
          </div>
        </section>
    </>
  )
}

export default HeroSection1
