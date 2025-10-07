'use client';

import React from 'react';
import Link from 'next/link';
import { Workshop, Media, Category } from '../../../server/payload-types';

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
  };
  featured?: boolean;
  size?: 'normal' | 'large';
}

export const WorkshopCard: React.FC<WorkshopCardProps> = ({ workshop, featured = false, size = 'normal' }) => {
  // Helper functions to safely access nested data
  const getImageUrl = (): string => {
    if (workshop.images && workshop.images.length > 0) {
      const firstImage = workshop.images[0];
      if (typeof firstImage === 'object' && firstImage.image) {
        const imageObj = firstImage.image as Media;
        return imageObj.url || '';
      }
    }
    // Fallback image
    return '/img/workshop-default.png';
  };

  const formatDuration = (): string => {
    if (!workshop.schedule?.duration) return '';

    const duration = workshop.schedule.duration as number;
    if (duration < 1) {
      return `${Math.round(duration * 60)} mins`;
    } else if (duration === 1) {
      return '1 Day';
    } else if (duration < 24) {
      return `${duration} hours`;
    } else {
      const days = Math.round(duration / 24);
      return `${days} Day${days === 1 ? '' : 's'}`;
    }
  };

  const formatPrice = (): { display: string; isFree: boolean; isEarlyBird: boolean } => {
    const currentPrice = workshop.pricing?.currentPrice ?? workshop.pricing?.price ?? 0;
    const isEarlyBird = workshop.pricing?.isEarlyBird ?? false;
    const currency = workshop.pricing?.currency || 'INR';
    const symbol = currency === 'INR' ? '₹' : '$';

    if (currentPrice === 0) {
      return { display: 'FREE', isFree: true, isEarlyBird: false };
    }

    return {
      display: `${symbol}${currentPrice.toLocaleString('en-IN')}`,
      isFree: false,
      isEarlyBird,
    };
  };

  const getCategoryName = (): string => {
    if (workshop.category) {
      if (typeof workshop.category === 'object') {
        return (workshop.category as Category).label || '';
      }
    }
    return '';
  };

  const price = formatPrice();
  const categoryName = getCategoryName();
  const isLarge = size === 'large';

  return (
    <Link href={`/academy/workshop/${workshop.slug}`} className="block">
      <div className={`group relative bg-card rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 border border-border ${isLarge ? 'md:rounded-3xl' : ''}`}>
        {/* Image Container with Dark Blue Gradient Overlay */}
        <div className={`relative overflow-hidden ${isLarge ? 'h-[28rem]' : 'h-80'}`}>
          <img
            src={getImageUrl()}
            alt={workshop.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            onError={(e) => {
              (e.target as HTMLImageElement).src = '/img/workshop-default.png';
            }}
          />

          {/* Dark Blue Gradient Overlay for Text Visibility */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/95 from-5% via-black/80 via-55% to-transparent" />

          {/* Top Right Price Badge */}
          <div className="absolute top-4 right-4 z-10">
            <span className={`
              px-3 py-1.5 rounded-full text-sm font-bold shadow-lg
              ${price.isFree 
                ? 'bg-green-500 text-white border-2 border-white' 
                : 'bg-card text-card-foreground border-2 border-border'
              }
            `}>
              {price.display}
            </span>
          </div>

          {/* Top Left Badges */}
          <div className="absolute top-4 left-4 flex flex-col gap-2">
            {price.isEarlyBird && (
              <span className="px-2.5 py-1 bg-amber-500/90 text-white text-xs font-semibold rounded-full backdrop-blur-sm">
                Early Bird
              </span>
            )}
            {workshop.isFeatured && (
              <span className="px-2.5 py-1 bg-purple-500/90 text-white text-xs font-semibold rounded-full backdrop-blur-sm">
                Featured
              </span>
            )}
          </div>

          {/* Bottom Content - White Text on Dark Gradient */}
          <div className={`${isLarge ? 'p-8' : 'p-6'} absolute bottom-0 left-0 right-0`}>
            {/* Title */}
            <h3 className={`${isLarge ? 'text-2xl md:text-3xl' : 'text-xl'} font-bold text-white mb-2 line-clamp-2`}>
              {workshop.title}
            </h3>

            {/* Short Description */}
            {workshop.shortDescription && (
              <p className={`text-white/80 ${isLarge ? 'text-base md:text-lg' : 'text-sm'} mb-3 line-clamp-2`}>
                {workshop.shortDescription}
              </p>
            )}

            {/* Workshop Info */}
            <div className={`flex items-center justify-between text-white/90 ${isLarge ? 'text-base' : 'text-sm'} mb-2`}>
              <div className="flex items-center gap-4">
                {/* Duration */}
                {formatDuration() && (
                  <div className="flex items-center gap-1">
                    <svg className={`${isLarge ? 'w-5 h-5' : 'w-4 h-4'}`} fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                    </svg>
                    <span>{formatDuration()}</span>
                  </div>
                )}

                {/* Mode */}
                <div className="flex items-center gap-1">
                  <svg className={`${isLarge ? 'w-5 h-5' : 'w-4 h-4'}`} fill="currentColor" viewBox="0 0 20 20">
                    <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
                  </svg>
                  <span className="capitalize">{workshop.mode || 'Online'}</span>
                </div>
              </div>

              {/* Category */}
              {categoryName && (
                <span className={`px-2.5 py-1 bg-white/20 text-white ${isLarge ? 'text-sm' : 'text-xs'} font-medium rounded-full backdrop-blur-sm`}>
                  {categoryName}
                </span>
              )}
            </div>

            {/* Additional Info Row (no capacity count per request) */}
            <div className={`flex items-center justify-between text-white/80 ${isLarge ? 'text-sm' : 'text-xs'}`}>
              <div className="flex items-center gap-3">
                {workshop.certificateProvided && (
                  <div className="flex items-center gap-1">
                    <svg className={`${isLarge ? 'w-4 h-4' : 'w-3.5 h-3.5'}`} fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span>Certificate</span>
                  </div>
                )}
                {workshop.recordingAvailable && (
                  <div className="flex items-center gap-1">
                    <svg className={`${isLarge ? 'w-4 h-4' : 'w-3.5 h-3.5'}`} fill="currentColor" viewBox="0 0 20 20">
                      <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
                    </svg>
                    <span>Recording</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Hover Effect */}
        <div className="absolute inset-0 bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
      </div>
    </Link>
  );
};

export default WorkshopCard;
