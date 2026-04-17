import { cookies } from "next/headers";
import { WorkshopViewTracker } from "@/components/WorkshopViewTracker";
import { notFound } from "next/navigation";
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
  // console.log({ params });
  try {
    const slug = params.slug;
    // Use slug-based endpoint from our custom public API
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

    return (
      <>
        {/* Academy header */}
        <AcademyNavbar />
        {/* Global loader overlay */}
        <Loader />

        {/* Workshop content */}
        <WorkshopDetail initialWorkshop={workshop} params={{ slug }} />

        {/* More Workshops section */}
        <MoreWorkshops currentWorkshopId={workshop.id} workshopTitle={workshop.title} limit={4} />

        {/* Popular Courses section */}
        <PopularCoursesSlider
          title={
            <h2 className="heading-2 text-secondary-foreground">
              Popular Courses
            </h2>
          }
          subtitle={
            <p className="text-lg text-muted-foreground mb-6">
              Explore top courses our learners love.
            </p>
          }
          sectionClassName="bg-background py-16"
        />

        {/* Testimonials Section replaced by CTA */}
        {/* <TestimonialsSection /> */}
        <WorkshopCTAWrapper workshop={workshop as any} />

        {/* Academy Footer - no courseId here, workshop has its own sticky bar */}
        <AcademyFooter />
        <WorkshopViewTracker workshopId={workshop.id} />
      </>
    );
  } catch (error) {
    // console.error('Error in WorkshopPage:', error);
    return notFound();
  }
}
