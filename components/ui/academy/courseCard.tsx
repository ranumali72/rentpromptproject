import { Card } from "@/components/ui/card"
import Link from "next/link"

interface CourseCardProps {
  course: {
    id: string;
    title: string;
    description?: string | any[];
    shortDescription?: string;
    cost: number;
    isFree?: boolean;
    level?: string;
    slug?: string;
    instructor?: {
      name: string;
      bio?: string;
      image?: string;
    };
    attachment?: any[];
    time?: string;
    type?: string[];
    isFeatured?: boolean;
    image?: string;
  };
  index: number;
}

export default function CourseCard({ course, index }: CourseCardProps) {
  const imageUrl = course.image || course.attachment?.[0]?.url || "/placeholder.svg";
  const courseSlug = course.slug || course.id;
  return (
    <Link href={`/academy/course/${courseSlug}`} className="block">
      <Card className="relative bg-card cursor-pointer border-2 border-border/80 rounded-2xl overflow-hidden group hover:border-border transition-colors duration-300">
        {/* Number Badge */}
        <div className="absolute top-4 left-4 z-10">
          <div className="bg-accent text-foreground font-bold text-lg px-3 py-1 rounded">{index}</div>
        </div>

        {/* Course Image */}
        <div className="aspect-[4/3] overflow-hidden">
          <img
            src={imageUrl}
            alt={course.title}
            className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-300"
          />
        </div>

        {/* Course Info */}
        <div className="p-6 space-y-4">
          <div>
            <h3 className="text-secondary-foreground text-xl font-semibold mb-2 text-balance">{course.title}</h3>
            <p className="text-muted-foreground text-sm">By {course.instructor?.name || 'Expert Instructor'}</p>
          </div>

          {/* Price */}
          <div className="pt-2">
            <p className="text-muted-foreground text-sm uppercase tracking-wide mb-1">WORTH</p>
            <p className="text-secondary-foreground text-2xl font-bold">
              {course.isFree ? 'FREE' : `₹${course.cost.toLocaleString("en-IN")}`}
            </p>
          </div>
        </div>
      </Card>
    </Link>
  )
}