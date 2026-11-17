/**
 * CourseSchema — server-rendered schema.org/Course JSON-LD for academy course pages.
 *
 * The course UI is a client component, so this emits the structured data in the
 * server HTML. `offers` is intentionally omitted: course prices are stored without
 * a confirmed display currency, and a price/currency mismatch causes Google to
 * reject the rich result. `aggregateRating` is also omitted: `rating` /
 * `reviewsCount` are admin-typed CMS fields defaulting to 4.8 / 1024, not
 * computed from review records, so they can't be presented as genuine reviews.
 * Re-add it only once it is backed by real review data.
 */
import { jsonLdHtml } from "@/app/utils/jsonLd";

type CourseLike = {
  title?: string;
  shortDescription?: string;
  description?: any;
  slug?: string;
  rating?: number;
  reviewsCount?: number;
  instructor?: { name?: string } | null;
  thumbnail?: { url?: string } | string | null;
  courseThumbnailImage?: { url?: string } | string | null;
  bannerImage?: { url?: string } | string | null;
};

function imgUrl(v: CourseLike["thumbnail"]): string | null {
  if (!v) return null;
  if (typeof v === "string") return v || null;
  return v.url ?? null;
}

export default function CourseSchema({ course }: { course: CourseLike }) {
  if (!course?.title || !course?.slug) return null;

  const baseUrl = "https://rentprompts.com";
  const url = `${baseUrl}/ai-academy/course/${course.slug}`;
  const description =
    (typeof course.shortDescription === "string" && course.shortDescription) ||
    `Learn with ${course.title} — an AI course on the RentPrompts AI Academy.`;
  const image =
    imgUrl(course.thumbnail) ??
    imgUrl(course.courseThumbnailImage) ??
    imgUrl(course.bannerImage);

  const courseJsonLd: Record<string, any> = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.title,
    description,
    url,
    provider: {
      "@type": "Organization",
      name: "RentPrompts",
      sameAs: baseUrl,
    },
    ...(image ? { image } : {}),
    ...(course.instructor?.name
      ? { instructor: { "@type": "Person", name: course.instructor.name } }
      : {}),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: jsonLdHtml(courseJsonLd) }}
    />
  );
}
