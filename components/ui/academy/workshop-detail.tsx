'use client';

import React, { useState } from 'react';
import { Workshop, Media, Tag } from '../../../server/payload-types';
import EnrollModal from './enroll-modal';

interface WorkshopDetailProps {
  workshop: Workshop & {
    actualStatus?: string;
    registrationOpen?: boolean;
  };
}

const WorkshopDetail = ({ workshop }: WorkshopDetailProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDownloadingBrochure, setIsDownloadingBrochure] = useState(false);
  
  // Helper functions to safely access nested data
  const getImageUrl = (): string => {
    if (workshop.images && workshop.images.length > 0) {
      const firstImage = workshop.images[0];
      if (typeof firstImage === 'object' && firstImage.image) {
        const imageObj = firstImage.image as Media;
        return imageObj.url || '';
      }
    }
    return '/img/workshop-default.png'; // Fallback image
  };

  const getTagTitle = (tag: string | Tag) => {
    if (typeof tag === 'object' && tag !== null && 'title' in tag) {
      return tag.title;
    }
    return null;
  };

  const getInstructorName = (): string => {
    return workshop.instructor?.name || 'Expert Instructor';
  };

  const formatPrice = () => {
    const price = workshop.pricing?.price || 0;
    const currency = workshop.pricing?.currency || 'INR';
    const symbol = currency === 'INR' ? '₹' : '$';
    
    if (price === 0) return 'FREE';
    return `${symbol}${price.toLocaleString('en-IN')}`;
  };

  const formatDuration = (): string => {
    if (!workshop.schedule?.duration) return 'Duration TBA';
    
    const duration = workshop.schedule.duration;
    if (duration < 1) {
      return `${Math.round(duration * 60)} minutes`;
    } else if (duration === 1) {
      return '1 hour';
    } else if (duration < 24) {
      return `${duration} hours`;
    } else {
      const days = Math.round(duration / 24);
      return `${days} ${days === 1 ? 'day' : 'days'}`;
    }
  };

  const getLocationText = (): string => {
    const platform = (workshop as any).onlineDetails?.platform?.trim();
    if (workshop.mode === 'online') return platform || 'RentPrompts Platform';
    if (workshop.mode === 'offline' && workshop.location?.city) {
      return workshop.location.city;
    }
    if (workshop.mode === 'hybrid') return `${platform || 'RentPrompts Platform'} + Offline`;
    return workshop.location?.country || platform || 'RentPrompts Platform';
  };

  const handleDownloadBrochure = async () => {
    if (isDownloadingBrochure) return;
    setIsDownloadingBrochure(true);

    try {
      // Prefer inline open in a new tab using the server proxy endpoint.
      const inlineUrl = `/api/download-workshop-brochure/${workshop.id}?mode=inline`;
      const opened = window.open(inlineUrl, '_blank', 'noopener,noreferrer');

      // If popup blocked, fallback to forced download via fetch + blob
      if (!opened) {
        const response = await fetch(`/api/download-workshop-brochure/${workshop.id}`, {
          method: 'GET',
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({} as any));
          throw new Error((errorData as any).error || 'Failed to download brochure');
        }

        // Get the filename from the response headers or use a default
        const contentDisposition = response.headers.get('Content-Disposition');
        let filename = `${workshop.title.replace(/[^a-zA-Z0-9]/g, '_')}_Brochure.pdf`;
        if (contentDisposition) {
          const filenameMatch = contentDisposition.match(/filename="(.+)"/);
          if (filenameMatch) filename = filenameMatch[1];
        }

        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error('Error downloading brochure:', error);
      alert('Failed to download brochure. Please try again later.');
    } finally {
      setIsDownloadingBrochure(false);
    }
  };

  const imageUrl = getImageUrl();
  const tagTitles = workshop.tags?.map(tag => getTagTitle(tag)).filter(Boolean).join(' • ') || 'WORKSHOP';

  return (
    <>
      {/* Workshop Hero Section - Following Course Detail Pattern */}
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          {/* Workshop Image */}
          <div className="relative w-full h-64 sm:h-80 md:h-96 rounded-2xl overflow-hidden shadow-2xl">
            <img
              src={imageUrl}
              alt={workshop.title}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/img/workshop-default.png';
              }}
            />
            {/* Gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
            
            {/* Price Badge */}
            <div className="absolute top-4 right-4">
              <div className="bg-green-500 text-white text-sm font-bold px-3 py-1.5 rounded-full shadow-lg">
                {formatPrice()}
              </div>
            </div>

            {/* Tags Badge */}
            <div className="absolute top-4 left-4">
              <div className="bg-black/80 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1.5 rounded-full border border-white/20">
                {tagTitles}
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="space-y-6">
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground leading-tight">
              {workshop.title}
            </h1>
            <p className="text-muted-foreground text-lg md:text-xl max-w-3xl mx-auto leading-relaxed">
              {workshop.shortDescription}
            </p>
          </div>

          {/* Workshop Info Icons */}
          <div className="flex flex-col md:flex-row items-center justify-center gap-8 md:gap-12">
            <div className="flex items-center gap-3 text-foreground/90">
              <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
              </svg>
              <span className="text-lg font-medium">{formatDuration()}</span>
            </div>
            <div className="flex items-center gap-3 text-foreground/90">
              <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
              </svg>
              <span className="text-lg font-medium capitalize">{workshop.mode || 'Online'}</span>
            </div>
            <div className="flex items-center gap-3 text-foreground/90">
              <svg className="w-5 h-5 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
              </svg>
              <span className="text-lg font-medium">{getLocationText()}</span>
            </div>
          </div>

          {/* Schedule Info */}
          {workshop.schedule?.startDate && (
            <div className="flex flex-col md:flex-row items-center justify-center gap-8 md:gap-16">
              <div className="text-center">
                <p className="text-muted-foreground text-sm mb-1">Start Date</p>
                <p className="text-foreground text-xl font-semibold">
                  {new Date(workshop.schedule.startDate).toLocaleDateString('en-US', { 
                    month: 'long', 
                    day: 'numeric', 
                    year: 'numeric' 
                  })}
                </p>
              </div>
              <div className="text-center">
                <p className="text-muted-foreground text-sm mb-1">Start Time</p>
                <p className="text-foreground text-xl font-semibold">
                  {new Date(workshop.schedule.startDate).toLocaleTimeString('en-US', { 
                    hour: '2-digit', 
                    minute: '2-digit',
                    timeZoneName: 'short' 
                  })}
                </p>
              </div>
              <div className="text-center">
                <p className="text-muted-foreground text-sm mb-1">Instructor</p>
                <p className="text-foreground text-xl font-semibold">{getInstructorName()}</p>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            {(() => {
              const actualStatus = workshop.actualStatus || workshop.status;
              const canRegister = workshop.registrationOpen && actualStatus === 'published';
              
              if (actualStatus === 'completed') {
                return (
                  <>
                    <button
                      disabled
                      className="px-8 py-3 bg-gray-500 text-white font-semibold rounded-lg cursor-not-allowed opacity-75 min-w-[160px]"
                    >
                      Workshop Completed
                    </button>
                    <button
                      onClick={() => {
                        const reviewsSection = document.getElementById('reviews-section');
                        reviewsSection?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="px-8 py-3 bg-transparent border-2 border-blue-500 text-blue-600 hover:bg-blue-500 hover:text-white font-semibold rounded-lg transition-all duration-300 min-w-[160px]"
                    >
                      View Reviews
                    </button>
                    <button
                      onClick={handleDownloadBrochure}
                      disabled={isDownloadingBrochure}
                      className="px-8 py-3 bg-transparent border-2 border-green-500 text-green-600 hover:bg-green-500 hover:text-white font-semibold rounded-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed min-w-[160px]"
                    >
                      {isDownloadingBrochure ? 'Downloading...' : 'Download Brochure'}
                    </button>
                  </>
                );
              } else if (actualStatus === 'in_progress') {
                return (
                  <>
                    <button
                      disabled
                      className="px-8 py-3 bg-blue-500 text-white font-semibold rounded-lg cursor-not-allowed opacity-75 min-w-[160px]"
                    >
                      Workshop In Progress
                    </button>
                    <button
                      onClick={handleDownloadBrochure}
                      disabled={isDownloadingBrochure}
                      className="px-8 py-3 bg-transparent border-2 border-blue-500 text-blue-600 hover:bg-blue-500 hover:text-white font-semibold rounded-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed min-w-[160px]"
                    >
                      {isDownloadingBrochure ? 'Downloading...' : 'Download Brochure'}
                    </button>
                  </>
                );
              } else if (!canRegister || actualStatus === 'registration_closed') {
                return (
                  <>
                    <button
                      disabled
                      className="px-8 py-3 bg-red-500 text-white font-semibold rounded-lg cursor-not-allowed opacity-75 min-w-[160px]"
                    >
                      Registration Closed
                    </button>
                    <button
                      onClick={handleDownloadBrochure}
                      disabled={isDownloadingBrochure}
                      className="px-8 py-3 bg-transparent border-2 border-red-500 text-red-600 hover:bg-red-500 hover:text-white font-semibold rounded-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed min-w-[160px]"
                    >
                      {isDownloadingBrochure ? 'Downloading...' : 'Download Brochure'}
                    </button>
                  </>
                );
              } else {
                return (
                  <>
                    <button
                      onClick={() => setIsModalOpen(true)}
                      className="px-8 py-3 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold rounded-lg transition-all duration-300 transform hover:scale-105 shadow-lg text-lg min-w-[160px]"
                    >
                      Apply Now
                    </button>
                    <button
                      onClick={handleDownloadBrochure}
                      disabled={isDownloadingBrochure}
                      className="px-8 py-3 bg-transparent border-2 border-purple-500 text-purple-600 hover:bg-purple-500 hover:text-white font-semibold rounded-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed min-w-[160px]"
                    >
                      {isDownloadingBrochure ? 'Downloading...' : 'Download Brochure'}
                    </button>
                  </>
                );
              }
            })()}
          </div>
        </div>
      </div>
      <EnrollModal workshop={workshop} isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  );
};

export default WorkshopDetail;

