'use client';

import React from 'react';
import GlobalCard from '@/app/card';

interface Course {
  id: string;
  title: string;
  description?: string | any[];
  shortDescription?: string;
  cost: number;
  isFree?: boolean;
  thumbnail?: string | { url?: string };
  courseThumbnailImage?: string | { url?: string };
  bannerImage?: string | { url?: string };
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
  createdAt?: string;
}

interface CourseCardProps {
  course: Course;
  featured?: boolean;
  size?: 'normal' | 'large';
}

export const CourseCard: React.FC<CourseCardProps> = ({ course, featured = false, size = 'normal' }) => {
  const getImageUrl = (): string => {
    const resolve = (value: any): string => {
      if (!value) return '';
      if (typeof value === 'string') return value;
      if (typeof value === 'object' && 'url' in value) return value.url || '';
      return '';
    };

    // Only accept real image URLs — thumbnail/banner fields can hold
    // videos (.webm/.mp4) or documents (.pdf) which next/image can't render.
    const isImageUrl = (url: string): boolean => {
      if (!url) return false;
      const path = url.split('?')[0].toLowerCase();
      return /\.(webp|jpg|jpeg|png|gif|avif|svg)$/.test(path);
    };

    const candidate = [
      course.courseThumbnailImage,
      course.thumbnail,
      course.bannerImage,
      course.image,
    ]
      .map(resolve)
      .find(isImageUrl);

    return candidate || `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/card_bgggg-0054de2b8be6.webp`;
  };

  const getDescription = (): string => {
    const description = course.shortDescription || course.description;
    if (!description) return '';
    if (typeof description === 'string') return description;

    try {
      // Lexical rich-text { root: { children: [...] } } or block array
      const children = (description as any)?.root?.children ?? (Array.isArray(description) ? description : []);
      return children
        .map((node: any) =>
          node.children ? node.children.map((child: any) => child.text || '').join('') : node.text || ''
        )
        .join(' ')
        .trim();
    } catch {
      return '';
    }
  };

  const formatPrice = (): number => {
    if (course.isFree) return 0;
    return course.cost ?? 0;
  };

  const validImages = [getImageUrl()].filter(Boolean);

  return (
    <GlobalCard
      id={course.id}
      name={course.title}
      description={getDescription()}
      price={formatPrice()}
      images={validImages}
      isFeatured={course.isFeatured || featured}
      rupee={true}
      href={`/ai-academy/course/${course.slug}`}
      creator={{
        user_name: course.instructor?.name || 'Expert Instructor',
        id: '',
      }}
      createdAt={course.createdAt}
      showCostInfo={true}
      customButtonText="View Course"
      category={course.level || ''}
      className={size === 'large' ? 'h-full' : ''}
      productCard={true}
    />
  );
};

export default CourseCard;
