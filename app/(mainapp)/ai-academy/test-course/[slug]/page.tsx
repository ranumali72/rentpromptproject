import { notFound, permanentRedirect } from "next/navigation";
import CourseDetail from "@/components/academy/courseDetail";
import AcademyNavbar from "@/components/academy/AcademyNavbar";
import AcademyFooter from "@/components/academy/AcademyFooter";
import PopularCoursesSlider from "@/components/academy/PopularCoursesSlider";
import TestimonialsSection from "@/components/academy/testimonials";
import type { Metadata } from "next";
import TestCourseDetail from "@/components/academy/TestCourseDetail";

// Test variant of the course page: the real, indexable page is
// /ai-academy/course/<slug>. Keep this one out of the index rather than
// canonicalising it to a page it doesn't match (mixed noindex + canonical
// signals) — and skip the metadata fetch, nothing here needs course data.
export const metadata: Metadata = {
  title: "Course preview",
  robots: { index: false, follow: false },
};

export default async function TestCoursePage(
  props: {
    params: Promise<{ slug: string }>;
  }
) {
  const params = await props.params;
  try {
    const { slug } = params;
    const apiUrl = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/courses/public/${slug}`;
    const res = await fetch(apiUrl, { next: { revalidate: 15 } });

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
