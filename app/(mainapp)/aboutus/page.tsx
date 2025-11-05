import TimelineDemo from "@/components/aboutus/horizontal";
import AboutUsClients from "@/components/aboutus/testimonial";
import AboutUsQueries from "@/components/aboutus/aboutusqueries";
import Hero from "@/components/aboutus/aboutBg/shape-landing-hero";
import { getPageMetadata } from "@/app/utils/getPageMetadata";
export async function generateMetadata() {
  return await getPageMetadata("aboutus");
}
const About = () => {
  return (
    <>
      <Hero />
      <section className="mt-[80px] mb-[50px] ">
        <TimelineDemo />
      </section>
      <section>
        <AboutUsClients />
        <section id="write-to-us">
          <AboutUsQueries showFields />
        </section>
      </section>
    </>
  );
};

export default About;
