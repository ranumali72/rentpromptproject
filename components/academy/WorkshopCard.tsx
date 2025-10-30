'use client';

import React from 'react';
import Link from 'next/link';
import { Workshop, Media } from '@/server/payload-types';
import GlobalCard from '@/app/card';

interface WorkshopCardProps {
  workshop: Workshop & {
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
  featured?: boolean;
  size?: 'normal' | 'large';
}

export const WorkshopCard: React.FC<WorkshopCardProps> = ({ workshop, featured = false, size = 'normal' }) => {
  // Helper functions to safely access nested data
  const getImageUrl = (): string => {
    // Use thumbnail if available
    if (workshop.thumbnail) {
      if (typeof workshop.thumbnail === 'object' && 'url' in workshop.thumbnail) {
        return workshop.thumbnail.url || '';
      }
      // Handle if thumbnail is just a string URL
      if (typeof workshop.thumbnail === 'string') {
        return workshop.thumbnail;
      }
    }
    // Fallback image
    return `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/Group%202-73c62c947720.webp`;
  };

  const formatPrice = (): number => {
    const currentPrice = workshop.pricing?.currentPrice ?? workshop.pricing?.price ?? 0;
    return currentPrice;
  };

  const getCategoryName = (): string => {
    if (workshop.category) {
      if (typeof workshop.category === 'object') {
        return (workshop.category as any).label || '';
      }
    }
    return '';
  };

  const getInstructorName = (): string => {
    return workshop.instructor?.name || 'Expert Instructor';
  };

  const validImages = [getImageUrl()].filter(Boolean);

  return (
    <GlobalCard
      id={workshop.id}
      name={workshop.title}
      description={typeof workshop.shortDescription === 'string' 
        ? workshop.shortDescription 
        : JSON.stringify(workshop.shortDescription) || ""
      }
      price={formatPrice()}
      images={validImages}
      isFeatured={workshop.isFeatured || featured}
      // isWorkshop={true}
      rupee={true}
      href={`/ai-academy/workshop/${workshop.slug}`}
      creator={{
        user_name: getInstructorName(),
        id: ""
      }}
      createdAt={workshop.createdAt}
      showCostInfo={true}
      customButtonText="Enroll"
      category={getCategoryName()}
      className={size === 'large' ? 'h-full' : ''}
      productCard={true}
    />
  );
};

export default WorkshopCard;
