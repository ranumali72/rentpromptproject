"use client";

import { Card, CardContent } from "@/components/ui/card"
import { Clock, Monitor, Globe, CheckCircle, Users, Award, BookOpen, Target, TrendingUp, ChevronDown } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
// Removed unused dialog imports since we're using CourseEnrollmentModal
import { Skeleton } from "@/components/ui/skeleton"
import { useState, useEffect } from "react"
import { validateCourseAccess, validateCustomerDetails } from "@/lib/academy-validation"
import CourseEnrollmentModal from "./CourseEnrollmentModal"
import Image from "next/image";
import RichText from "@/components/RichText";
interface CourseDetailProps {
  params: {
    courseId: string;
  };
  initialCourse?: Course | null;
}

interface WorkshopSchedule {
  id: string;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  isRecurring: boolean;
  timezone: string;
  availableSeats: number;
  totalSeats: number;
}

interface Course {
  id: string;
  title: string;
  description?: string | any[];
  shortDescription?: string;
  cost: number;
  isFree?: boolean;
  level?: string;
  slug?: string;
  status?: string; // Added for validation
  instructor?: {
    name: string;
    bio?: string;
    image?: string | { url?: string };  // Can be string or object
  };
  attachment?: any[];
  time?: string;
  type?: string[];
  isFeatured?: boolean;
  image?: string;
  thumbnail?: string | { url?: string };  // Add thumbnail field
  whatYouWillLearn?: { point: string }[];
  prerequisites?: { point: string }[];
  isWorkshop?: boolean;
  workshopSchedules?: WorkshopSchedule[];
  location?: {
    type: 'online' | 'in-person' | 'hybrid';
    address?: string;
    meetingLink?: string;
  };
  brochureUrl?: string;
}

// Using centralized validation functions from @/lib/academy-validation

// Configuration for fallback data and other constants
const COURSE_CONFIG = {
  fallbackData: {
    subtitle: process.env.NEXT_PUBLIC_COURSE_DEFAULT_SUBTITLE || "Comprehensive course to advance your skills",
    duration: process.env.NEXT_PUBLIC_COURSE_DEFAULT_DURATION || "Self-paced",
    mode: process.env.NEXT_PUBLIC_COURSE_DEFAULT_MODE || "Online Course",
    countries: process.env.NEXT_PUBLIC_COURSE_DEFAULT_COUNTRIES || "Global Access",
    startDate: process.env.NEXT_PUBLIC_COURSE_DEFAULT_START_DATE || "Available Now",
    startTime: process.env.NEXT_PUBLIC_COURSE_DEFAULT_START_TIME || "Anytime",
    levels: process.env.NEXT_PUBLIC_COURSE_DEFAULT_LEVELS || "ALL LEVELS",
    whatYouLearn: [
      "Core concepts and fundamentals",
      "Practical hands-on experience",
      "Industry best practices",
      "Real-world applications",
      "Advanced techniques and strategies",
      "Professional development skills"
    ],
    prerequisites: [
      "Basic understanding of the subject area",
      "Access to a computer and internet",
      "Willingness to learn and practice",
      "Commitment to complete the course"
    ],
    instructor: {
      name: process.env.NEXT_PUBLIC_DEFAULT_INSTRUCTOR_NAME || "Expert Instructor",
      title: process.env.NEXT_PUBLIC_DEFAULT_INSTRUCTOR_TITLE || "Subject Matter Expert",
      experience: "",
      background: process.env.NEXT_PUBLIC_DEFAULT_INSTRUCTOR_BACKGROUND || "Industry professional with proven track record"
    }
  },
  api: {
    baseUrl: process.env.NEXT_PUBLIC_API_BASE_URL || "/api",
    endpoints: {
      courses: "/courses"
    }
  },
  assets: {
    defaultBrochure: process.env.NEXT_PUBLIC_DEFAULT_BROCHURE_PATH || "/files/brochure.pdf"
  }
};

const { fallbackData, api, assets } = COURSE_CONFIG;

