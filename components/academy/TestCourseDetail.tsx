"use client";

import { Card, CardContent } from "@/components/ui/card"
import { Clock, Monitor, Globe, CheckCircle, Users, Award, BookOpen, Target, TrendingUp, ChevronDown, PlayCircleIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
// Removed unused dialog imports since we're using CourseEnrollmentModal
import { Skeleton } from "@/components/ui/skeleton"
import { useState, useEffect, useRef } from "react"
import { validateCourseAccess, validateCustomerDetails } from "@/lib/academy-validation"
import CourseEnrollmentModal from "./CourseEnrollmentModal"
import Image from "next/image";
import RichText from "@/components/RichText";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger, } from "@/components/ui/tabs";
import { Play } from "lucide-react";
import { X } from "lucide-react";
import Link from "next/link";
// import { Icon } from "@radix-ui/react-select";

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
    demoVideo?: string | { url?: string };  // Add thumbnail field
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
    } catch { }
    return `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/Group%202-73c62c947720.webp`;
};
const resolveCourseDemoVideoUrl = (course?: Course | null): string => {
    try {
        // Use thumbnail if available
        const demoVideo = (course as any)?.demoVideo;
        if (demoVideo) {
            if (typeof demoVideo === 'string') return demoVideo;
            if (typeof demoVideo === 'object' && demoVideo.url) return demoVideo.url as string;
        }
    } catch { }
    return `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/Group%202-73c62c947720.webp`;
};

