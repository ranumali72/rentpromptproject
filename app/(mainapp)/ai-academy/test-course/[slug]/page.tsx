import { notFound, permanentRedirect } from "next/navigation";
import CourseDetail from "@/components/academy/courseDetail";
import Loader from "@/components/Loader";
import AcademyNavbar from "@/components/academy/AcademyNavbar";
import AcademyFooter from "@/components/academy/AcademyFooter";
import PopularCoursesSlider from "@/components/academy/PopularCoursesSlider";
import TestimonialsSection from "@/components/academy/testimonials";
import { generatePageMetadata } from "@/app/utils/metadataforslug";
import TestCourseDetail from "@/components/academy/TestCourseDetail";

export async function generateMetadata(
  props: {
    params: Promise<{ slug: string }>;
  }
) {
  const params = await props.params;
  const apiUrl = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/courses/public/${params?.slug}`;
  const res = await fetch(apiUrl, { cache: "no-store" });
  const data = await res.json();
  const courseData = data?.data;
  return generatePageMetadata({
    data: courseData,
    type: "/ai-academy/course",
    slug: params.slug,
  });
}

export default async function TestCoursePage(
  props: {
    params: Promise<{ slug: string }>;
  }
) {
  const params = await props.params;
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

    // Redirect old slugs to new canonical slug
    if (course.needsRedirect && course.canonicalSlug) {
      permanentRedirect(`/ai-academy/test-course/${course.canonicalSlug}`);
    }

    return (
      <>
        <AcademyNavbar />
        <Loader />
        <TestCourseDetail initialCourse={course} params={{ courseId: slug }} />
        <PopularCoursesSlider
          excludeId={course.id}
          title={<h2 className="heading-2 text-white">Popular Courses</h2>}
          subtitle={
            <p className="text-lg text-muted-foreground mb-6">
              Explore other top courses our learners love.
            </p>
          }
        />
        <TestimonialsSection />
        <AcademyFooter />
      </>
    );
  } catch (error) {
    if ((error as any)?.digest?.startsWith("NEXT_REDIRECT")) throw error;
    return notFound();
  }
}
