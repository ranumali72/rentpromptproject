import { BackgroundBeamsWithCollision } from "@/components/ui/aboutus/background-beams-with-collision";
import { BackgroundLines } from "@/components/ui/aboutus/backgroundlines";
import HeroSection1 from "@/components/ui/aboutus/herosection1";
import HeroSection2 from "@/components/ui/aboutus/herosection2";
import OurProgress from "@/components/ui/aboutus/ourProgress";
import OurTeam from "@/components/ui/aboutus/ourteam";
import Vision from "@/components/ui/aboutus/vision";
import VisionMission from "@/components/ui/aboutus/VisionMission";
import React from "react";

const About = () => {
  // JSON for Vision Points
  const visionPoints = [
    {
      icon: "IconBinoculars",
      title: "Our Vision",
      shortDescription: "Our vision is to inspire and empower creativity.",
    },
    {
      icon: "Lightbulb",
      title: "Unlock Potential",
      shortDescription:
        "Providing tools to unlock your full creative potential.",
    },
    {
      icon: "Settings",
      title: "Drive Innovation",
      shortDescription: "Bringing cutting-edge AI tools to fuel innovation.",
    },
  ];

  // JSON for Mission Points
  const missionPoints = [
    {
      icon: "Target",
      title: "Our Mission",
      shortDescription: "Our mission is to empower creativity and innovation.",
    },
    {
      icon: "Users",
      title: "Foster Collaboration",
      shortDescription: "Building a thriving creative community.",
    },
    {
      icon: "Lightbulb",
      title: "Deliver Solutions",
      shortDescription: "AI-driven solutions tailored to unique needs.",
    },
  ];

  return (
    <>
      <BackgroundBeamsWithCollision className="bg-gradient-to-br from-[#160c99] to-[#2921ad] shadow-xl p-8 mb-[50px]">
        {/* <HeroSection2/> */}

        <HeroSection1 />
      </BackgroundBeamsWithCollision>

      <section className="container">
        <VisionMission
          isVision={true}
          title="Our Vision"
          shortdescrip="Our vision is to inspire..."
          description="At RentPrompts, our vision is to be at the forefront of generative AI and technology transformations, empowering individuals and businesses with innovative tools."
          imgSrc="/img/our-vision.png"
          points={visionPoints} // Pass vision points
          className=" transition-shadow"
        />

        {/* Mission Section */}
        <VisionMission
          isVision={false}
          title="Our Mission"
          shortdescrip="Our mission is to achieve..."
          description="At RentPrompts, our mission is to empower creativity and innovation through the transformative power of generative AI, offering unique solutions to help bring ideas to life."
          imgSrc="/img/our-mission.png"
          points={missionPoints} // Pass mission points
          className="mt-10 transition-shadow"
        />
      </section>

      <section className="container p-4 lg:p-8 dark:bg-gray-100 dark:text-gray-800 mt-4">
        <div className="container mx-auto space-y-12">
          <div className="my-4 flex flex-col overflow-hidden rounded-md shadow-sm lg:flex-row transition-transform transform hover:scale-105 duration-300">
            <img
              src="/img/mision.png"
              alt=""
              className="h-40 object-cover md:h-80 dark:bg-gray-500 aspect-video transition-opacity duration-300 hover:opacity-80 rounded-md"
            />
            <div className="px-0 py-6 md:py-0 md:px-6 dark:bg-gray-50">
              <h3 className="text-3xl font-bold">Our Mission</h3>
              <p className="my-6 dark:text-gray-600">
                At RentPrompts, our mission is to empower creativity and
                innovation through the transformative power of generative AI. We
                are dedicated to providing businesses and individuals with
                cutting-edge tools and solutions that enable them to express
                their ideas, stories, and visions more effectively. Our
                commitment is to:
              </p>
              <ul className="list-disc list-inside dark:text-gray-600">
                <li>
                  Enhance creativity by providing tools that unlock potential.
                </li>
                <li>
                  Deliver tailored AI-driven solutions that meet unique needs.
                </li>
                <li>
                  Foster collaboration within a thriving creative community.
                </li>
              </ul>
            </div>
          </div>
          <div className="my-4 flex flex-col overflow-hidden rounded-md shadow-sm lg:flex-row-reverse transition-transform transform hover:scale-105 duration-300">
            <img
              src="/img/2.png"
              alt=""
              className="h-40 object-cover md:h-80 dark:bg-gray-500 aspect-video transition-opacity duration-300 hover:opacity-80 rounded-md"
            />
            <div className="px-0 py-6 md:py-0 md:px-6 dark:bg-gray-50">
              <h3 className="text-3xl font-bold">Our Vision</h3>
              <p className="my-6 dark:text-gray-600">
                At RentPrompts, we envision a future where the fusion of
                creativity and technology transforms the way we communicate and
                connect. Our vision is to be at the forefront of the generative
                AI revolution, where:
              </p>
              <ul className="list-disc list-inside dark:text-gray-600">
                <li>
                  Inspiration flows freely through accessible creative tools.
                </li>
                <li>
                  AI collaborates with creators to enhance their processes.
                </li>
                <li>
                  A global community celebrates individuality and creativity.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="container my-[50px]">
        <OurProgress />
      </section>
      <section className="container my-[80px]">
        <OurTeam />
      </section>
    </>
  );
};

export default About;
