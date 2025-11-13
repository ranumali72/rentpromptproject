import { notFound } from "next/navigation";
import CourseDetail from "@/components/academy/courseDetail";
import Loader from "@/components/Loader";
import AcademyNavbar from "@/components/academy/AcademyNavbar";
import AcademyFooter from "@/components/academy/AcademyFooter";
import PopularCoursesSlider from "@/components/academy/PopularCoursesSlider";
import TestimonialsSection from "@/components/academy/testimonials";
import { generatePageMetadata } from "@/app/utils/metadataforslug";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}) {
  const apiUrl = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/courses/public/${params?.slug}`;
  const res = await fetch(apiUrl);
  const data = await res.json();
  const courseData = data?.data
  return generatePageMetadata({
    data: courseData,
    type: "/ai-academy/course",
    slug: params.slug,
  });
}

export default async function CoursePage({
  params,
}: {
  params: { slug: string };
}) {
  try {
    const { slug } = params;
    const apiUrl = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/courses/public/${slug}`;
    const res = await fetch(apiUrl, { next: { revalidate: 60 } });

    if (!res.ok) {
      return notFound();
    }

    const data = await res.json();
    const course = data.success ? data.data : data;
    if (!course?.id) {
      return notFound();
    }
    return (
      <>
        <AcademyNavbar />
        <Loader />
        <CourseDetail initialCourse={course} params={{ courseId: slug }} />
        <section
          id="courses"
          className="bg-background pt-4 pb-16 sm:pt-8 sm:pb-20 md:pt-8"
        >
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 md:px-8 space-y-4">
            <h2 className="heading-2 text-secondary-foreground">
              Popular Courses
            </h2>
            <p className="text-lg text-muted-foreground mb-6">
              Explore other top courses our learners love.
            </p>
            <PopularCoursesSlider excludeId={course.id} />
          </div>
        </section>
        <TestimonialsSection />
        <AcademyFooter />
      </>
    );
  } catch (error) {
    return notFound();
  }
}
