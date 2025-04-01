import { DemoHeroGeometric } from "@/components/ui/aboutus/aboutBg/demo";
import { SplineSceneBasic } from "@/components/ui/aboutus/aboutbot/demo";
import AboutUsQueries from "@/components/ui/aboutus/aboutusqueries";
import TimelineDemo from "@/components/ui/aboutus/horizontal";
// import HorizontalScrollGrid from "@/components/ui/aboutus/horizontal";
import React from "react";

const About = () => {

  return (
    <>
      <SplineSceneBasic />
      <DemoHeroGeometric />
      {/* <section className="px-40 justify-center align-middle ">

      </section> */}

      {/* <section className="container my-[50px]">
        <OurProgress />
      </section> */}
      <section className="mt-[80px] mb-[50px]">
        <TimelineDemo />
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