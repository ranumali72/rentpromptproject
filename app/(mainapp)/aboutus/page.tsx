
import TimelineDemo from "@/components/aboutus/horizontal";
import AboutUsClients from "@/components/aboutus/testimonial";
import AboutUsQueries from "@/components/aboutus/aboutusqueries";
import Hero from "@/components/aboutus/aboutBg/shape-landing-hero";

const About = () => {
  return (
    <>
      <Hero />
       <section id="write-to-us">
          <AboutUsQueries showFields />
          </section>
      {/* <section className="mt-[80px] mb-[50px] ">
        <TimelineDemo />
      </section> */}
      <section>
          <AboutUsClients />        
         
      </section>
    </>
  );
};

export default About;