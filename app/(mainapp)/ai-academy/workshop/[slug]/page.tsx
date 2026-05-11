import { cookies } from "next/headers";
import { WorkshopViewTracker } from "@/components/WorkshopViewTracker";
import { notFound, permanentRedirect } from "next/navigation";
import WorkshopDetail from "@/components/academy/workshop-detail";
import Loader from "@/components/Loader";
import AcademyNavbar from "@/components/academy/AcademyNavbar";
import AcademyFooter from "@/components/academy/AcademyFooter";
import MoreWorkshops from "@/components/academy/MoreWorkshops";
import PopularCoursesSlider from "@/components/academy/PopularCoursesSlider";
import TestimonialsSection from "@/components/academy/testimonials";
import WorkshopCTAWrapper from "@/components/academy/WorkshopCTAWrapper";
import { generatePageMetadata } from "@/app/utils/metadataforslug";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}) {
  const apiUrl = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/workshops/public/by-slug/${params?.slug}`;
  const res = await fetch(apiUrl);
  const data = await res.json();
  const courseData = data?.data;
  return generatePageMetadata({
    data: courseData,
    type: "/ai-academy/workshop",
    slug: params.slug,
  });
}

export default async function WorkshopPage({
  params,
}: {
  params: { slug: string };
}) {
  try {
    const slug = params.slug;
    const apiUrl = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/workshops/public/by-slug/${slug}`;

    const res = await fetch(apiUrl, { next: { revalidate: 60 } });

    if (!res.ok) {
      return notFound();
    }

    const data = await res.json();
    const workshop = data.success ? data.data : data;

    if (!workshop?.id) {
      return notFound();
    }

    // Redirect old slugs to new canonical slug
    if (workshop.needsRedirect && workshop.canonicalSlug) {
      permanentRedirect(`/ai-academy/workshop/${workshop.canonicalSlug}`);
    }

    return (
      <>
        {/* Academy header */}
        <AcademyNavbar />
        {/* Global loader overlay */}
        <Loader />

        {/* Workshop content */}
        <WorkshopDetail initialWorkshop={workshop} params={{ slug }} />

        {/* Bottom Sections with consistent spacing */}
        <div className="space-y-8 sm:space-y-[73px] md:space-y-[105px] pb-20">
          {/* More Workshops section / Gift Section */}
          <MoreWorkshops 
            currentWorkshopId={workshop.id} 
            workshopTitle={workshop.title} 
            limit={4} 
            giftUrl={workshop.giftUrl}
            workshop={workshop}
          />

          {/* Popular Courses section */}
          <PopularCoursesSlider
            title={
              <div className="flex flex-col items-center mb-10 sm:mb-12">
                <h2 className="text-[31px] md:text-[43px] lg:text-[67px] font-black text-white tracking-tight leading-tight text-center">
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-white/70 via-white to-white/70 animate-gradient">Popular Courses</span>
                </h2>
              </div>
            }
            subtitle={null}
            sectionClassName="bg-background"
          />

          <WorkshopCTAWrapper  workshop={workshop as any} />
        </div>

        {/* Academy Footer - no courseId here, workshop has its own sticky bar */}
        <AcademyFooter />
        <WorkshopViewTracker workshopId={workshop.id} />
      </>
    );
  } catch (error) {
    if ((error as any)?.digest?.startsWith("NEXT_REDIRECT")) throw error;
    return notFound();
  }
}
