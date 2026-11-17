import { notFound, permanentRedirect } from "next/navigation";
import CourseDetail from "@/components/academy/courseDetail";
import AcademyNavbar from "@/components/academy/AcademyNavbar";
import AcademyFooter from "@/components/academy/AcademyFooter";
import PopularCoursesSlider from "@/components/academy/PopularCoursesSlider";
import TestimonialsSection from "@/components/academy/testimonials";
import { generatePageMetadata } from "@/app/utils/metadataforslug";
import { cookies } from "next/headers";
import { CourseViewTracker } from "@/components/CourseViewTracker";
import CourseSchema from "@/components/seo/CourseSchema";

export async function generateMetadata(
  props: {
    params: Promise<{ slug: string }>;
  }
) {
  const params = await props.params;
  const apiUrl = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/courses/public/${params?.slug}`;
  // A missing record (or a non-JSON backend error) yields no data, which
  // generatePageMetadata turns into noindex metadata rather than throwing.
  let courseData: any = null;
  try {
    const res = await fetch(apiUrl, { cache: "no-store" });
    if (res.ok) courseData = (await res.json())?.data ?? null;
  } catch {
    courseData = null;
  }
  return generatePageMetadata({
    data: courseData,
    type: "/ai-academy/course",
    slug: params.slug,
  });
}

export default async function CoursePage(
  props: {
    params: Promise<{ slug: string }>;
    searchParams: Promise<{ preview?: string }>;
  }
) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  try {
    const { slug } = params;
    const isPreview = searchParams?.preview === "true";

    let course = null;

    if (isPreview) {
      // Preview mode - use admin preview endpoint
      const cookieStore = await cookies();
      const token = cookieStore.get("payload-token")?.value;

      if (token) {
        try {
          const previewUrl = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL
            }/api/courses/preview/${slug}?token=${encodeURIComponent(token)}`;

          const res = await fetch(previewUrl, {
            cache: "no-store",
          });

          if (res.ok) {
            const data = await res.json();
            course = data.success ? data.data : data;
          } else {
            const errorData = await res.json().catch(() => ({}));
            console.log("[Preview] Error:", errorData);
          }
        } catch (err) {
          if ((err as any)?.digest?.startsWith("NEXT_REDIRECT")) throw err;
          console.log("[Preview] Fetch error:", err);
        }
      }

      // In preview mode, if we got the course, return it. Otherwise show not found.
      if (course?.id) {
        return (
          <>
            <AcademyNavbar />
            <div className="fixed top-[var(--rp-announcement-h,0px)] left-0 right-0 bg-amber-500 text-black text-center py-2 text-sm font-medium z-50">
              🔍 Preview Mode
            </div>
            <CourseDetail initialCourse={course} params={{ courseId: slug }} />
            <PopularCoursesSlider
              excludeId={course.id}
              title={<h2 className="heading-2 text-secondary-foreground">Popular Courses</h2>}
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
      } else {
        // Preview failed - don't fallback to public, show not found
        return notFound();
      }
    }

    // Normal mode - use public endpoint. Genuinely public data (no cookie/auth
    // passed to this request), so a short revalidate window is safe — was
    // needlessly forcing a fresh DB hit on every single view before.
    const apiUrl = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/courses/public/${slug}`;
    const res = await fetch(apiUrl, { next: { revalidate: 15 } });

    if (!res.ok) {
      return notFound();
    }

    const data = await res.json();
    course = data.success ? data.data : data;
    if (!course?.id) {
      return notFound();
    }

    // Redirect old slugs to new canonical slug
    if (course.needsRedirect && course.canonicalSlug) {
      permanentRedirect(`/ai-academy/course/${course.canonicalSlug}`);
    }

    return (
      <div className="px-0">
        <CourseSchema course={course} />
        <AcademyNavbar />
        {isPreview && (
          <div className="fixed top-[var(--rp-announcement-h,0px)] left-0 right-0 bg-amber-500 text-black text-center py-2 text-sm font-medium z-50">
            🔍 Preview Mode
          </div>
        )}
        <CourseDetail initialCourse={course} params={{ courseId: slug }} />
        <PopularCoursesSlider
          excludeId={course.id}
          title={<h2 className="heading-2 text-secondary-foreground">Popular Courses</h2>}
          subtitle={
            <p className="text-lg text-muted-foreground mb-6">
              Explore other top courses our learners love.
            </p>
          }
          popularCoursesSliderWidth="xl:max-w-[70%]"
          sliderWidth={"max-w-[1400px] mx-auto px-4 sm:px-6 pt-10 lg:pt-14"}
          mobileAutoScrollAt2={true}
          showAsGrid={true}
        />
        <TestimonialsSection />
        <AcademyFooter courseId={slug} />
        <CourseViewTracker courseId={course.id} />
      </div>
    );
  } catch (error) {
    if ((error as any)?.digest?.startsWith("NEXT_REDIRECT")) throw error;
    return notFound();
  }
}
