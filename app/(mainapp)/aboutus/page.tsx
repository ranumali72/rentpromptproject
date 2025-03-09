import WriteToUs from "@/components/services/writetous";
import AboutUsQueries from "@/components/ui/aboutus/aboutusqueries";
import { BackgroundBeamsWithCollision } from "@/components/ui/aboutus/background-beams-with-collision";
import HeroSection1 from "@/components/ui/aboutus/herosection1";
import HorizontalScrollGrid from "@/components/ui/aboutus/horizontal";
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
        <HeroSection1 />
      </BackgroundBeamsWithCollision>

      <section className="container">
        <VisionMission
          isVision={true}
          title="Our Vision"
          shortdescrip="Our vision is to inspire..."
          description="Our vision is to democratize generative AI, making it accessible, userfriendly, affordable, relevant, and responsible for all. We aim to
revolutionize content creation and automation for individuals and
businesses."
          imgSrc="/img/our-vision.png"
          points={visionPoints} // Pass vision points
          className=" transition-shadow"
        />

        {/* Mission Section */}
        <VisionMission
          isVision={false}
          title="Our Mission"
          shortdescrip="Our mission is to achieve..."
          description="Our mission is to build powerful automation capabilities that can
empower individuals and foster a supportive community of
engineers. We're dedicated to simplifying the generative AI
process, making it easy to access, monetize creations, and drive
widespread adoption."
          imgSrc="/img/our-mission.png"
          points={missionPoints} // Pass mission points
          className="mt-10 transition-shadow"
        />
      </section>

      {/* <section className="container my-[50px]">
        <OurProgress />
      </section> */}
      <section className="mt-[80px] mb-[50px]">
        <HorizontalScrollGrid />
      </section>
      <section>
      
      <section id="write-to-us">
     <AboutUsQueries showFields/>        

      </section>

      </section>
    </>
  );
};

export default About;