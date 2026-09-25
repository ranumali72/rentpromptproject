import { cookies } from "next/headers";
import { WorkshopViewTracker } from "@/components/WorkshopViewTracker";
import { notFound, permanentRedirect } from "next/navigation";
import WorkshopDetail from "@/components/academy/workshop-detail";
import Loader from "@/components/Loader";
import AcademyNavbar from "@/components/academy/AcademyNavbar";
import AcademyFooter from "@/components/academy/AcademyFooter";
import MoreWorkshops from "@/components/academy/MoreWorkshops";
// import PopularCoursesSlider from "@/components/academy/PopularCoursesSlider";
import TestimonialsSection from "@/components/academy/testimonials";
import WorkshopCTAWrapper from "@/components/academy/WorkshopCTAWrapper";
import { generatePageMetadata } from "@/app/utils/metadataforslug";
import VideoReelCarousel, { ACADEMY_CAROUSEL } from "@/components/academy/VideoReelCarousel";
import WorkshopFAQ from "@/components/academy/WorkshopFAQ";

export async function generateMetadata(
  props: {
    params: Promise<{ slug: string }>;
  }
) {
  const params = await props.params;
  const apiUrl = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/workshops/public/by-slug/${params?.slug}`;
  const res = await fetch(apiUrl, { cache: "no-store" });
  const data = await res.json();
  const courseData = data?.data;
  return generatePageMetadata({
    data: courseData,
    type: "/ai-academy/workshop",
    slug: params.slug,
  });
}

export default async function WorkshopPage(
  props: {
    params: Promise<{ slug: string }>;
  }
) {
  const params = await props.params;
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
      <div className="w-full overflow-x-hidden">
        {/* Academy header */}
        <AcademyNavbar />
        {/* Global loader overlay */}
        <Loader />

        {/* Workshop content */}
        <WorkshopDetail initialWorkshop={workshop} params={{ slug }} />

        {/* Bottom Sections with consistent spacing */}


        <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
              <WorkshopFAQ faqs={(workshop as any)?.faq || []} />
            </div>
        {/* Academy Footer - no courseId here, workshop has its own sticky bar */}
        <AcademyFooter />
        <WorkshopViewTracker workshopId={workshop.id} />
      </div>
    );
  } catch (error) {
    if ((error as any)?.digest?.startsWith("NEXT_REDIRECT")) throw error;
    return notFound();
  }
}
