import { BackgroundBeamsWithCollision } from "@/components/ui/aboutus/background-beams-with-collision";
import { BackgroundLines } from "@/components/ui/aboutus/backgroundlines";
import HeroSection1 from "@/components/ui/aboutus/herosection1";
import HeroSection2 from "@/components/ui/aboutus/herosection2";
import HorizontalScrollGrid from "@/components/ui/aboutus/horizontal";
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


      {/* <section className="container my-[50px]">
        <OurProgress />
      </section> */}
      <section className="my-[80px]">
        <HorizontalScrollGrid/>
      </section>
      {/* <section className="container my-[80px]">
        <OurTeam />
      </section> */}
    </>
  );
};

export default About;