export default function TestCourseDetail({ params, initialCourse = null }: CourseDetailProps) {
    const [course, setCourse] = useState<Course | null>(initialCourse);
    const [loading, setLoading] = useState(!initialCourse);
    const [modalOpen, setModalOpen] = useState(false);
    const [expandedDescription, setExpandedDescription] = useState(false);
    const [show, setShow] = useState(false);
    const [playVideo, setPlayVideo] = useState(false);

    const videoRef = useRef<HTMLVideoElement | null>(null);
    const cardRef = useRef<HTMLDivElement | null>(null);



    const handleMouseEnter = () => {
        console.log("enter");

        videoRef.current?.play();
        setPlayVideo(true);
    };

    const handleMouseLeave = () => {
        console.log("leave");
        if (videoRef.current) {
            videoRef.current.pause();
            setPlayVideo(false);
            // videoRef.current.currentTime = 0; // Optional reset
        }
    };

    useEffect(() => {
        // Only fetch if we don't have initial data or if the course ID changes
        if (!initialCourse || (course && course.id !== params.courseId)) {
            fetchCourseDetails();
        }
    }, [params.courseId, initialCourse]);

    // useEffect(() => {
    //     const handleScroll = () => {
    //         console.log(window.scrollY);
    //         if (window.scrollY > 1500) {
    //             setShow(false);
    //             return;
    //         } else {
    //             setShow(window.scrollY > 500);
    //         }
    //     };
    //     window.addEventListener("scroll", handleScroll);
    //     return () => window.removeEventListener("scroll", handleScroll);
    // }, []);

    useEffect(() => {
        const handleScroll = () => {
            const scrollY = window.scrollY;
            const windowHeight = window.innerHeight;
            const documentHeight = document.documentElement.scrollHeight;

            const cardHeight = cardRef.current?.offsetHeight || 0;

            const maxVisibleScroll =
                documentHeight - windowHeight - 900;
            console.log(maxVisibleScroll, "cardHeight???????", window.scrollY);

            if (scrollY > 500 && scrollY < maxVisibleScroll) {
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
    console.log(course, '?????????');

    const [isPreviewOpen, setIsPreviewOpen] = useState(false);
    const [isDemoOpen, setIsDemoOpen] = useState(false);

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
            <div className="lg:flex bg-background flex flex-col lg:flex-row justify-center">

                <div className={`order-1 lg:order-2 px-4 sm:px-6 sm:pt-20 md:pt-36  lg:pt-36 `}>
                    {/* <div className={`max-w-xl w-[410px] hidden lg:flex ${show ? "opacity-100 visible" : "opacity-0 hidden"}`}>.</div> */}
                    <div className={`w-full max-w-xl mx-auto text-center space-y-4 md:space-y-6 ${show ? "opacity-0 " : "opacity-100 block"}`}>

                        <div className="relative w-full aspect-video rounded-t-2xl overflow-hidden shadow-2xl shadow-[0px_0px_35px_rgba(138,136,255,0.25)]">
                            <video
                                ref={videoRef}
                                src={resolveCourseImageUrl(course)}
                                className="w-full h-full object-cover"
                                muted
                                loop
                                onMouseEnter={() => handleMouseEnter()}
                                onMouseLeave={() => handleMouseLeave()}
                                onError={(e) => {
                                    (e.target as HTMLVideoElement).src =
                                        `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/fallback.webp`;
                                }}
                            />
                            <div className="absolute inset-0 bg-black/50" />

                            {/* Play Button */}
                            <button
                                onMouseEnter={() => handleMouseEnter()}
                                onMouseLeave={() => handleMouseLeave()}
                                onClick={() => setIsPreviewOpen(true)}
                                className="absolute inset-0 flex items-center justify-center"
                            >
                                {!playVideo && <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-xl">
                                    <Play className="w-8 h-8 text-black" />
                                </div>}
                            </button>

                            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white text-sm font-semibold">
                                Preview this course
                            </div>


                            <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen} >
                                <DialogContent className=" max-w-[95vw] sm:max-w-[90vw] lg:max-w-4xl max-h-[90vh] overflow-y-auto p-2 gap-0 ">
                                    <button
                                        onClick={() => setIsPreviewOpen(false)}
                                        className="absolute right-4 top-4 z-50 rounded-full p-2 bg-background/80 backdrop-blur-sm border border-border hover:bg-accent transition-all duration-200 group"
                                        aria-label="Close"
                                    >
                                        <X className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                                    </button>
                                    <DialogHeader>
                                        <DialogTitle className="">
                                            Course Preview
                                        </DialogTitle>
                                        <DialogDescription>
                                            <div className="space-y-2 mt-2 mb-2">
                                                <p className="font-semibold">{course.title}</p>
                                            </div>
                                        </DialogDescription>

                                    </DialogHeader>

                                    <div>

                                        <video
                                            src={resolveCourseImageUrl(course)}
                                            className="w-full h-full object-cover"
                                            autoPlay
                                            muted
                                            controls
                                            loop
                                            playsInline
                                            preload="auto"
                                            onError={(e) => {
                                                (e.target as HTMLImageElement).src = `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/Group%202-73c62c947720.webp`;
                                            }}
                                        />
                                    </div>

                                    <DialogFooter className="flex-col sm:flex-row gap-2 sm:gap-0">
                                        <Button
                                            type="button"
                                            variant="outline"

                                            onClick={() => setIsPreviewOpen(false)}
                                            className="w-full sm:w-auto"
                                        >
                                            Cancel
                                        </Button>

                                    </DialogFooter>
                                </DialogContent>


                            </Dialog>

                        </div>

                    </div>
                    <div className={`w-full max-w-xl mx-auto space-y-4 md:space-y-6 ${show ? "opacity-0" : "opacity-100"}`}>
                        <div className="bg-[#0F0F11]/40 backdrop-blur-xl shadow-[0px_0px_35px_rgba(138,136,255,0.25)] 
                          rounded-b-2xl p-8 border border-white/10 w-full max-w-xl  ">
                            {/* Price Row */}
                            <div className="flex items-center gap-3">
                                <h2 className="text-4xl font-extrabold text-white">₹{course.cost}</h2>
                                <span className="text-xl text-gray-400 line-through">₹700</span>
                            </div>

                            <h3 className="text-lg font-semibold text-white mt-4">This Course Includes :</h3>

                            <ul className="mt-4 space-y-3 text-gray-300 text-sm">
                                <li className="flex items-center gap-2">
                                    <CheckCircle className="w-4 h-4 text-green-500" /> No Pre-requisite Required
                                </li>
                                <li className="flex items-center gap-2">
                                    <CheckCircle className="w-4 h-4 text-green-500" /> 170+ hours On-Demand Video
                                </li>
                                <li className="flex items-center gap-2">
                                    <CheckCircle className="w-4 h-4 text-green-500" /> 400+ AI Questions (asked by Top Companies)
                                </li>
                            </ul>

                            <Button
                                variant="gradient"
                                size="lg"
                                className="w-full mt-6 py-4 font-semibold text-lg rounded-xl hover:scale-105 transition-all duration-300 shadow-lg cursor-pointer "
                                onClick={() => setModalOpen(true)}
                            >
                                {(course.isFree || (course.cost ?? 0) === 0) ? 'Get Free Course' : `Buy Now - ₹ ${course.cost}`}
                            </Button>

                        </div>
                    </div>
                    {show && <div ref={cardRef} className={`max-w-xl hidden lg:block fixed top-28 left-[74%] ${show ? "opacity-100 visible" : "opacity-0 hidden cursor-pointer"}`}>
                        <div className="bg-[#0F0F11]/40 backdrop-blur-xl shadow-[0px_0px_35px_rgba(138,136,255,0.25)] 
                          rounded-2xl p-8 border border-white/10 w-full max-w-xl  ">
                            {/* Price Row */}
                            <div className="flex items-center gap-3">
                                <h2 className="text-4xl font-extrabold text-white">₹{course.cost}</h2>
                                <span className="text-xl text-gray-400 line-through">₹700</span>
                            </div>

                            <h3 className="text-lg font-semibold text-white mt-4">This Course Includes :</h3>

                            <ul className="mt-4 space-y-3 text-gray-300 text-sm">
                                <li className="flex items-center gap-2">
                                    <CheckCircle className="w-4 h-4 text-green-500" /> No Pre-requisite Required
                                </li>
                                <li className="flex items-center gap-2">
                                    <CheckCircle className="w-4 h-4 text-green-500" /> 170+ hours On-Demand Video
                                </li>
                                <li className="flex items-center gap-2">
                                    <CheckCircle className="w-4 h-4 text-green-500" /> 400+ AI Questions (asked by Top Companies)
                                </li>
                            </ul>

                            <Button
                                variant="default"
                                size="lg"
                                className="w-full mt-6 py-4 font-semibold text-lg rounded-xl hover:scale-105 transition-all duration-300 shadow-lg corsor-pointer"
                                onClick={() => setModalOpen(true)}
                            >
                                {(course.isFree || (course.cost ?? 0) === 0) ? 'Get Free Course' : `Buy Now - ₹ ${course.cost}`}
                            </Button>

                        </div>
                    </div>}
                </div>
                <div className="lg:order-1 order-2 px-4 sm:px-6 sm:pt-20 md:pt-36  lg:pt-36 overflow-y-auto">

                    <div className=" px-2">

                        {/* Title & Subtitle */}
                        <div className="text-center space-y-3 md:space-y-3">
                            <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-secondary-foreground leading-tight tracking-tight">
                                {courseData.title}
                            </h1>
                            <p className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto">
                                {courseData.subtitle}
                            </p>
                        </div>

                        {/* Feature Icons */}
                        <div className="bg-muted/30 rounded-lg  md:p-6 shadow-inner w-full max-w-3xl mx-auto">
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-5 text-center">

                                <div className="flex flex-col items-center gap-1.5">
                                    <Clock className="w-5 h-5 text-white" />
                                    <span className="text-xs sm:text-sm md:text-sm text-secondary-foreground/90">
                                        {courseData.duration}
                                    </span>
                                </div>

                                <div className="flex flex-col items-center gap-1.5">
                                    <Globe className="w-5 h-5 text-white" />
                                    <span className="text-xs sm:text-sm md:text-sm text-secondary-foreground/90">
                                        {courseData.countries}
                                    </span>
                                </div>

                                <div className="flex flex-col items-center gap-1.5">
                                    <Users className="w-5 h-5 text-white" />
                                    <span className="text-xs sm:text-sm md:text-sm text-secondary-foreground/90">
                                        12,000+ Students
                                    </span>
                                </div>

                                <div className="flex flex-col items-center gap-1.5">
                                    <Award className="w-5 h-5 text-white" />
                                    <span className="text-xs sm:text-sm md:text-sm text-secondary-foreground/90">
                                        Certificate Included
                                    </span>
                                </div>

                            </div>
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
                                                    <span className={`px-2 py-1 text-xs rounded-full ${workshop.availableSeats > 5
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
                    <div className="sticky hidden lg:block bottom-0 left-0 right-0 bg-background/95 backdrop-blur-sm border-t border-border p-4 sm:relative sm:bg-transparent sm:backdrop-blur-none sm:border-0 sm:p-0 z-40">
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-[1400px] mx-auto">
                            <Button
                                size="lg"
                                variant="gradient"
                                className="font-semibold px-6 py-3 sm:px-8 sm:py-4 rounded-xl text-sm sm:text-base md:text-lg min-w-[200px] w-full sm:w-auto hover:scale-105 transition-all duration-300 shadow-lg"
                                onClick={() => setModalOpen(true)}
                            >
                                {/* {(course.isFree || (course.cost ?? 0) === 0) ? 'Get Free Course' : `Enroll Now - ₹ ${course.cost}`} */}
                                {(course.isFree || (course.cost ?? 0) === 0) ? 'Get Free Course' : `Enroll Now `}
                            </Button>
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



                    {/* Course Details Section */}
                    <div className="max-w-[1400px] mx-auto px-3 sm:px-6 pt-4 sm:pt-12 md:pt-20 pb-6 sm:pb-8 md:pb-12 space-y-6 sm:space-y-8 md:space-y-10">
                        {/* Program Overview */}
                        <section className="text-left space-y-4 md:space-y-6">
                            <div className="space-y-3 md:space-y-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 md:w-10 md:h-10 bg-white/10 rounded-lg flex items-center justify-center">
                                            <BookOpen className="w-4 h-4 md:w-5 md:h-5 text-white" />
                                        </div>
                                        <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-white">
                                            Program Overview
                                        </h2>
                                    </div>

                                    {/* <div className="w-8 h-8 md:w-10 md:h-10 bg-white/10 rounded-lg flex items-center justify-center">
                                        <BookOpen className="w-4 h-4 md:w-5 md:h-5 text-white" />
                                    </div>
                                    <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-white">Program Overview</h2> */}

                                    <Button
                                        // size="sm"
                                        // variant="gradient"
                                        // className="font-semibold px-6 py-3 sm:px-8 sm:py-4 rounded-xl text-sm sm:text-base md:text-lg min-w-[200px] w-full sm:w-auto hover:scale-105 transition-all duration-300 shadow-lg"
                                        variant="ghost"
                                        onClick={() => setIsDemoOpen(true)}
                                        className="text-white hover:text-primary/80  font-semibold pl-9 h-auto hover:bg-transparent"
                                    >
                                        {/* <use xlink:href="#icon-play"></use> */}
                                        {/* <Play className="w-2 h-3 text-black" /> */}
                                        <PlayCircleIcon className="w-3 h-3 text-black m-1 " />

                                        <span className="text-white text-sm  hover:text-primary/100 ">
                                            Demo Video</span>
                                    </Button>

                                    <Dialog open={isDemoOpen} onOpenChange={setIsDemoOpen} >
                                        <DialogContent className=" max-w-[95vw] sm:max-w-[90vw] lg:max-w-4xl max-h-[90vh] overflow-y-auto p-2 gap-0 ">
                                            <button
                                                onClick={() => setIsDemoOpen(false)}
                                                className="absolute right-4 top-4 z-50 rounded-full p-2 bg-background/80 backdrop-blur-sm border border-border hover:bg-accent transition-all duration-200 group"
                                                aria-label="Close"
                                            >
                                                <X className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                                            </button>
                                            <DialogHeader>
                                                <DialogTitle className="">
                                                    Course Preview
                                                </DialogTitle>
                                                <DialogDescription>
                                                    <div className="space-y-2 mt-2">
                                                        <p className="font-semibold">{course.title}</p>
                                                    </div>
                                                </DialogDescription>
                                            </DialogHeader>

                                            <div>

                                                <video
                                                    src={resolveCourseDemoVideoUrl(course)}
                                                    className="w-full h-full object-cover"
                                                    autoPlay
                                                    muted
                                                    controls
                                                    loop
                                                    playsInline
                                                    preload="auto"
                                                    onError={(e) => {
                                                        (e.target as HTMLImageElement).src = `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/Group%202-73c62c947720.webp`;
                                                    }}
                                                />
                                            </div>

                                            <DialogFooter className="flex-col sm:flex-row gap-2 sm:gap-0">
                                                <Button
                                                    type="button"
                                                    variant="outline"

                                                    onClick={() => setIsDemoOpen(false)}
                                                    className="w-full sm:w-auto"
                                                >
                                                    Cancel
                                                </Button>

                                            </DialogFooter>
                                        </DialogContent>
                                    </Dialog>

                                </div>
                                <div className="w-16 md:w-20 h-1 bg-primary/20 rounded-full"></div>
                            </div>

                            <div className="space-y-4">
                                <div className={`text-base md:text-lg lg:text-xl text-muted-foreground leading-relaxed font-medium relative ${!expandedDescription ? "max-h-[300px] overflow-hidden mask-gradient" : ""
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
                                        className="text-white hover:text-primary/80 font-semibold p-0 h-auto hover:bg-transparent"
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
                                        <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-white">What You'll Learn</h2>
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
                                                <h2 className="text-2xl md:text-3xl font-bold text-white">Prerequisites</h2>
                                            </div>
                                            <div className="w-12 md:w-16 h-1 bg-primary/20 rounded-full"></div>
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
                                                    <Users className="w-4 h-4 md:w-5 md:h-5 text-secondary-foreground" />
                                                </div>
                                                <h2 className="text-2xl md:text-3xl font-bold text-white">Lead Instructor</h2>
                                            </div>
                                            <div className="w-12 md:w-16 h-1 bg-primary/20 rounded-full"></div>
                                        </div>

                                        <Card className="border-0 bg-card shadow-lg hover:shadow-xl transition-shadow min-h-0">
                                            <CardContent className="px-4 md:px-6 py-5 md:py-7">
                                                <div className="space-y-3 md:space-y-4">
                                                    <div className="flex items-start gap-3 md:gap-4">
                                                        {courseData.instructor.image ? (
                                                            <Image
                                                                src={courseData.instructor.image}
                                                                alt={courseData.instructor.image}
                                                                className="!w-12 !h-12 !relative"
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

            </div >
        </>
    )
}
