"use client";

import { Card } from "@/components/ui/card"
import Link from "next/link"
import Image from "next/image";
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
    thumbnail?: any;
    time?: string;
    type?: string[];
    isFeatured?: boolean;
    image?: string;
  };
  index: number;
}

export default function CourseCard({ course, index }: CourseCardProps) {

  const imageUrl = course.image || course.thumbnail?.url || `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/Group%202-73c62c947720.webp`;
  return (
    <Link href={`/ai-academy/course/${course.slug}`} className="block">
      <Card className="relative bg-card cursor-pointer border-2 border-border/80 rounded-2xl overflow-hidden group hover:border-border transition-colors duration-300">
        {/* Number Badge */}
        <div className="absolute top-3 left-3 sm:top-4 sm:left-4 z-10">
          <div className="bg-accent text-foreground font-bold text-base sm:text-lg px-2.5 py-0.5 sm:px-3 sm:py-1 rounded">{index}</div>
        </div>

        {/* Course Image */}
        <div className="aspect-[4/3] overflow-hidden">
          <Image
            src={imageUrl}
            alt={course.title}
            className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-300"
            fill
            onError={(e) => {
              (e.target as HTMLImageElement).src = `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/Group%202-73c62c947720.webp`;
            }}
          />
        </div>

        {/* Course Info */}
        <div className="p-4 sm:p-5 md:p-6 space-y-3 sm:space-y-4">
          <div>
            <h3 className="text-secondary-foreground text-lg sm:text-xl font-semibold mb-1.5 sm:mb-2 text-balance">{course.title}</h3>
            <p className="text-muted-foreground text-xs sm:text-sm">By {course.instructor?.name || 'Expert Instructor'}</p>
          </div>

          {/* Price */}
          <div className="pt-1 sm:pt-2">
            <p className="text-muted-foreground text-xs sm:text-sm uppercase tracking-wide mb-1">WORTH</p>
            <p className="text-secondary-foreground text-xl sm:text-2xl font-bold">
              {course.isFree ? 'FREE' : `₹${course.cost.toLocaleString("en-IN")}`}
            </p>
          </div>
        </div>
      </Card>
    </Link>
  )
}