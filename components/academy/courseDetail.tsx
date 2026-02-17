"use client";

import { Card, CardContent } from "@/components/ui/card";
import {
  Clock,
  Monitor,
  Globe,
  CheckCircle,
  Users,
  Award,
  BookOpen,
  Target,
  TrendingUp,
  ChevronDown,
  PlayCircleIcon,
  Star,

} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
// Removed unused dialog imports since we're using CourseEnrollmentModal
import { Skeleton } from "@/components/ui/skeleton";
import { useState, useEffect, useRef } from "react";
import {
  validateCourseAccess,
  validateCustomerDetails,
} from "@/lib/academy-validation";
import CourseEnrollmentModal from "./CourseEnrollmentModal";
import Image from "next/image";
import RichText from "@/components/RichText";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Play } from "lucide-react";
import { X } from "lucide-react";
import Link from "next/link";
import CourseQueryModal from "./CourseQueryModal";
import CourseCurriculum from "./CourseDescription";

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

export interface Course {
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
    image?: string | { url?: string }; // Can be string or object
  };
  attachment?: any[];
  time?: string;
  type?: string[];
  isFeatured?: boolean;
  image?: string;
  thumbnail?: string | { url?: string }; // Add thumbnail field
  courseThumbnailImage?: string | { url?: string }; // Add course thumbnail image field
  demoVideo?: string | { url?: string }; // Add thumbnail field
  heroBackgroundImage?: string | { url?: string }; // Add hero background image field
  whatYouWillLearn?: { point: string }[];
  prerequisites?: { point: string }[];
  isWorkshop?: boolean;
  workshopSchedules?: WorkshopSchedule[];
  location?: {
    type: "online" | "in-person" | "hybrid";
    address?: string;
    meetingLink?: string;
  };
  brochureUrl?: string;
  brochure?: any; // Relationship to product_files for brochure
  hasMaterials?: boolean;
  originalPrice?: number;
  startDate?: string;
  startTime?: string;
  startTimePeriod?: string;
  batchDetails?: string;
  rating?: number;
  reviewsCount?: number;
  curriculum?: {
    chapterTitle: string;
    lectures: {
      title: string;
      duration?: string;
      isPreview?: boolean;
    }[];
  }[];
}

const CountdownTimer = ({ targetDate }: { targetDate: string }) => {
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  } | null>(null);

  useEffect(() => {
    const calculateTimeLeft = () => {
      const difference = +new Date(targetDate) - +new Date();
      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        });
      } else {
        setTimeLeft(null);
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  if (!timeLeft) return <p className="text-secondary-foreground font-bold">Course has started!</p>;

  return (
    <div className="flex gap-4">
      {[
        { label: "Days", value: timeLeft.days },
        { label: "Hours", value: timeLeft.hours },
        { label: "Mins", value: timeLeft.minutes },
        { label: "Secs", value: timeLeft.seconds },
      ].map((item) => (
        <div key={item.label} className="text-center">
          <div className="bg-primary/20 rounded-full w-12 h-12 flex items-center justify-center mb-1">
            <span className="text-sm font-bold text-primary">{String(item.value).padStart(2, '0')}</span>
          </div>
          <p className="text-[10px] uppercase font-bold text-muted-foreground">{item.label}</p>
        </div>
      ))}
    </div>
  );
};
interface CourseRatingModalProps {
  isOpen: boolean;
  onClose: () => void;
  course: {
    id: string;
    title: string;
    orderID: string;
  };
  onSuccess?: () => void;
}

// Configuration for fallback data and other constants
const COURSE_CONFIG = {
  fallbackData: {
    subtitle:
      process.env.NEXT_PUBLIC_COURSE_DEFAULT_SUBTITLE ||
      "Comprehensive course to advance your skills",
    duration: process.env.NEXT_PUBLIC_COURSE_DEFAULT_DURATION || "Self-paced",
    mode: process.env.NEXT_PUBLIC_COURSE_DEFAULT_MODE || "Online Course",
    countries:
      process.env.NEXT_PUBLIC_COURSE_DEFAULT_COUNTRIES || "Global Access",
    startDate:
      process.env.NEXT_PUBLIC_COURSE_DEFAULT_START_DATE || "Available Now",
    startTime: process.env.NEXT_PUBLIC_COURSE_DEFAULT_START_TIME || "Anytime",
    levels: process.env.NEXT_PUBLIC_COURSE_DEFAULT_LEVELS || "ALL LEVELS",
    whatYouLearn: [
      "Core concepts and fundamentals",
      "Practical hands-on experience",
      "Industry best practices",
      "Real-world applications",
      "Advanced techniques and strategies",
      "Professional development skills",
    ],
    prerequisites: [
      "Basic understanding of the subject area",
      "Access to a computer and internet",
      "Willingness to learn and practice",
      "Commitment to complete the course",
    ],
    instructor: {
      name:
        process.env.NEXT_PUBLIC_DEFAULT_INSTRUCTOR_NAME || "Expert Instructor",
      title:
        process.env.NEXT_PUBLIC_DEFAULT_INSTRUCTOR_TITLE ||
        "Subject Matter Expert",
      experience: "",
      background:
        process.env.NEXT_PUBLIC_DEFAULT_INSTRUCTOR_BACKGROUND ||
        "Industry professional with proven track record",
    },
  },
  api: {
    baseUrl: process.env.NEXT_PUBLIC_API_BASE_URL || "/api",
    endpoints: {
      courses: "/courses",
    },
  },
  assets: {
    defaultBrochure:
      process.env.NEXT_PUBLIC_DEFAULT_BROCHURE_PATH || "/files/brochure.pdf",
  },
};

const { fallbackData, api, assets } = COURSE_CONFIG;

