import React from "react";

function HeroSection2() {
  return (
    <>
      <div className="flex flex-col md:flex-row items-center justify-center md:space-x-8 p-8 mt-[50px]">
        <div className="w-full md:w-1/2 text-center md:text-left">
          <h1 className="text-3xl font-bold mb-4">About RentPrompts</h1>
          <p className="text-lg">
            Welcome to RentPrompts – where creativity meets cutting-edge
            technology. We pride ourselves on being different, on standing out.
            Thats why we live by the tagline: <strong>We are rare.</strong>
          </p>
          <p className="text-lg">
            At RentPrompts, we harness the power of Generative AI to transform
            the way businesses and creators engage with content. Whether you are
            looking for unique AI-generated text, creative prompts for
            storytelling, or innovative tools for content development, we
            provide it all with precision and creativity.
          </p>
          <p className="text-lg">
            Our mission is to empower individuals and brands with AI-driven
            solutions that are not only efficient but also tailored to your
            specific needs. We believe in pushing the boundaries of whats
            possible, offering customized AI experiences that inspire and
            deliver results.
          </p>
        </div>

        <div className="w-full md:w-1/2 flex justify-center items-center mt-8 md:mt-0">
          <div className="relative w-96 h-96 bg-blue-500 rounded-full flex items-center justify-center">
            <img
              src="/img/2.png"
              alt="Image 1"
              className="absolute w-48 h-48 top-6 right-6"
            />
            <img
              src="/img/2.png"
              alt="Image 2"
              className="absolute w-48 h-48 bottom-6 left-6"
            />
          </div>
        </div>
      </div>
    </>
  );
}

export default HeroSection2;
