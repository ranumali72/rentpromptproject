import { Suspense, lazy } from "react";
import { SplineSceneBasic } from "@/components/ui/aboutus/aboutbot/demo";
import { HeroGeometric } from "@/components/ui/aboutus/aboutBg/shape-landing-hero";

// Performance: Lazy load heavy components
const DemoHeroGeometric = lazy(() => 
  import("@/components/ui/aboutus/aboutBg/demo").then(module => ({
    default: module.DemoHeroGeometric
  }))
);

const TimelineDemo = lazy(() => 
  import("@/components/ui/aboutus/horizontal").then(module => ({
    default: module.default
  }))
);

const AboutUsClients = lazy(() => 
  import("./components/testimonial").then(module => ({
    default: module.default
  }))
);

const AboutUsQueries = lazy(() => 
  import("@/components/ui/aboutus/aboutusqueries").then(module => ({
    default: module.default
  }))
);

// Performance: Loading components for each section
const HeroGeometricSkeleton = () => (
  <div className="min-h-[400px] bg-gradient-to-br from-slate-50 to-slate-100 animate-pulse rounded-lg">
    <div className="flex items-center justify-center h-full">
      <div className="space-y-4 text-center">
        <div className="h-8 bg-slate-200 rounded-md w-64 mx-auto"></div>
        <div className="h-4 bg-slate-200 rounded-md w-96 mx-auto"></div>
        <div className="h-4 bg-slate-200 rounded-md w-80 mx-auto"></div>
      </div>
    </div>
  </div>
);

const TimelineSkeleton = () => (
  <div className="mt-[80px] mb-[50px] min-h-[500px] bg-gradient-to-r from-slate-50 to-slate-100 animate-pulse rounded-lg">
    <div className="flex items-center justify-center h-full">
      <div className="space-y-6 w-full max-w-4xl px-8">
        <div className="h-6 bg-slate-200 rounded-md w-48 mx-auto"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="space-y-3">
              <div className="h-4 bg-slate-200 rounded-md w-full"></div>
              <div className="h-4 bg-slate-200 rounded-md w-3/4"></div>
              <div className="h-4 bg-slate-200 rounded-md w-1/2"></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

const ClientsSkeleton = () => (
  <div className="min-h-[400px] bg-gradient-to-br from-slate-50 to-slate-100 animate-pulse rounded-lg">
    <div className="flex items-center justify-center h-full">
      <div className="space-y-6 w-full max-w-6xl px-8">
        <div className="h-6 bg-slate-200 rounded-md w-48 mx-auto"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="space-y-3 p-4">
              <div className="h-4 bg-slate-200 rounded-md w-full"></div>
              <div className="h-4 bg-slate-200 rounded-md w-4/5"></div>
              <div className="h-4 bg-slate-200 rounded-md w-3/5"></div>
              <div className="flex items-center space-x-2 mt-4">
                <div className="h-8 w-8 bg-slate-200 rounded-full"></div>
                <div className="h-4 bg-slate-200 rounded-md w-24"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

const QueriesSkeleton = () => (
  <div className="min-h-[600px] bg-gradient-to-br from-slate-50 to-slate-100 animate-pulse rounded-lg">
    <div className="flex items-center justify-center h-full">
      <div className="space-y-6 w-full max-w-2xl px-8">
        <div className="h-6 bg-slate-200 rounded-md w-48 mx-auto"></div>
        <div className="space-y-4">
          <div className="h-4 bg-slate-200 rounded-md w-full"></div>
          <div className="h-10 bg-slate-200 rounded-md w-full"></div>
          <div className="h-4 bg-slate-200 rounded-md w-full"></div>
          <div className="h-10 bg-slate-200 rounded-md w-full"></div>
          <div className="h-4 bg-slate-200 rounded-md w-full"></div>
          <div className="h-32 bg-slate-200 rounded-md w-full"></div>
          <div className="h-12 bg-slate-200 rounded-md w-32"></div>
        </div>
      </div>
    </div>
  </div>
);

// Performance: Memoized section components
const HeroSection = () => (
  <HeroGeometric 
    title1="Our Vision"
    content="Our vision Is to enable human in AI collaboration in order to democratize generative AI, making it responsible, affordable, relevant, and easy for all. We aim to revolutionize content creation and automation for individuals and businesses."
  />
);

const About = () => {
  return (
    <>
      {/* Performance: Critical above-the-fold content loads immediately */}
      <SplineSceneBasic />
      <HeroGeometric 
            title1 = "Our Vision"
            content= "Our vision Is to enable human in AI collaboration in order to democratize generative AI, making it responsive, affordable, relevant, and easy for all. We aim to revolutionize content creation and automation for individuals and businesses."
            />
      <DemoHeroGeometric />
      {/* <section className="px-40 justify-center align-middle ">

      </section> */}

      {/* <section className="container my-[50px]">
        <OurProgress />
      </section> */}
      <section className="mt-[80px] mb-[50px] ">
        <TimelineDemo />
      </section>

      {/* Performance: Clients and queries sections with skeleton loaders */}
      <section>
        <Suspense fallback={<ClientsSkeleton />}>
          <AboutUsClients />
        </Suspense>
        
        <section id="write-to-us">
          <Suspense fallback={<QueriesSkeleton />}>
            <AboutUsQueries showFields />
          </Suspense>
        </section>
      </section>
    </>
  );
};

export default About;