// Resolve a display image for the course (similar to workshop hero)
const resolveCourseImageUrl = (course?: Course | null): string => {
  try {
    // Use thumbnail if available
    const thumbnail = (course as any)?.thumbnail;
    if (thumbnail) {
      if (typeof thumbnail === "string") return thumbnail;
      if (typeof thumbnail === "object" && thumbnail.url)
        return thumbnail.url as string;
    }

    if (typeof (course as any)?.image === "string")
      return (course as any).image as string;
  } catch { }
  return `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/Group%202-73c62c947720.webp`;
};

const resolveCourseThumbnailImageUrl = (course?: Course | null): string | undefined => {
  try {
    const thumbnailImage = (course as any)?.courseThumbnailImage;
    if (thumbnailImage) {
      if (typeof thumbnailImage === "string") return thumbnailImage;
      if (typeof thumbnailImage === "object" && thumbnailImage.url)
        return thumbnailImage.url as string;
    }
  } catch { }
  return undefined;
};

const resolveCourseDemoVideoUrl = (course?: Course | null): string => {
  try {
    // Use demoVideo if available
    const demoVideo = (course as any)?.demoVideo;
    if (demoVideo) {
      if (typeof demoVideo === "string") return demoVideo;
      if (typeof demoVideo === "object" && demoVideo.url)
        return demoVideo.url as string;
    }
  } catch { }
  return `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/Group%202-73c62c947720.webp`;
};

// Resolve hero background image for the course detail page
const resolveCourseHeroBackgroundUrl = (course?: Course | null): string => {
  try {
    const heroBackgroundImage = (course as any)?.heroBackgroundImage;
    // console.log(heroBackgroundImage, "???????????heroBackgroundImage");

    if (heroBackgroundImage) {
      if (typeof heroBackgroundImage === "string") return heroBackgroundImage;
      if (typeof heroBackgroundImage === "object" && heroBackgroundImage.url) {
        return heroBackgroundImage.url as string;
      }
    } else {
      // return `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/Group%202-73c62c947720.webp`;
      return "https://i.ibb.co/p6J7W29h/dithered-image.jpg";
    }
  } catch { }
  // Return empty string if no hero background is available
  return "";
};

