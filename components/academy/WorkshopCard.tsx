'use client';

import React from 'react';
import { Workshop, Media } from '@/server/payload-types';
import GlobalCard from '@/app/card';

type WorkshopInput = Workshop & {
  capacity?: {
    currentEnrollments?: number;
    spotsLeft?: number;
    isFull?: boolean;
    maxParticipants?: number;
  };
  pricing?: {
    currentPrice?: number;
    isEarlyBird?: boolean;
    currency?: string;
    price?: number;
    earlyBirdPrice?: number;
    earlyBirdDeadline?: string;
  };
  registrationOpen?: boolean;
  actualStatus?: string;
  images?: Array<{ image?: Media | any }>;
  thumbnail?: Media | { url?: string } | any;
};

type CourseInput = {
  id: string;
  title: string;
  slug?: string;
  shortDescription?: string;
  description?: string | any[];
  cost?: number;
  isFree?: boolean;
  level?: string;
  thumbnail?: any;
  courseThumbnailImage?: any;
  bannerImage?: any;
  image?: string;
  instructor?: { name?: string };
  isFeatured?: boolean;
  createdAt?: string;
};

interface WorkshopCardProps {
  /** Pass for a workshop card */
  workshop?: WorkshopInput;
  /** Pass for a course card — same design, course-specific data */
  course?: CourseInput;
  featured?: boolean;
  size?: 'normal' | 'large';
}

// Pull an image URL out of a Media object / string, ignoring non-image
// assets (thumbnails sometimes hold .webm videos or .pdf docs).
const resolveMedia = (value: any): string => {
  if (!value) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'object' && 'url' in value) return value.url || '';
  return '';
};

const isImageUrl = (url: string): boolean => {
  if (!url) return false;
  const path = url.split('?')[0].toLowerCase();
  return /\.(webp|jpg|jpeg|png|gif|avif|svg)$/.test(path);
};

const richTextToString = (description: string | any[] | undefined): string => {
  if (!description) return '';
  if (typeof description === 'string') return description;
  try {
    const children =
      (description as any)?.root?.children ?? (Array.isArray(description) ? description : []);
    return children
      .map((node: any) =>
        node.children ? node.children.map((child: any) => child.text || '').join('') : node.text || '',
      )
      .join(' ')
      .trim();
  } catch {
    return '';
  }
};

export const WorkshopCard: React.FC<WorkshopCardProps> = ({
  workshop,
  course,
  featured = false,
  size = 'normal',
}) => {
  // Normalize either a workshop or a course into a common shape for GlobalCard.
  const data = course
    ? {
        id: course.id,
        name: course.title,
        description: richTextToString(course.shortDescription || course.description),
        price: course.isFree ? 0 : course.cost ?? 0,
        image:
          [course.courseThumbnailImage, course.thumbnail, course.bannerImage, course.image]
            .map(resolveMedia)
            .find(isImageUrl) ||
          `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/card_bgggg-0054de2b8be6.webp`,
        isFeatured: course.isFeatured || featured,
        href: `/ai-academy/course/${course.slug}`,
        instructorName: course.instructor?.name || 'Expert Instructor',
        createdAt: course.createdAt,
        category: course.level || '',
        buttonText: 'View Course',
      }
    : {
        id: workshop!.id,
        name: workshop!.title,
        description: richTextToString(workshop!.shortDescription as any),
        price: workshop!.pricing?.currentPrice ?? workshop!.pricing?.price ?? 0,
        image:
          resolveMedia(workshop!.thumbnail) ||
          `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/Group%202-73c62c947720.webp`,
        isFeatured: workshop!.isFeatured || featured,
        href: `/ai-academy/workshop/${workshop!.slug}`,
        instructorName: (workshop as any)?.instructor?.name || 'Expert Instructor',
        createdAt: workshop!.createdAt,
        category:
          workshop!.category && typeof workshop!.category === 'object'
            ? (workshop!.category as any).label || ''
            : '',
        buttonText: 'Enroll',
      };

  return (
    <GlobalCard
      id={data.id}
      name={data.name}
      description={data.description}
      price={data.price}
      images={[data.image].filter(Boolean)}
      isFeatured={data.isFeatured}
      showFeaturedBadge={!!course}
      rupee={true}
      href={data.href}
      creator={{
        user_name: data.instructorName,
        id: '',
      }}
      createdAt={data.createdAt}
      showCostInfo={true}
      customButtonText={data.buttonText}
      category={data.category}
      className={size === 'large' ? 'h-full' : ''}
      productCard={true}
    />
  );
};

export default WorkshopCard;