// Resolve a display image for the course (similar to workshop hero)
const resolveCourseImageUrl = (course?: Course | null): string => {
  try {
    // Use thumbnail if available
    const thumbnail = (course as any)?.thumbnail;
    if (thumbnail) {
      if (typeof thumbnail === 'string') return thumbnail;
      if (typeof thumbnail === 'object' && thumbnail.url) return thumbnail.url as string;
    }
    if (typeof (course as any)?.image === 'string') return (course as any).image as string;
  } catch {}
  return `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/Group%202-73c62c947720.webp`;
};

export default function CourseDetail({ params, initialCourse = null }: CourseDetailProps) {
  const [course, setCourse] = useState<Course | null>(initialCourse);
  const [loading, setLoading] = useState(!initialCourse);
  const [modalOpen, setModalOpen] = useState(false);
  const [expandedDescription, setExpandedDescription] = useState(false);

  useEffect(() => {
    // Only fetch if we don't have initial data or if the course ID changes
    if (!initialCourse || (course && course.id !== params.courseId)) {
      fetchCourseDetails();
    }
  }, [params.courseId, initialCourse]);

  const fetchCourseDetails = async () => {
    try {
      setLoading(true);
      
      // Use unified backend public endpoint: /api/courses/public/:courseId (supports both ID and slug)
      const apiUrl = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/courses/public/${params.courseId}`;
      const response = await fetch(apiUrl);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch course: ${response.status}`);
      }
      
      const data = await response.json();
      const courseData = data.success ? data.data : data;
      
      if (courseData && courseData.id) {
        // Validate course access
        const validation = validateCourseAccess(courseData, null);
        if (!validation.canAccess) {
          // Course access denied
          setCourse(null);
          return;
        }
        setCourse(courseData);
      } else {
        // No course data found
        setCourse(null);
      }
    } catch (error) {
      // Error fetching course
      setCourse(null);
    } finally {
      setLoading(false);
    }
  };

  // Helper function to get description text
  const getDescriptionText = (description: string | any[] | any | undefined) => {
    if (!description) return fallbackData.subtitle;
    
    // Handle Lexical editor format (root.children structure)
    if (typeof description === 'object' && description.root && description.root.children) {
      const text = description.root.children
        .map((block: any) => {
          if (block.children && Array.isArray(block.children)) {
            return block.children.map((child: any) => child.text || '').join('');
          }
          if (block.text) return block.text;
          return '';
        })
        .filter(Boolean)
        .join(' ');
      return text || fallbackData.subtitle;
    }
    
    // Handle simple rich text array format
    if (Array.isArray(description)) {
      const text = description
        .map(block => {
          if (block.children && Array.isArray(block.children)) {
            return block.children.map((child: any) => child.text || '').join('');
          }
          if (block.text) return block.text;
          return '';
        })
        .filter(Boolean)
        .join(' ');
      return text || fallbackData.subtitle;
    }
    
    if (typeof description === 'string') {
      return description;
    }
    
    // Handle object with text property
    if (typeof description === 'object' && (description as any).text) {
      return (description as any).text;
    }
    
    return fallbackData.subtitle;
  };

  // Helper function to format duration
  const formatDuration = (time?: string) => {
    if (!time) return fallbackData.duration;
    const timeMap: { [key: string]: string } = {
      "1day": "1 Day",
      "2days": "2 Days",
      "4days": "4 Days", 
      "1week": "1 Week",
      "2week": "2 Weeks",
      "1month": "1 Month",
      "above 1month": "1+ Months"
    };
    return timeMap[time] || time;
  };

  const handleEnrollmentSuccess = (orderId: string) => {
    setModalOpen(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        {/* Hero Section Skeleton */}
        <section className="relative pt-32 pb-16 px-4">
          <div className="max-w-[1400px] mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div className="space-y-6">
                <div className="flex gap-2">
                  <Skeleton className="h-6 w-20" />
                  <Skeleton className="h-6 w-24" />
                </div>
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
                <div className="flex items-center gap-4 pt-4">
                  <Skeleton className="h-12 w-12 rounded-full" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                </div>
                <Skeleton className="h-12 w-48 rounded-lg" />
              </div>
              <Skeleton className="w-full aspect-video rounded-2xl" />
            </div>
          </div>
        </section>

        {/* Content Section Skeleton */}
        <section className="py-16 px-4 bg-secondary/30">
          <div className="max-w-[1400px] mx-auto">
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-8">
                <div className="bg-card rounded-2xl p-8 space-y-4">
                  <Skeleton className="h-8 w-48" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
                <div className="bg-card rounded-2xl p-8 space-y-4">
                  <Skeleton className="h-8 w-56" />
                  <div className="grid md:grid-cols-2 gap-4">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className="flex items-start gap-3">
                        <Skeleton className="h-5 w-5 rounded-full" />
                        <Skeleton className="h-4 w-full" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="space-y-6">
                <div className="bg-card rounded-2xl p-6 space-y-6">
                  <Skeleton className="h-10 w-32" />
                  <Skeleton className="h-12 w-full rounded-lg" />
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-center gap-3">
                      <Skeleton className="h-5 w-5 rounded" />
                      <Skeleton className="h-4 w-full" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-bold">Course Not Found</h1>
          <p className="text-muted-foreground">The course you're looking for doesn't exist.</p>
          <Button asChild>
            <a href="/ai-academy">Back to Academy</a>
          </Button>
        </div>
      </div>
    );
  }

  // Merge course data with fallback data
  const courseData = {
    ...fallbackData,
    title: course.title,
    subtitle: getDescriptionText(course.shortDescription),
    description: course.description || getDescriptionText(course.shortDescription),
    duration: formatDuration(course.time),
    levels: course.level ? course.level.toUpperCase() : fallbackData.levels,
    whatYouLearn: course.whatYouWillLearn?.map(item => 
      typeof item === 'object' && item.point 
        ? String(item.point) 
        : String(item || '')
    ).filter(Boolean) || [],
    prerequisites: course.prerequisites?.map(item => 
      typeof item === 'object' && item.point 
        ? String(item.point) 
        : String(item || '')
    ).filter(Boolean) || [],
    instructor: {
      name: course.instructor?.name ? String(course.instructor.name) : '',
      title: '',
      experience: '',
      background: typeof course.instructor?.bio === 'string' 
        ? course.instructor.bio 
        : course.instructor?.bio 
          ? String(course.instructor.bio) 
          : '',
      image: typeof course.instructor?.image === 'object' && course.instructor?.image?.url 
        ? course.instructor.image.url 
        : typeof course.instructor?.image === 'string' 
        ? course.instructor.image 
        : undefined
    }
  };

  return (
    <>
      <div className="bg-background flex items-center justify-center px-4 sm:px-6 py-24 md:py-32 pt-32 md:pt-40">
        <div className="w-[1400px] max-w-[95%] mx-auto text-center space-y-4 md:space-y-6">
          {/* Course Hero Image (like Workshop) */}
          <div className="relative w-full h-48 sm:h-64 md:h-80 lg:h-96 rounded-2xl overflow-hidden shadow-2xl">
            <Image
  src={resolveCourseImageUrl(course)}
  alt={courseData.title}
  className="w-full h-full object-cover"
  fill
  onError={(e) => { 
    (e.target as HTMLImageElement).src = `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/Group%202-73c62c947720.webp`;
  }}
/>
            {/* Gradient overlay for readability */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />

            {/* Price/Free Badge */}
            <div className="absolute top-2 right-2 sm:top-4 sm:right-4">
              <div className="bg-green-500 text-white text-xs sm:text-sm font-bold px-2 py-1 sm:px-3 sm:py-1.5 rounded-full shadow-lg">
                {(course?.isFree || (course?.cost ?? 0) === 0) ? 'FREE' : `₹${course?.cost}`}
              </div>
            </div>

            {/* Level / Featured */}
            <div className="absolute top-2 left-2 sm:top-4 sm:left-4 flex gap-2">
              {course?.level && (
                <div className="bg-black/80 backdrop-blur-sm text-white text-[10px] sm:text-xs font-semibold px-2 py-1 sm:px-3 sm:py-1.5 rounded-full border border-white/20 whitespace-nowrap">
                  {course.level.toUpperCase()}
                </div>
              )}
            </div>
          </div>

          {/* Main Heading */}
          <div className="space-y-3 md:space-y-4 px-2">
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-secondary-foreground leading-tight">
              {courseData.title}
            </h1>
            <p className="text-muted-foreground text-base md:text-lg">{courseData.subtitle}</p>
          </div>

          {/* Feature Icons */}
          <div className="flex flex-row flex-wrap items-center justify-center gap-3 sm:gap-4 md:gap-8 lg:gap-12">
            <div className="flex items-center gap-2 text-secondary-foreground/90">
              <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-secondary-foreground" />
              <span className="text-sm sm:text-base md:text-lg">{courseData.duration}</span>
            </div>
            <div className="flex items-center gap-2 text-secondary-foreground/90">
              <Globe className="w-4 h-4 sm:w-5 sm:h-5 text-secondary-foreground" />
              <span className="text-sm sm:text-base md:text-lg">{courseData.countries}</span>
            </div>
          </div>

          {/* Workshop Schedule */}
          {course.isWorkshop && !!course.workshopSchedules?.length && (
            <div className="space-y-6 w-full max-w-2xl mx-auto">
              <h3 className="text-2xl font-bold text-secondary-foreground">Workshop Schedule</h3>
              <div className="grid gap-4 md:grid-cols-2">
                {course.workshopSchedules.map((workshop) => (
                  <Card key={workshop.id} className="p-6 min-h-0">
                    <CardContent className="space-y-4 p-0">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Date</p>
                          <p className="font-medium">
                            {new Date(workshop.startDate).toLocaleDateString()} - {new Date(workshop.endDate).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-muted-foreground">Time</p>
                          <p className="font-medium">
                            {workshop.startTime} - {workshop.endTime} ({workshop.timezone})
                          </p>
                        </div>
                      </div>
                      <div className="pt-2 border-t">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-muted-foreground">
                            {workshop.availableSeats} of {workshop.totalSeats} seats available
                          </span>
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            workshop.availableSeats > 5 
                              ? 'bg-green-100 text-green-800' 
                              : workshop.availableSeats > 0 
                                ? 'bg-yellow-100 text-yellow-800' 
                                : 'bg-red-100 text-red-800'
                          }`}>
                            {workshop.availableSeats > 5 
                              ? 'Plenty of seats' 
                              : workshop.availableSeats > 0 
                                ? 'Limited seats' 
                                : 'Fully booked'}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
          
          {/* Action Buttons - Sticky on Mobile */}
          <div className="sticky bottom-0 left-0 right-0 bg-background/95 backdrop-blur-sm border-t border-border p-4 sm:relative sm:bg-transparent sm:backdrop-blur-none sm:border-0 sm:p-0 z-40">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-[1400px] mx-auto">
              <Button
                size="lg"
                variant="default"
                className="font-semibold px-6 py-3 sm:px-8 sm:py-4 rounded-xl text-sm sm:text-base md:text-lg min-w-[200px] w-full sm:w-auto hover:scale-105 transition-all duration-300 shadow-lg"
                onClick={() => setModalOpen(true)}
              >
                {(course.isFree || (course.cost ?? 0) === 0) ? 'Get Free Course' : `Enroll Now - ₹${course.cost}`}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Course Enrollment Modal */}
      {course && (
        <CourseEnrollmentModal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          course={{
            id: course.id,
            title: course.title,
            cost: course.cost || 0,
            isFree: course.isFree || (course.cost ?? 0) === 0,
            status: course.status
          }}
          onSuccess={handleEnrollmentSuccess}
        />
      )}

      <div className="bg-background">
        {/* Course Details Section */}
        <div className="max-w-[1400px] mx-auto px-3 sm:px-6 pt-4 sm:pt-12 md:pt-20 pb-6 sm:pb-8 md:pb-12 space-y-6 sm:space-y-8 md:space-y-10">
          {/* Program Overview */}
          <section className="text-left space-y-4 md:space-y-6">
            <div className="space-y-3 md:space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 md:w-10 md:h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  <BookOpen className="w-4 h-4 md:w-5 md:h-5 text-primary" />
                </div>
                <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-secondary-foreground">Program Overview</h2>
              </div>
              <div className="w-16 md:w-20 h-1 bg-primary rounded-full"></div>
            </div>
            
            <div className="space-y-4">
              <div className={`text-base md:text-lg lg:text-xl text-muted-foreground leading-relaxed font-medium relative ${
                !expandedDescription ? "max-h-[300px] overflow-hidden mask-gradient" : ""
              }`}>
                {courseData.description && typeof courseData.description === 'object' && 'root' in courseData.description ? (
                  <RichText content={courseData.description} className="rich-text-content" />
                ) : (
                  typeof courseData.description === 'string' ? courseData.description : getDescriptionText(courseData.description)
                )}
                
                {!expandedDescription && (
                  <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-background to-transparent pointer-events-none" />
                )}
              </div>
              
              <div className="flex justify-start">
                <Button
                  variant="ghost"
                  onClick={() => setExpandedDescription(!expandedDescription)}
                  className="text-primary hover:text-primary/80 font-semibold p-0 h-auto hover:bg-transparent"
                >
                  {expandedDescription ? (
                    <span className="flex items-center gap-2">See Less <ChevronDown className="rotate-180 w-4 h-4" /></span>
                  ) : (
                    <span className="flex items-center gap-2">Read More <ChevronDown className="w-4 h-4" /></span>
                  )}
                </Button>
              </div>
            </div>
          </section>

          {/* What You'll Learn - Only show if course has data */}
          {courseData.whatYouLearn && courseData.whatYouLearn.length > 0 && (
          <section className="space-y-3 md:space-y-6">
            <div className="space-y-3 md:space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 md:w-10 md:h-10 bg-green-500/10 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 md:w-5 md:h-5 text-green-600" />
                </div>
                <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-secondary-foreground">What You'll Learn</h2>
              </div>
              <div className="w-16 md:w-20 h-1 bg-green-500 rounded-full"></div>
            </div>

            <Card className="border-0 bg-gradient-to-br from-card/80 to-card/40 shadow-lg min-h-0">
              <CardContent className="px-4 md:px-6 py-5 md:py-8">
                <div className="grid md:grid-cols-2 gap-4 md:gap-6 lg:gap-x-16">
                  {courseData.whatYouLearn.map((item, index) => (
                    <div key={index} className="flex items-start gap-3 md:gap-4 group">
                      <div className="w-6 h-6 md:w-7 md:h-7 bg-green-500/10 rounded-full flex items-center justify-center flex-shrink-0 group-hover:bg-green-500/20 transition-colors mt-0.5">
                        <CheckCircle className="w-4 h-4 md:w-5 md:h-5 text-green-600" />
                      </div>
                      <p className="text-muted-foreground leading-relaxed font-medium text-sm md:text-base lg:text-lg group-hover:text-foreground transition-colors">
                        {item}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </section>
          )}

          {(course.prerequisites?.length > 0 || (course.instructor?.name && course.instructor.name.trim() !== '')) && (
            <div className="grid lg:grid-cols-2 gap-6 md:gap-8 lg:gap-12">
              {/* Prerequisites - Only show if course has prerequisites data */}
              {course.prerequisites && course.prerequisites.length > 0 && (
                <section className="space-y-4 md:space-y-6">
                  <div className="space-y-3 md:space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 md:w-10 md:h-10 bg-accent rounded-lg flex items-center justify-center">
                        <Target className="w-4 h-4 md:w-5 md:h-5 text-secondary-foreground" />
                      </div>
                      <h2 className="text-2xl md:text-3xl font-bold text-secondary-foreground">Prerequisites</h2>
                    </div>
                    <div className="w-12 md:w-16 h-1 bg-accent/80 rounded-full"></div>
                  </div>

                  <Card className="border-0 bg-card shadow-md min-h-0">
                    <CardContent className="px-4 md:px-6 py-5 md:py-7">
                      <div className="space-y-3 md:space-y-4">
                        {courseData.prerequisites.map((prereq, index) => (
                          <div key={index} className="flex items-start gap-3 md:gap-4 group">
                            <div className="w-6 h-6 md:w-7 md:h-7 bg-accent/80 rounded-full flex items-center justify-center flex-shrink-0 group-hover:bg-accent transition-colors mt-0.5">
                              <Target className="w-4 h-4 md:w-5 md:h-5 text-secondary-foreground" />
                            </div>
                            <p className="text-muted-foreground leading-relaxed font-medium text-sm md:text-base lg:text-lg group-hover:text-foreground transition-colors">
                              {prereq}
                            </p>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </section>
              )}

              {/* Instructor - Only show if course has instructor data */}
              {course.instructor?.name && course.instructor.name.trim() !== '' && (
                <section className="space-y-4 md:space-y-6">
                  <div className="space-y-3 md:space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg flex items-center justify-center">
                        <Users className="w-4 h-4 md:w-5 md:h-5 text-primary" />
                      </div>
                      <h2 className="text-2xl md:text-3xl font-bold text-secondary-foreground">Lead Instructor</h2>
                    </div>
                    <div className="w-12 md:w-16 h-1 bg-primary rounded-full"></div>
                  </div>

                  <Card className="border-0 bg-card shadow-lg hover:shadow-xl transition-shadow min-h-0">
                    <CardContent className="px-4 md:px-6 py-5 md:py-7">
                      <div className="space-y-3 md:space-y-4">
                        <div className="flex items-start gap-3 md:gap-4">
                          {courseData.instructor.image ? (
                             <Image
  src={resolveCourseImageUrl(course)}
  alt={courseData.title}
  className="object-cover"
  fill
  onError={(e) => {
    (e.target as HTMLImageElement).src = `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/Group%202-73c62c947720.webp`;
  }}
/>
                          ) : null}
                          <div className={`w-12 h-12 md:w-16 md:h-16 bg-accent/80 rounded-lg flex items-center justify-center shadow-lg flex-shrink-0 ${courseData.instructor.image ? 'hidden' : ''}`}>
                            <Users className="w-6 h-6 md:w-8 md:h-8 text-secondary-foreground" />
                          </div>
                          <div className="space-y-1 md:space-y-1.5">
                            <h3 className="font-bold text-xl md:text-2xl text-secondary-foreground">{courseData.instructor.name}</h3>
                            {courseData.instructor.title && (
                              <p className="text-muted-foreground font-medium text-sm md:text-base">{courseData.instructor.title}</p>
                            )}
                          </div>
                        </div>

                        <div className="space-y-2">
                          {courseData.instructor.experience && (
                            <div className="flex items-center gap-3 md:gap-4 p-2 md:p-3 rounded-lg">
                              <div className="w-6 h-6 md:w-7 md:h-7 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                                <Award className="w-3 h-3 md:w-4 md:h-4 text-primary" />
                              </div>
                              <span className="text-muted-foreground font-medium text-sm md:text-base">{courseData.instructor.experience}</span>
                            </div>
                          )}

                          {courseData.instructor.background && (
                            <div className="flex items-start gap-3 md:gap-4 p-2 md:p-3 rounded-lg">
                              <div className="w-6 h-6 md:w-7 md:h-7 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                                <Clock className="w-3 h-3 md:w-4 md:h-4 text-primary" />
                              </div>
                              <p className="text-muted-foreground leading-relaxed font-medium text-sm md:text-base">
                                {courseData.instructor.background}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </section>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  )
}