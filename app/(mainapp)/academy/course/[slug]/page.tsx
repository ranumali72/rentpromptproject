import { notFound } from 'next/navigation';
import CourseDetail from "@/components/ui/academy/CourseDetail";
import Loader from "@/components/Loader";
import AcademyNavbar from "@/components/ui/academy/AcademyNavbar";
import PopularCoursesSlider from "@/components/ui/academy/PopularCoursesSlider";

export default async function CoursePage({ params }: { params: { slug: string } }) {
  try {
    const base = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000';
    // Query the Payload REST API by slug to avoid ID collisions
    const res = await fetch(
      `${base}/api/courses?where[slug][equals]=${encodeURIComponent(params.slug)}&depth=1`,
      { next: { revalidate: 60 } }
    );
    if (!res.ok) {
      console.error('Failed to fetch course:', await res.text());
      return notFound();
    }
    const data = await res.json();
    const course = data?.docs?.[0];
    if (!course?.id) {
      console.error('No course found for slug:', params.slug);
      return notFound();
    }
    return (
      <>
        {/* Academy header */}
        <AcademyNavbar />
        {/* Global loader overlay */}
        <Loader />

        {/* Course content */}
        <CourseDetail initialCourse={course} params={{ slug: params.slug }} />

        {/* Popular Courses section */}
        <section id="courses" className="bg-background py-16 px-4">
          <div className="max-w-6xl mx-auto space-y-4">
            <h2 className="text-3xl md:text-4xl font-bold text-secondary-foreground">Popular Courses</h2>
            <p className="text-muted-foreground">Explore other top courses our learners love.</p>
            <PopularCoursesSlider excludeId={course.id} />
          </div>
        </section>
      </>
    );
  } catch (error) {
    console.error('Error in CoursePage:', error);
    return notFound();
  }
}
