import { notFound } from "next/navigation";
import CourseDetail from "@/components/academy/courseDetail";
import Loader from "@/components/Loader";
import AcademyNavbar from "@/components/academy/AcademyNavbar";
import AcademyFooter from "@/components/academy/AcademyFooter";
import PopularCoursesSlider from "@/components/academy/PopularCoursesSlider";
import TestimonialsSection from "@/components/academy/testimonials";
import { generatePageMetadata } from "@/app/utils/metadataforslug";
import TestCourseDetail from "@/components/academy/TestCourseDetail";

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

export default async function TestCoursePage({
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
                <TestCourseDetail initialCourse={course} params={{ courseId: slug }} />
                <PopularCoursesSlider
                    excludeId={course.id}
                    title={
                        <h2 className="heading-2 text-white">
                            Popular Courses
                        </h2>
                    }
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
        return notFound();
    }
}





