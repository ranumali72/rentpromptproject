import { notFound } from 'next/navigation';
import WorkshopDetail from "@/components/academy/workshop-detail";
import Loader from "@/components/Loader";
import AcademyNavbar from "@/components/academy/AcademyNavbar";
import AcademyFooter from "@/components/academy/AcademyFooter";
import UpcomingWorkshops from "@/components/academy/UpcomingWorkshops";
import PopularCoursesSlider from "@/components/academy/PopularCoursesSlider";
import TestimonialsSection from "@/components/academy/testimonials";

export default async function WorkshopPage({ params }: { params: { workshopId: string } }) {
  try {
    const workshopId = params.workshopId;
    const apiUrl = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/workshops/${workshopId}`;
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
        <WorkshopDetail initialWorkshop={workshop} params={{ workshopId }} />

        {/* Upcoming Workshops section */}
        <section id="workshops" className="bg-background py-16 px-4">
          <div className="max-w-[1400px] mx-auto px-8 space-y-4">
            <h2 className="heading-2 text-secondary-foreground">Upcoming Workshops</h2>
            <p className="text-lg text-muted-foreground mb-6">Explore other exciting workshops you might like.</p>
            <UpcomingWorkshops currentWorkshopSlug={workshop.slug} limit={4} />
          </div>
        </section>

        {/* Popular Courses section */}
        <section id="courses" className="bg-background py-16 px-4">
          <div className="max-w-[1400px] mx-auto px-8 space-y-4">
            <h2 className="heading-2 text-secondary-foreground">Popular Courses</h2>
            <p className="text-lg text-muted-foreground mb-6">Explore top courses our learners love.</p>
            <PopularCoursesSlider />
          </div>
        </section>

        {/* Testimonials Section */}
        <TestimonialsSection />

        {/* Academy Footer */}
        <AcademyFooter />
      </>
    );
  } catch (error) {
    console.error('Error in WorkshopPage:', error);
    return notFound();
  }
}
