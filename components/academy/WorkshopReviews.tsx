'use client';

import React, { useState, useEffect } from 'react';
import { Workshop } from '../../../server/payload-types';

interface Review {
  id: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
  verified: boolean;
}

interface WorkshopReviewsProps {
  workshop: Workshop & {
    actualStatus?: string;
  };
}

const WorkshopReviews: React.FC<WorkshopReviewsProps> = ({ workshop }) => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);

  useEffect(() => {
    // Simulate fetching reviews - replace with actual API call
    const fetchReviews = async () => {
      try {
        setLoading(true);
        
        // For now, we'll use mock data. In production, you'd fetch from your API
        const mockReviews: Review[] = [
          {
            id: '1',
            userName: 'Sarah Johnson',
            rating: 5,
            comment: 'Excellent workshop! The instructor was very knowledgeable and the hands-on exercises were really helpful. I learned so much about AI applications.',
            date: '2024-01-15',
            verified: true,
          },
          {
            id: '2',
            userName: 'Mike Chen',
            rating: 4,
            comment: 'Great content and well-structured. Would have liked more time for Q&A, but overall a fantastic learning experience.',
            date: '2024-01-14',
            verified: true,
          },
          {
            id: '3',
            userName: 'Emily Rodriguez',
            rating: 5,
            comment: 'This workshop exceeded my expectations! The practical examples and real-world applications made complex concepts easy to understand.',
            date: '2024-01-13',
            verified: true,
          },
          {
            id: '4',
            userName: 'David Kim',
            rating: 4,
            comment: 'Very informative and engaging. The instructor did a great job explaining technical concepts in an accessible way.',
            date: '2024-01-12',
            verified: true,
          },
        ];

        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        setReviews(mockReviews);
        setTotalReviews(mockReviews.length);
        
        // Calculate average rating
        const avgRating = mockReviews.reduce((sum, review) => sum + review.rating, 0) / mockReviews.length;
        setAverageRating(Math.round(avgRating * 10) / 10);
        
      } catch (error) {
        console.error('Error fetching reviews:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchReviews();
  }, [workshop.id]);

  const renderStars = (rating: number, size: 'sm' | 'md' | 'lg' = 'md') => {
    const sizeClasses = {
      sm: 'w-4 h-4',
      md: 'w-5 h-5',
      lg: 'w-6 h-6',
    };

    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <svg
            key={star}
            className={`${sizeClasses[size]} ${
              star <= rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
            }`}
            viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
      </div>
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (!workshop.actualStatus || workshop.actualStatus !== 'completed') {
    return null; // Only show reviews for completed workshops
  }

  return (
    <section id="reviews-section" className="bg-background py-16">
      <div className="max-w-6xl mx-auto px-6 md:px-16">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-foreground mb-4">Workshop Reviews</h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            See what participants are saying about this workshop
          </p>
        </div>

        {loading ? (
          <div className="space-y-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-card border border-border rounded-xl p-6 animate-pulse">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-muted rounded-full"></div>
                  <div className="flex-1 space-y-3">
                    <div className="h-4 bg-muted rounded w-1/4"></div>
                    <div className="h-4 bg-muted rounded w-1/3"></div>
                    <div className="h-20 bg-muted rounded"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            {/* Rating Summary */}
            <div className="bg-card border border-border rounded-xl p-8 mb-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                <div className="text-center md:text-left">
                  <div className="flex items-center justify-center md:justify-start gap-4 mb-4">
                    <span className="text-5xl font-bold text-foreground">{averageRating}</span>
                    <div>
                      {renderStars(Math.round(averageRating), 'lg')}
                      <p className="text-muted-foreground mt-1">
                        Based on {totalReviews} reviews
                      </p>
                    </div>
                  </div>
                </div>
                
                {/* Rating Distribution */}
                <div className="space-y-2">
                  {[5, 4, 3, 2, 1].map((rating) => {
                    const count = reviews.filter(r => r.rating === rating).length;
                    const percentage = totalReviews > 0 ? (count / totalReviews) * 100 : 0;
                    
                    return (
                      <div key={rating} className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground w-8">{rating}★</span>
                        <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-yellow-400 transition-all duration-300"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <span className="text-sm text-muted-foreground w-8">{count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Individual Reviews */}
            <div className="space-y-6">
              {reviews.map((review) => (
                <div key={review.id} className="bg-card border border-border rounded-xl p-6">
                  <div className="flex items-start gap-4">
                    {/* Avatar */}
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-primary font-semibold text-lg">
                        {review.userName.charAt(0)}
                      </span>
                    </div>
                    
                    {/* Review Content */}
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <h4 className="font-semibold text-foreground">{review.userName}</h4>
                          {review.verified && (
                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                              </svg>
                              Verified
                            </span>
                          )}
                        </div>
                        <span className="text-sm text-muted-foreground">
                          {formatDate(review.date)}
                        </span>
                      </div>
                      
                      <div className="mb-3">
                        {renderStars(review.rating)}
                      </div>
                      
                      <p className="text-muted-foreground leading-relaxed">
                        {review.comment}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Load More Button (if needed) */}
            {reviews.length > 0 && (
              <div className="text-center mt-8">
                <button className="px-6 py-3 bg-muted hover:bg-muted/80 text-muted-foreground rounded-lg transition-colors">
                  Load More Reviews
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};

export default WorkshopReviews;