export default function courseDetail({
  params,
  initialCourse = null,
}: CourseDetailProps) {
  const [course, setCourse] = useState<Course | null>(initialCourse);
  const [loading, setLoading] = useState(!initialCourse);
  const [modalOpen, setModalOpen] = useState(false);
  const [queryModalOpen, setQueryModalOpen] = useState(false);
  const [expandedDescription, setExpandedDescription] = useState(false);
  const [show, setShow] = useState(true);
  const [actionType, setActionType] = useState<"apply" | "download">("apply");
  const topVideoRef = useRef<HTMLVideoElement | null>(null);
  const stickyVideoRef = useRef<HTMLVideoElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!initialCourse) {
      fetchCourseDetails();
    }
  }, [params.courseId]);

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const windowHeight = window.innerHeight;
      const documentHeight = document.documentElement.scrollHeight;

      const cardHeight = cardRef.current?.offsetHeight || 0;

      const maxVisibleScroll = documentHeight - windowHeight - 1090;

      if (scrollY < maxVisibleScroll) {
        setShow(true);
      } else {
        setShow(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const fetchCourseDetails = async () => {
    try {
      setLoading(true);

      // Use unified backend public endpoint: /api/courses/public/:courseId (supports both ID and slug)
      const apiUrl = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/courses/public/${params.courseId}?depth=2`;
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

  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isDemoOpen, setIsDemoOpen] = useState(false);
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const [demoPlaying, setDemoPlaying] = useState(false);
  const previewVideoRef = useRef<HTMLVideoElement>(null);
  const demoVideoRef = useRef<HTMLVideoElement>(null);

  const startPreviewWithSound = () => {
    if (previewVideoRef.current) {
      if (previewVideoRef.current.paused) {
        previewVideoRef.current.muted = false;
        previewVideoRef.current.play();
        setPreviewPlaying(true);
      } else {
        previewVideoRef.current.pause();
        setPreviewPlaying(false);
      }
    }
  };

  const startDemoWithSound = () => {
    if (demoVideoRef.current) {
      if (demoVideoRef.current.paused) {
        demoVideoRef.current.muted = false;
        demoVideoRef.current.play();
        setDemoPlaying(true);
      } else {
        demoVideoRef.current.pause();
        setDemoPlaying(false);
      }
    }
  };

  useEffect(() => {
    if (!isPreviewOpen) setPreviewPlaying(false);
  }, [isPreviewOpen]);

  useEffect(() => {
    if (!isDemoOpen) setDemoPlaying(false);
  }, [isDemoOpen]);

  // Helper function to get description text
  const getDescriptionText = (
    description: string | any[] | any | undefined
  ) => {
    if (!description) return fallbackData.subtitle;

    // Handle Lexical editor format (root.children structure)
    if (
      typeof description === "object" &&
      description.root &&
      description.root.children
    ) {
      const text = description.root.children
        .map((block: any) => {
          if (block.children && Array.isArray(block.children)) {
            return block.children
              .map((child: any) => child.text || "")
              .join("");
          }
          if (block.text) return block.text;
          return "";
        })
        .filter(Boolean)
        .join(" ");
      return text || fallbackData.subtitle;
    }

    // Handle simple rich text array format
    if (Array.isArray(description)) {
      const text = description
        .map((block) => {
          if (block.children && Array.isArray(block.children)) {
            return block.children
              .map((child: any) => child.text || "")
              .join("");
          }
          if (block.text) return block.text;
          return "";
        })
        .filter(Boolean)
        .join(" ");
      return text || fallbackData.subtitle;
    }

    if (typeof description === "string") {
      return description;
    }

    // Handle object with text property
    if (typeof description === "object" && (description as any).text) {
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
      "above 1month": "1+ Months",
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
          <p className="text-muted-foreground">
            The course you're looking for doesn't exist.
          </p>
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
    description:
      course.description || getDescriptionText(course.shortDescription),
    duration: formatDuration(course.time),
    category: course.type,
    levels: course.level ? course.level.toUpperCase() : fallbackData.levels,
    whatYouLearn:
      course.whatYouWillLearn
        ?.map((item) =>
          typeof item === "object" && item.point
            ? String(item.point)
            : String(item || "")
        )
        .filter(Boolean) || [],
    prerequisites:
      course.prerequisites
        ?.map((item) =>
          typeof item === "object" && item.point
            ? String(item.point)
            : String(item || "")
        )
        .filter(Boolean) || [],
    instructor: {
      name: course.instructor?.name ? String(course.instructor.name) : "",
      title: "",
      experience: "",
      background:
        typeof course.instructor?.bio === "string"
          ? course.instructor.bio
          : course.instructor?.bio
            ? String(course.instructor.bio)
            : "",
      image:
        typeof course.instructor?.image === "object" &&
          course.instructor?.image?.url
          ? course.instructor.image.url
          : typeof course.instructor?.image === "string"
            ? course.instructor.image
            : undefined,
    },
    startDate: course.startDate || (() => {
      const date = new Date();
      date.setDate(date.getDate() + 2);
      return date.toISOString();
    })(),
    startTime: course.startTime || "11:00",
    startTimePeriod: course.startTimePeriod || "AM",
    batchDetails: course.batchDetails || "LIVE BATCH",
    rating: course.rating || 4.5,
    reviewsCount: course.reviewsCount || 1024,
    brochure: (course as any).brochure,
    coursePDF: (course as any).coursePDF,
    hasMaterials: (course as any).hasMaterials,
  };

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      const day = date.getDate();
      const month = date.toLocaleString("default", { month: "long" });
      const year = date.getFullYear();

      const getDaySuffix = (day: number) => {
        if (day > 3 && day < 21) return "th";
        switch (day % 10) {
          case 1:
            return "st";
          case 2:
            return "nd";
          case 3:
            return "rd";
          default:
            return "th";
        }
      };

      return `${day}${getDaySuffix(day)} ${month}, ${year}`;
    } catch (e) {
      return dateStr;
    }
  };

  const formatTime = (time: string, period: string) => {
    if (!time) return "11:00 AM IST";
    return `${time} ${period} IST`;
  };

  const heroBackgroundUrl = resolveCourseHeroBackgroundUrl(course);


  return (
    <>
      <div>
        {/* Hero Section - Full width background */}
        <div
          className="min-h-[100dvh] w-full relative"
          style={
            heroBackgroundUrl
              ? {
                backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.7)), url("${heroBackgroundUrl}")`,
                backgroundSize: "cover",
                backgroundPosition: "center top",
                backgroundRepeat: "no-repeat",
              }
              : {}
          }
        >
          {/* Content wrapper with max-width */}
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6  ">
            <div className="pt-24 md:pt-36 lg:pt-20 pb-20 md:pb-24 lg:pb-10 relative z-10 min-h-[100dvh] flex items-end">

              <div className="flex flex-col justify-between xl:flex-row xl:items-end w-full">
                <div className="order-1 xl:order-2 pt-12 md:pt-0 w-full xl:w-[28%] md:mt-0 mt-8 mb-8 md:mb-12 lg:mb-12">
                  {/* <div className={`max-w-xl w-[410px] hidden lg:flex ${show ? "opacity-100 visible" : "opacity-0 hidden"}`}>.</div> */}


                  <div className="w-full mx-auto text-center xl:hidden">
                    <div
                      className={`relative w-full aspect-video rounded-2xl overflow-hidden border border-white/10 ${(course as any)?.thumbnail
                        ? "cursor-pointer"
                        : "cursor-default"
                        }`}
                    >
                      {(course as any)?.thumbnail ? (
                        <video
                          ref={topVideoRef}
                          src={resolveCourseImageUrl(course)}
                          poster={resolveCourseThumbnailImageUrl(course)}
                          className="w-full h-full object-cover"
                          muted
                          loop
                          playsInline
                          preload="auto"
                          onMouseEnter={() => topVideoRef.current?.play()}
                          onMouseLeave={() => topVideoRef.current?.pause()}
                          onError={(e) => {
                            (
                              e.target as HTMLVideoElement
                            ).src = `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/fallback.webp`;
                          }}
                        />
                      ) : (
                        <div className="w-full h-full relative">
                          <Image
                            src="https://testassets.rentprompts.com/ai-neural-network-brain-a806d5d5fd1d.webp"
                            alt={course.title}
                            fill
                            className="object-cover"
                          />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/50" />

                      {/* Play Button - Only show if video exists */}
                      {(course as any)?.thumbnail && (
                        <button
                          onClick={() => setIsPreviewOpen(true)}
                          className="absolute inset-0 flex items-center justify-center pointer-events-auto"
                        >
                          <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center">
                            <Play className="w-8 h-8 text-black" />
                          </div>
                        </button>
                      )}

                      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white text-sm font-semibold">
                        {(course as any)?.thumbnail ? "Preview this course" : ""}
                      </div>
                    </div>

                  </div>
                  <div
                    className={`w-full max-w-[380px] fixed bottom-20 md:bottom-24 lg:bottom-10 hidden xl:block transition-all duration-500 ease-in-out ${show
                      ? "opacity-100 visible translate-y-0"
                      : "opacity-0 invisible translate-y-8 pointer-events-none"
                      }`}
                    style={{
                      right: 'max(24px, calc((100vw - 1400px) / 2 + 24px))',
                      width: 'min(380px, 28%)',
                    }}
                  >
                    <div className="w-full mx-auto">
                      <div
                        className={`relative w-full aspect-video rounded-t-2xl overflow-hidden border border-white/10 border-b-0 ${(course as any)?.thumbnail
                          ? "cursor-pointer"
                          : "cursor-default"
                          }`}
                      >
                        {(course as any)?.thumbnail ? (
                          <video
                            ref={topVideoRef}
                            src={resolveCourseImageUrl(course)}
                            poster={resolveCourseThumbnailImageUrl(course)}
                            className="w-full h-full object-cover"
                            muted
                            loop
                            playsInline
                            preload="auto"
                            onMouseEnter={() => topVideoRef.current?.play()}
                            onMouseLeave={() => topVideoRef.current?.pause()}
                            onError={(e) => {
                              (
                                e.target as HTMLVideoElement
                              ).src = `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/fallback.webp`;
                            }}
                          />
                        ) : (
                          <div className="w-full h-full relative">
                            <Image
                              src="https://testassets.rentprompts.com/ai-neural-network-brain-a806d5d5fd1d.webp"
                              alt={course.title}
                              fill
                              className="object-cover"
                            />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-black/50" />

                        {(course as any)?.thumbnail && (
                          <button
                            onClick={() => setIsPreviewOpen(true)}
                            className="absolute inset-0 flex items-center justify-center pointer-events-auto"
                          >
                            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center">
                              <Play className="w-8 h-8 text-black" />
                            </div>
                          </button>
                        )}

                        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white text-sm font-semibold">
                          {(course as any)?.thumbnail ? "Preview this course" : ""}
                        </div>
                      </div>
                    </div>
                    <div
                      className="bg-background backdrop-blur-xl rounded-b-2xl px-4 py-4 border border-white/10 w-full max-w-xl shadow-2xl"
                    >
                      <div className="flex items-center gap-3">
                        <h2 className="text-4xl font-extrabold text-white">
                          {course.cost === 0 ? "Free" : `₹${Number(course.cost).toLocaleString('en-IN')}`}
                        </h2>
                        {course.originalPrice &&
                          course.originalPrice > course.cost && (
                            <span className="text-xl text-gray-400 line-through">
                              ₹{Number(course.originalPrice).toLocaleString('en-IN')}
                            </span>
                          )}
                      </div>
                      <div className="flex items-center gap-1 mt-2">
                        <div className="flex items-center">
                          {[...Array(5)].map((_, i) => {
                            const ratingValue = Number(courseData.rating || 4.5);
                            const fillPercentage = Math.max(0, Math.min(100, (ratingValue - i) * 100));

                            return (
                              <div key={i} className="relative w-4 h-4">
                                <Star className="w-4 h-4 text-white/30" />
                                <div
                                  className="absolute inset-0 overflow-hidden"
                                  style={{ width: `${fillPercentage}%` }}
                                >
                                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-yellow-400 font-bold text-sm">
                            ({courseData.rating || "4.5"}/5)
                          </span>
                          <span className="text-gray-400 text-sm">
                            {(courseData.reviewsCount || 1024).toLocaleString()}+ reviews
                          </span>
                        </div>
                      </div>

                      <h3 className="text-lg font-semibold text-white mt-2">
                        This Course Includes :
                      </h3>

                      <ul className="mt-2 space-y-2 text-gray-300 text-sm">
                        <li className="flex items-center gap-2">
                          <CheckCircle className="w-4 h-4 text-green-500" />
                          Learn by Doing
                        </li>
                        <li className="flex items-center gap-2">
                          <CheckCircle className="w-4 h-4 text-green-500" />
                          Build Real Projects to Prove your Work
                        </li>
                        <li className="flex items-center gap-2">
                          <CheckCircle className="w-4 h-4 text-green-500" />
                          Generate Consistent Revenue
                        </li>
                      </ul>
                      <Button
                        size="lg"
                        variant="gradient"
                        className="inline-flex items-center text-center justify-center gap-2 font-semibold transition-all duration-200 w-full mt-4 py-4 text-lg rounded-xl hover:scale-105 cursor-pointer"

                        onClick={() => {
                          setActionType("apply");
                          setModalOpen(true);
                        }}
                      >
                        {course.isFree || (course.cost ?? 0) === 0
                          ? "Get Free Course"
                          : `Enroll Now `}
                      </Button>
                      {((course as any)?.brochure || (course as any)?.brochureUrl || (course as any)?.coursePDF || (course as any)?.hasMaterials || (course as any)?.attachment) && (
                        <Button
                          size="lg"
                          variant="outline"
                          className="w-full mt-4 py-4 font-semibold text-lg rounded-xl hover:scale-105 transition-all duration-300 cursor-pointer "

                          onClick={() => {
                            setActionType("download");
                            setModalOpen(true);
                          }}
                        >
                          Download Brochure
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* <div
                    ref={cardRef}
                    className={`max-w-[380px] hidden xl:block fixed top-28 transition-all duration-500 ease-in-out ${show
                      ? "opacity-100 visible translate-y-0"
                      : "opacity-0 invisible translate-y-8 pointer-events-none"
                      }`}
                    style={{
                      right: 'max(24px, calc((100vw - 1400px) / 2 + 24px))',
                      width: 'min(380px, 28%)',
                    }}
                  >
                    <div
                      className={`relative w-full aspect-video rounded-t-2xl overflow-hidden border border-white/10 border-b-0 ${(course as any)?.thumbnail
                        ? "cursor-pointer"
                        : "cursor-default"
                        }`}
                    >
                      {(course as any)?.thumbnail ? (
                        <video
                          ref={stickyVideoRef}
                          src={resolveCourseImageUrl(course)}
                          poster={resolveCourseThumbnailImageUrl(course)}
                          className="w-full h-full object-cover"
                          muted
                          loop
                          playsInline
                          preload="auto"
                          onMouseEnter={() => stickyVideoRef.current?.play()}
                          onMouseLeave={() => stickyVideoRef.current?.pause()}
                          onError={(e) => {
                            (
                              e.target as HTMLVideoElement
                            ).src = `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/fallback.webp`;
                          }}
                        />
                      ) : (
                        <div className="w-full h-full relative">
                          <Image
                            src="https://testassets.rentprompts.com/ai-neural-network-brain-a806d5d5fd1d.webp"
                            alt={course.title}
                            fill
                            className="object-cover"
                          />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/50" />
                      {(course as any)?.thumbnail && (
                        <button
                          onClick={() => setIsPreviewOpen(true)}
                          className="absolute inset-0 flex items-center justify-center cursor-pointer"
                        >
                          <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-xl">
                            <Play className="w-8 h-8 text-black" />
                          </div>
                        </button>
                      )}

                      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white text-sm font-semibold">
                        {(course as any)?.thumbnail ? "Preview this course" : ""}
                      </div>
                    </div>
                    <div
                      className="bg-background backdrop-blur-xl 
                          rounded-b-2xl px-6 py-8 border border-white/10 w-full max-w-xl shadow-2xl"
                    >
                      <div className="flex items-center gap-3">
                        <h2 className="text-4xl font-extrabold text-white">
                          {course.cost === 0 ? "Free " : `₹${Number(course.cost).toLocaleString('en-IN')}`}
                        </h2>
                        {course.originalPrice &&
                          course.originalPrice > course.cost && (
                            <span className="text-xl text-gray-400 line-through">
                              ₹{Number(course.originalPrice).toLocaleString('en-IN')}
                            </span>
                          )}
                      </div>
                      <div className="flex items-center gap-1 mt-2">
                        <div className="flex items-center">
                          {[...Array(5)].map((_, i) => {
                            const ratingValue = Number(courseData.rating || 4.5);
                            const fillPercentage = Math.max(0, Math.min(100, (ratingValue - i) * 100));

                            return (
                              <div key={i} className="relative w-4 h-4">
                                <Star className="w-4 h-4 text-white/30" />
                                <div
                                  className="absolute inset-0 overflow-hidden"
                                  style={{ width: `${fillPercentage}%` }}
                                >
                                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-yellow-400 font-bold text-sm">
                            ({courseData.rating || "4.5"}/5)
                          </span>
                          <span className="text-gray-400 text-sm">
                            {(courseData.reviewsCount || 1024).toLocaleString()}+ reviews
                          </span>
                        </div>
                      </div>

                      <h3 className="text-lg font-semibold text-white mt-2">
                        This Course Includes :
                      </h3>

                      <ul className="mt-2 space-y-2 text-gray-300 text-sm">
                        <li className="flex items-center gap-2">
                          <CheckCircle className="w-4 h-4 text-green-500" />
                          Learn by Doing
                        </li>
                        <li className="flex items-center gap-2">
                          <CheckCircle className="w-4 h-4 text-green-500" />
                          Build Real Projects to Prove your Work
                        </li>
                        <li className="flex items-center gap-2">
                          <CheckCircle className="w-4 h-4 text-green-500" />
                          Generate Consistent Revenue
                        </li>
                      </ul>
                      <Button
                        size="lg"
                        variant="gradient"
                        className="inline-flex items-center text-center justify-center gap-2 font-semibold transition-all duration-200 w-full mt-4 py-4 text-lg rounded-xl hover:scale-105 cursor-pointer"

                        onClick={() => {
                          setActionType("apply");
                          setModalOpen(true);
                        }}
                      >
                        {course.isFree || (course.cost ?? 0) === 0
                          ? "Get Free Course"
                          : `Enroll Now `}
                      </Button>
                      {(course as any)?.brochure && (
                        <Button
                          size="lg"
                          variant="outline"
                          className="w-full mt-4 py-4 font-semibold text-lg rounded-xl hover:scale-105 transition-all duration-300 cursor-pointer "

                          onClick={() => {
                            setActionType("download");
                            setModalOpen(true);
                          }}
                        >
                          Download Brochure
                        </Button>
                      )}
                    </div>
                  </div> */}
                </div>
                <div className="lg:order-1  md:pt-0  md:px-0 order-2 w-full lg:w-[70%] lg:pr-12 mt-4 md:mt-0">
                  <div className="pt-0 md:h-full md:flex md:flex-col lg:justify-end md:justify-center md:gap-6">
                    {/* Title & Subtitle */}
                    <div className="text-start ">
                      <h1 className="heading-1 text-left text-[2rem] md:text-6xl lg:text-7xl text-secondary-foreground">
                        {courseData.title}
                      </h1>
                      <p className="text-muted-foreground text-lg md:text-xl font-medium max-w-2xl text-left mt-3 md:mt-10 sm:mt-2">
                        {courseData.subtitle}
                      </p>

                      {/* Start Date & Time Fields */}
                      <div className="mt-8 md:mt-8  flex flex-row gap-12 md:gap-20 text-left border-t border-white/10 pt-6">
                        <div>
                          <p className="text-muted-foreground text-xs md:text-sm font-medium uppercase tracking-wider mb-2">
                            Start Date
                          </p>
                          <p className="text-white text-sm md:text-sm ">
                            {formatDate(courseData.startDate)}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground text-xs md:text-sm font-medium uppercase tracking-wider mb-2">
                            Start Time
                          </p>
                          <p className="text-white text-sm md:text-sm ">
                            {formatTime(courseData.startTime, (courseData as any).startTimePeriod)}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons - Sticky on all except Desktop XL */}
                    <div className="sticky bottom-0 left-0 right-0 p-4 sm:relative sm:p-0 z-40 xl:hidden">
                      <div className="flex flex-row items-center justify-start gap-3 sm:gap-4 mt-4 sm:mt-12 md:mt-16 lg:mt-0">
                        <Button
                          size="lg"
                          variant="gradient"
                          className="white font-semibold px-4 py-3 sm:px-8 sm:py-4 rounded-xl text-xs sm:text-base md:text-lg flex-1 sm:flex-initial sm:min-w-[200px] hover:scale-105 transition-all duration-300"
                          onClick={() => {
                            setActionType("apply");
                            setModalOpen(true);
                          }}
                        >
                          {course.isFree || (course.cost ?? 0) === 0
                            ? "Get Free Course"
                            : `Enroll Now `}
                        </Button>
                        {((course as any)?.brochure || (course as any)?.brochureUrl || (course as any)?.coursePDF || (course as any)?.hasMaterials || (course as any)?.attachment) && (
                          <Button
                            size="lg"
                            variant="outline"
                            className="font-semibold px-4 py-3 sm:px-8 sm:py-4 rounded-xl text-xs sm:text-base md:text-lg flex-1 sm:flex-initial sm:min-w-[200px] hover:scale-105 transition-all duration-300"
                            onClick={() => {
                              setActionType("download");
                              setModalOpen(true);
                            }}
                          >
                            Download Brochure
                          </Button>
                        )}
                      </div>
                    </div>

                    {course && (
                      <CourseQueryModal
                        isOpen={queryModalOpen}
                        onClose={() => setQueryModalOpen(false)}
                        course={{
                          id: course.id,
                          title: course.title,
                        }}
                        onSuccess={() => setQueryModalOpen(false)}
                      />
                    )}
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
                        status: course.status,
                      }}
                      onSuccess={handleEnrollmentSuccess}
                      actionType={actionType}
                      hasMaterials={course.hasMaterials ?? false}
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Content Section - Same wrapper as hero for consistent spacing */}
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
          <div className="w-full xl:max-w-[70%] space-y-6 sm:space-y-8 md:space-y-10">
            {/* What You'll Learn - Only show if course has data */}
            {courseData.whatYouLearn && courseData.whatYouLearn.length > 0 && (
              <section className="text-left space-y-4 md:space-y-6 pt-10  lg:pt-14 lg:pb-3  mt-6">
                <div className="">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 md:w-10 md:h-10 bg-green-500/10 rounded-lg flex items-center justify-center">
                      <TrendingUp className="w-4 h-4 md:w-5 md:h-5 text-muted-foreground" />
                    </div>
                    <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-secondary-foreground">
                      What You'll Learn
                    </h2>
                  </div>
                  <div className="w-16 md:w-20 h-1 text-muted-foreground rounded-full"></div>
                </div>

                <Card className="border-0 bg-gradient-to-br from-card/80 to-card/40 min-h-0">
                  <CardContent className="px-4 md:px-6 py-5 md:py-8">
                    <div className="grid md:grid-cols-2 gap-4 md:gap-6 lg:gap-x-16">
                      {courseData.whatYouLearn.map((item, index) => (
                        <div
                          key={index}
                          className="flex items-start gap-3 md:gap-4 group"
                        >
                          <div className="w-6 h-6 md:w-7 md:h-7 bg-green-500/10 rounded-full flex items-center justify-center flex-shrink-0 group-hover:bg-green-500/20 transition-colors mt-0.5">
                            <CheckCircle className="w-4 h-4 md:w-5 md:h-5 text-muted-foreground" />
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



            {/* Program Overview */}
            <section className="text-left space-y-4 md:space-y-6 pt-10 lg:pt-14 lg:pb-3 ">
              <div className="space-y-3 md:space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 md:w-10 md:h-10 bg-white/10 rounded-lg flex items-center justify-center">
                      <BookOpen className="w-4 h-4 md:w-5 md:h-5 text-secondary-foreground" />
                    </div>
                    <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-secondary-foreground">
                      Program Overview
                    </h2>
                  </div>

                  {(course as any)?.demoVideo && (
                    <Button
                      // size="sm"
                      // variant="gradient"
                      // className="font-semibold px-6 py-3 sm:px-8 sm:py-4 rounded-xl text-sm sm:text-base md:text-lg min-w-[200px] w-full sm:w-auto hover:scale-105 transition-all duration-300 shadow-lg"
                      variant="ghost"
                      onClick={() => setIsDemoOpen(true)}
                      className="text-white hover:text-primary/80  font-semibold pl-9 h-auto hover:bg-transparent "
                    >
                      {/* <use xlink:href="#icon-play"></use> */}
                      {/* <Play className="w-2 h-3 text-black" /> */}
                      <PlayCircleIcon className="w-3 h-3 text-black m-1 " />

                      <span className="text-white text-sm underline underline-offset-4 ">
                        Demo Video
                      </span>
                    </Button>
                  )}

                  <Dialog open={isDemoOpen} onOpenChange={setIsDemoOpen}>
                    <DialogContent className="w-[95vw] md:max-w-4xl h-auto p-0 border-0 md:border md:border-white/10 bg-black md:bg-[#0F0F11] rounded-xl md:rounded-2xl shadow-2xl overflow-hidden flex flex-col">
                      {/* Close Button */}
                      <button
                        onClick={() => setIsDemoOpen(false)}
                        className="absolute right-3 top-3 z-[70] text-white/50 hover:text-white transition-all p-2 bg-black/40 hover:bg-black/60 rounded-full backdrop-blur-md border border-white/5"
                        aria-label="Close"
                      >
                        <X className="w-5 h-5" />
                      </button>

                      {/* Header: Desktop Only - Restored as per your screenshot preference */}
                      <div className="hidden md:block w-full p-6 pb-2">
                        <h3 className="text-xl font-bold text-white">Course Demo</h3>
                        <p className="text-sm text-gray-400 mt-1">{course.title}</p>
                      </div>

                      {/* Video Container - No gaps on mobile */}
                      <div className="w-full flex-1 flex items-center justify-center px-0 md:px-8 py-0 md:pb-4 bg-black">
                        <div className="relative group cursor-pointer w-full aspect-video md:rounded-xl overflow-hidden bg-black border-0 md:border md:border-white/5">
                          <video
                            ref={demoVideoRef}
                            src={resolveCourseDemoVideoUrl(course)}
                            poster={resolveCourseThumbnailImageUrl(course)}
                            className="w-full h-full object-cover"
                            muted
                            controls
                            loop
                            playsInline
                            preload="auto"
                            onPlay={() => setDemoPlaying(true)}
                            onPause={() => setDemoPlaying(false)}
                          />
                          {/* Invisible layer to catch clicks on iPad/Mobile while playing */}
                          {demoPlaying && (
                            <div
                              className="absolute inset-x-0 top-0 h-[80%] z-10 cursor-pointer"
                              onClick={startDemoWithSound}
                            />
                          )}
                          {!demoPlaying && (
                            <div
                              className="absolute inset-0 flex items-center justify-center transition-all duration-300 bg-black/20"
                              onClick={startDemoWithSound}
                            >
                              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-white/90 rounded-full flex items-center justify-center shadow-2xl transform group-hover:scale-110 transition-transform duration-300">
                                <Play className="w-8 h-8 sm:w-10 sm:h-10 text-black fill-black ml-1" />
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Footer: Desktop Only */}
                      {/* <div className="hidden md:flex w-full p-6 pt-0 justify-end">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setIsDemoOpen(false)}
                        className="h-10 px-6 bg-black/40 border-white/10 text-white hover:bg-white/5 rounded-lg"
                      >
                        Cancel
                      </Button>
                    </div> */}
                    </DialogContent>
                  </Dialog>
                </div>
                {/* <div className="w-16 md:w-20 h-1 bg-primary/20 rounded-full"></div> */}
              </div>

              <div className="space-y-4">
                <div
                  className={`text-base md:text-lg lg:text-xl text-muted-foreground leading-relaxed font-medium relative ${!expandedDescription
                    ? "max-h-[300px] overflow-hidden mask-gradient"
                    : ""
                    }`}
                >
                  {courseData.description &&
                    typeof courseData.description === "object" &&
                    "root" in courseData.description ? (
                    <RichText
                      content={courseData.description}
                      className="rich-text-content"
                    />
                  ) : typeof courseData.description === "string" ? (
                    courseData.description
                  ) : (
                    getDescriptionText(courseData.description)
                  )}

                  {!expandedDescription && (
                    <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-background to-transparent pointer-events-none" />
                  )}
                </div>

                <div className="flex justify-start">
                  <Button
                    variant="ghost"
                    onClick={() => setExpandedDescription(!expandedDescription)}
                    className="text-white hover:text-muted-foreground font-semibold p-0 h-auto hover:bg-transparent"
                  >
                    {expandedDescription ? (
                      <span className="flex items-center gap-2">
                        See Less <ChevronDown className="rotate-180 w-4 h-4" />
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        Read More <ChevronDown className="w-4 h-4" />
                      </span>
                    )}
                  </Button>
                </div>
              </div>
            </section>

            {/* Course Curriculum - Moved below Program Overview */}
            <CourseCurriculum 
              curriculum={course?.curriculum || []} 
              courseTitle={course?.title}
            />

            {(course.prerequisites?.length > 0 ||
              (course.instructor?.name &&
                course.instructor.name.trim() !== "")) && (
                <div className="grid lg:grid-cols-2 gap-6 md:gap-8 lg:gap-12 lg:mt-24">
                  {/* Prerequisites - Only show if course has prerequisites data */}
                  {course.prerequisites && course.prerequisites.length > 0 && (
                    <section className="space-y-4 md:space-y-6">
                      <div className="space-y-3 md:space-y-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 md:w-10 md:h-10 bg-accent rounded-lg flex items-center justify-center">
                            <Target className="w-4 h-4 md:w-5 md:h-5 text-secondary-foreground" />
                          </div>
                          <h2 className="text-2xl md:text-3xl font-bold text-secondary-foreground">
                            Prerequisites
                          </h2>
                        </div>
                        {/* <div className="w-12 md:w-16 h-1 bg-primary/20 rounded-full"></div> */}
                      </div>

                      <Card className="border-0 bg-card shadow-md min-h-0">
                        <CardContent className="px-4 md:px-6 py-5 md:py-7">
                          <div className="space-y-3 md:space-y-4">
                            {courseData.prerequisites.map((prereq, index) => (
                              <div
                                key={index}
                                className="flex items-start gap-3 md:gap-4 group"
                              >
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
                  {course.instructor?.name &&
                    course.instructor.name.trim() !== "" && (
                      <section className="space-y-4 md:space-y-6">
                        <div className="space-y-3 md:space-y-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg flex items-center justify-center">
                              <Users className="w-4 h-4 md:w-5 md:h-5 text-secondary-foreground" />
                            </div>
                            <h2 className="text-2xl md:text-3xl font-bold text-secondary-foreground">
                              Lead Instructor
                            </h2>
                          </div>
                          {/* <div className="w-12 md:w-16 h-1 bg-primary/20 rounded-full"></div> */}
                        </div>

                        <Card className="border-0 bg-card shadow-lg hover:shadow-xl transition-shadow min-h-0">
                          <CardContent className="px-4 md:px-6 py-5 md:py-7">
                            <div className="space-y-3 md:space-y-4">
                              <div className="flex items-start gap-3 md:gap-4">
                                {courseData.instructor.image ? (
                                  <div className="w-12 h-12 md:w-16 md:h-16 relative flex-shrink-0">
                                    <Image
                                      src={courseData.instructor.image}
                                      alt={
                                        courseData.instructor.name || "Instructor"
                                      }
                                      className="rounded-lg object-cover"
                                      fill
                                      onError={(e) => {
                                        (
                                          e.target as HTMLImageElement
                                        ).src = `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/Group%202-73c62c947720.webp`;
                                      }}
                                    />
                                  </div>
                                ) : null}
                                <div
                                  className={`w-12 h-12 md:w-16 md:h-16 bg-accent/80 rounded-lg flex items-center justify-center shadow-lg flex-shrink-0 ${courseData.instructor.image ? "hidden" : ""
                                    }`}
                                >
                                  <Users className="w-6 h-6 md:w-8 md:h-8 text-secondary-foreground" />
                                </div>
                                <div className="space-y-1 md:space-y-1.5">
                                  <h3 className="font-bold text-xl md:text-2xl text-secondary-foreground">
                                    {courseData.instructor.name}
                                  </h3>
                                  {courseData.instructor.title && (
                                    <p className="text-muted-foreground font-medium text-sm md:text-base">
                                      {courseData.instructor.title}
                                    </p>
                                  )}
                                </div>
                              </div>

                              <div className="space-y-2">
                                {courseData.instructor.experience && (
                                  <div className="flex items-center gap-3 md:gap-4 p-2 md:p-3 rounded-lg">
                                    <div className="w-6 h-6 md:w-7 md:h-7 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                                      <Award className="w-3 h-3 md:w-4 md:h-4 text-primary" />
                                    </div>
                                    <span className="text-muted-foreground font-medium text-sm md:text-base">
                                      {courseData.instructor.experience}
                                    </span>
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

        <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
          <DialogContent className="w-[95vw] md:max-w-4xl h-auto p-0 border-0 md:border md:border-white/10 bg-black md:bg-[#0F0F11] rounded-xl md:rounded-2xl shadow-2xl overflow-hidden flex flex-col">
            {/* Close Button */}
            <button
              onClick={() => setIsPreviewOpen(false)}
              className="absolute right-3 top-3 z-[70] text-white/50 hover:text-white transition-all p-2 bg-black/40 hover:bg-black/60 rounded-full backdrop-blur-md border border-white/5"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header: Desktop Only */}
            <div className="hidden md:block w-full p-6 pb-2">
              <h3 className="text-xl font-bold text-white">Course Preview</h3>
              <p className="text-sm text-gray-400 mt-1">{course.title}</p>
            </div>

            {/* Video Container - No gaps on mobile */}
            <div className="w-full flex-1 flex items-center justify-center px-0 md:px-8 py-0 md:pb-4 bg-black">
              <div className="relative group cursor-pointer w-full aspect-video md:rounded-xl overflow-hidden bg-black border-0 md:border md:border-white/5">
                <video
                  ref={previewVideoRef}
                  src={resolveCourseImageUrl(course)}
                  poster={resolveCourseThumbnailImageUrl(course)}
                  className="w-full h-full object-cover"
                  muted
                  controls
                  loop
                  playsInline
                  preload="auto"
                  onPlay={() => setPreviewPlaying(true)}
                  onPause={() => setPreviewPlaying(false)}
                />
                {/* Invisible layer to catch clicks on iPad/Mobile while playing */}
                {previewPlaying && (
                  <div
                    className="absolute inset-x-0 top-0 h-[80%] z-10 cursor-pointer"
                    onClick={startPreviewWithSound}
                  />
                )}
                {!previewPlaying && (
                  <div
                    className="absolute inset-0 flex items-center justify-center transition-all duration-300 bg-black/20"
                    onClick={startPreviewWithSound}
                  >
                    <div className="w-16 h-16 sm:w-20 sm:h-20 bg-white/90 rounded-full flex items-center justify-center shadow-2xl transform group-hover:scale-110 transition-transform duration-300">
                      <Play className="w-8 h-8 sm:w-10 sm:h-10 text-black fill-black ml-1" />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Footer: Desktop Only */}
            {/* <div className="hidden md:flex w-full p-6 pt-0 justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsPreviewOpen(false)}
              className="h-10 px-6 bg-black/40 border-white/10 text-white hover:bg-white/5 rounded-lg"
            >
              Cancel
            </Button>
          </div> */}
          </DialogContent>
        </Dialog>


        {/* Workshop Schedule */}
        {course.isWorkshop && !!course.workshopSchedules?.length && (
          <div className="space-y-6 w-full max-w-2xl mx-auto">
            <h3 className="text-2xl font-bold text-secondary-foreground">
              Workshop Schedule
            </h3>
            <div className="grid gap-4 md:grid-cols-2">
              {course.workshopSchedules.map((workshop) => (
                <Card key={workshop.id} className="p-6 min-h-0">
                  <CardContent className="space-y-4 p-0">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Date</p>
                        <p className="font-medium">
                          {new Date(workshop.startDate).toLocaleDateString()}{" "}
                          - {new Date(workshop.endDate).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-muted-foreground">Time</p>
                        <p className="font-medium">
                          {workshop.startTime} - {workshop.endTime} (
                          {workshop.timezone})
                        </p>
                      </div>
                    </div>
                    <div className="pt-2 border-t">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">
                          {workshop.availableSeats} of {workshop.totalSeats}{" "}
                          seats available
                        </span>
                        <span
                          className={`px-2 py-1 text-xs rounded-full ${workshop.availableSeats > 5
                            ? "bg-green-100 text-green-800"
                            : workshop.availableSeats > 0
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-red-100 text-red-800"
                            }`}
                        >
                          {workshop.availableSeats > 5
                            ? "Plenty of seats"
                            : workshop.availableSeats > 0
                              ? "Limited seats"
                              : "Fully booked"}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>

    </>
  );
}