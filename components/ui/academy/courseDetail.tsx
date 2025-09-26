"use client";

import { Card, CardContent } from "@/components/ui/card"
import { Clock, Monitor, Globe, CheckCircle, Users, Award, BookOpen, Target, TrendingUp } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { useState, useEffect } from "react"

interface CourseDetailProps {
  params: {
    slug: string;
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

// Configuration for fallback data and other constants
const COURSE_CONFIG = {
  fallbackData: {
    subtitle: process.env.NEXT_PUBLIC_COURSE_DEFAULT_SUBTITLE || "Comprehensive course to advance your skills",
    duration: process.env.NEXT_PUBLIC_COURSE_DEFAULT_DURATION || "Self-paced",
    mode: process.env.NEXT_PUBLIC_COURSE_DEFAULT_MODE || "Online Course",
    countries: process.env.NEXT_PUBLIC_COURSE_DEFAULT_COUNTRIES || "Global Access",
    startDate: process.env.NEXT_PUBLIC_COURSE_DEFAULT_START_DATE || "Available Now",
    startTime: process.env.NEXT_PUBLIC_COURSE_DEFAULT_START_TIME || "Anytime",
    levels: process.env.NEXT_PUBLIC_COURSE_DEFAULT_LEVELS || "ALL LEVELS • ONLINE",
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
      experience: process.env.NEXT_PUBLIC_DEFAULT_INSTRUCTOR_EXPERIENCE || "5+ years of experience",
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
    const first = (course as any)?.attachment?.[0];
    if (first) {
      if (typeof first === 'string') return first;
      if (typeof first === 'object') {
        if ((first as any).url) return (first as any).url as string;
        const img = (first as any).image;
        if (img && typeof img === 'object' && (img as any).url) return (img as any).url as string;
      }
    }
    if (typeof (course as any)?.image === 'string') return (course as any).image as string;
  } catch {}
  return '/img/workshop-default.png';
};

export default function CourseDetail({ params, initialCourse = null }: CourseDetailProps) {
  const [course, setCourse] = useState<Course | null>(initialCourse);
  const [loading, setLoading] = useState(!initialCourse);
  const [openDialog, setOpenDialog] = useState(false)
  const [dialogType, setDialogType] = useState<"apply" | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({ name: "", email: "", mobile: "" })

  useEffect(() => {
    // Only fetch if we don't have initial data or if the slug changes
    if (!initialCourse || (course && course.slug !== params.slug)) {
      fetchCourseDetails();
    }
  }, [params.slug, initialCourse]);

  const fetchCourseDetails = async () => {
    try {
      setLoading(true);
      console.log('Fetching course with slug/id:', params.slug);
      
      // First try to fetch by ID or slug
      const response = await fetch(`${api.baseUrl}${api.endpoints.courses}?slug=${params.slug}`);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Failed to fetch course. Status:', response.status, 'Response:', errorText);
        throw new Error(`Failed to fetch course: ${response.status} ${response.statusText}`);
      }
      
      const result = await response.json();
      console.log('API Response:', JSON.stringify(result, null, 2));
      
      // Handle the response structure - the API returns { docs: [...] } for queries
      let courseData;
      if (result.docs && Array.isArray(result.docs) && result.docs.length > 0) {
        // Handle array response from find() query
        courseData = result.docs[0];
      } else if (result.id) {
        // Handle direct object response from findByID()
        courseData = result;
      } else if (result.data && Array.isArray(result.data) && result.data.length > 0) {
        // Fallback to data array if present
        courseData = result.data[0];
      } else {
        console.warn('No course data found in response');
        console.warn('Response structure:', Object.keys(result));
      }
      
      if (courseData) {
        setCourse(courseData);
      } else {
        console.error("Course not found");
        setCourse(null);
      }
    } catch (error) {
      console.error("Error fetching course:", error);
      setCourse(null);
    } finally {
      setLoading(false);
    }
  };

  // Helper function to get description text
  const getDescriptionText = (description: string | any[] | undefined) => {
    if (!description) return fallbackData.subtitle;
    
    if (Array.isArray(description)) {
      return description
        .map(block => 
          block.children?.map((child: any) => child.text).join('') || ''
        )
        .join(' ');
    }
    
    if (typeof description === 'string') {
      return description;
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)

    try {
      if (dialogType === "apply") {
        if (course?.isFree || (course?.cost ?? 0) === 0) {
          // Free course: create order (marks paid), email PDF, immediate download
          const response = await fetch(`/api/courses/create-order/${course?.id}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: form.name, email: form.email, phone: form.mobile }),
          });
          const result = await response.json();
          if (!response.ok || !result.success) {
            alert(result.error || "Failed to enroll. Please try again.");
            return;
          }
          const coverUrl = encodeURIComponent(resolveCourseImageUrl(course));
          const titleParam = encodeURIComponent(course.title || 'Course');
          const nextUrl = `/academy/course-success?orderId=${result.order?.id}${result.pdfUrl ? `&pdfUrl=${encodeURIComponent(result.pdfUrl)}` : ''}&title=${titleParam}&cover=${coverUrl}`;
          window.location.href = nextUrl;
          return;
        }

        // Paid course: redirect to checkout; order will be created during payment init
        const params = new URLSearchParams({
          type: 'course',
          packageId: course?.id || '',
          packageName: course?.title || 'Course',
          packageAmount: String(course?.cost || 0),
          userName: form.name,
          userEmail: form.email,
          userPhone: form.mobile,
        });
        window.location.href = `/checkout?${params.toString()}`;
      }
    } catch (error) {
      console.error("Error during course enrollment:", error);
      alert("An error occurred. Please try again.");
    } finally {
      setForm({ name: "", email: "", mobile: "" });
      setSubmitting(false)
      setOpenDialog(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-2xl mx-auto p-8 space-y-8">
          <Skeleton className="h-12 w-3/4" />
          <Skeleton className="h-6 w-full" />
          <div className="flex gap-4">
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-10 w-32" />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-40 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-bold">Course Not Found</h1>
          <p className="text-muted-foreground">The course you&apos;re looking for doesn&apos;t exist.</p>
          <Button asChild>
            <a href="/academy">Back to Academy</a>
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
    description: getDescriptionText(course.description),
    duration: formatDuration(course.time),
    levels: course.level ? `${course.level.toUpperCase()} • ONLINE` : fallbackData.levels,
    whatYouLearn: course.whatYouWillLearn?.map(item => item.point) || fallbackData.whatYouLearn,
    prerequisites: course.prerequisites?.map(item => item.point) || fallbackData.prerequisites,
    instructor: {
      name: course.instructor?.name || fallbackData.instructor.name,
      title: fallbackData.instructor.title,
      experience: fallbackData.instructor.experience,
      background: course.instructor?.bio || fallbackData.instructor.background
    }
  };

  return (
    <>
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="w-full max-w-4xl mx-auto text-center space-y-8">
          {/* Course Hero Image (like Workshop) */}
          <div className="relative w-full h-64 sm:h-80 md:h-96 rounded-2xl overflow-hidden shadow-2xl">
            <img
              src={resolveCourseImageUrl(course)}
              alt={courseData.title}
              className="w-full h-full object-cover"
              onError={(e) => { (e.target as HTMLImageElement).src = '/img/workshop-default.png'; }}
            />
            {/* Gradient overlay for readability */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />

            {/* Price/Free Badge */}
            <div className="absolute top-4 right-4">
              <div className="bg-green-500 text-white text-sm font-bold px-3 py-1.5 rounded-full shadow-lg">
                {(course?.isFree || (course?.cost ?? 0) === 0) ? 'FREE' : `₹${course?.cost}`}
              </div>
            </div>

            {/* Level / Featured */}
            <div className="absolute top-4 left-4 flex gap-2">
              {course?.level && (
                <div className="bg-black/80 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1.5 rounded-full border border-white/20">
                  {course.level.toUpperCase()} • ONLINE
                </div>
              )}
            </div>
          </div>
          {/* Badge */}
          <Badge
            variant="secondary"
            className="bg-accent hover:bg-accent/80 border-border px-4 py-2 text-sm font-medium rounded-full"
          >
            {courseData.levels}
          </Badge>

          {/* Main Heading */}
          <div className="space-y-4">
            <h1 className="text-4xl md:text-5xl font-bold text-secondary-foreground leading-tight">
              {courseData.title}
            </h1>
            <p className="text-muted-foreground text-lg">{courseData.subtitle}</p>
          </div>

          {/* Feature Icons */}
          <div className="flex flex-col md:flex-row items-center justify-center gap-8 md:gap-12">
            <div className="flex items-center gap-3 text-secondary-foreground/90">
              <Clock className="w-5 h-5 text-secondary-foreground" />
              <span className="text-lg">{courseData.duration}</span>
            </div>
            <div className="flex items-center gap-3 text-secondary-foreground/90">
              <Monitor className="w-5 h-5 text-secondary-foreground" />
              <span className="text-lg">{courseData.mode}</span>
            </div>
            <div className="flex items-center gap-3 text-secondary-foreground/90">
              <Globe className="w-5 h-5 text-secondary-foreground" />
              <span className="text-lg">{courseData.countries}</span>
            </div>
          </div>

          {/* Workshop Schedule */}
          {course.isWorkshop && !!course.workshopSchedules?.length && (
            <div className="space-y-6 w-full max-w-2xl mx-auto">
              <h3 className="text-2xl font-bold text-secondary-foreground">Workshop Schedule</h3>
              <div className="grid gap-4 md:grid-cols-2">
                {course.workshopSchedules.map((workshop) => (
                  <Card key={workshop.id} className="p-6">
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
          
          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button
              size="lg"
              variant="default"
              className="font-semibold px-8 py-3 rounded-lg text-lg min-w-[160px]"
              onClick={() => {
                setDialogType("apply")
                setOpenDialog(true)
              }}
            >
              {(course.isFree || (course.cost ?? 0) === 0) ? 'Get Free Course' : `Enroll Now - ₹${course.cost}`}
            </Button>
          </div>
        </div>
      </div>

      {/* Dialogs */}
      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {dialogType === "apply" ? "Enroll for this Course" : ""}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="mobile">Mobile</Label>
              <Input
                id="mobile"
                type="tel"
                required
                value={form.mobile}
                onChange={(e) => setForm({ ...form, mobile: e.target.value })}
              />
            </div>

            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? "Submitting..." : "Submit"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <div className="min-h-screen bg-background">
        {/* Course Details Section */}
        <div className="max-w-7xl mx-auto px-4 py-20 space-y-20">
          {/* Program Overview */}
          <section className="text-left space-y-8">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-primary" />
                </div>
                <h2 className="text-4xl font-bold text-secondary-foreground">Program Overview</h2>
              </div>
              <div className="w-20 h-1 bg-primary rounded-full"></div>
            </div>
            <p className="text-xl text-muted-foreground max-w-5xl leading-relaxed font-medium">{courseData.description}</p>
          </section>

          {/* What You'll Learn */}
          <section className="space-y-10">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-green-600" />
                </div>
                <h2 className="text-4xl font-bold text-secondary-foreground">What You&apos;ll Learn</h2>
              </div>
              <div className="w-20 h-1 bg-green-500 rounded-full"></div>
            </div>

            <Card className="border-0 bg-gradient-to-br from-card/80 to-card/40 shadow-lg">
              <CardContent className="p-10">
                <div className="grid md:grid-cols-2 gap-8 gap-x-20">
                  {courseData.whatYouLearn.map((item, index) => (
                    <div key={index} className="flex items-start gap-4 group">
                      <div className="w-8 h-8 bg-green-500/10 rounded-full flex items-center justify-center flex-shrink-0 group-hover:bg-green-500/20 transition-colors">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      </div>
                      <p className="text-muted-foreground leading-relaxed font-medium text-lg group-hover:text-foreground transition-colors">
                        {item}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </section>

          <div className="grid lg:grid-cols-2 gap-20">
            {/* Prerequisites */}
            <section className="space-y-8">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-accent rounded-lg flex items-center justify-center">
                    <Target className="w-5 h-5 text-secondary-foreground" />
                  </div>
                  <h2 className="text-3xl font-bold text-secondary-foreground">Prerequisites</h2>
                </div>
                <div className="w-16 h-1 bg-accent/80 rounded-full"></div>
              </div>

              <Card className="border-0 bg-card shadow-md">
                <CardContent className="p-8">
                  <div className="space-y-6">
                    {courseData.prerequisites.map((prereq, index) => (
                      <div key={index} className="flex items-start gap-4 group">
                        <div className="w-8 h-8 bg-accent/80 rounded-full flex items-center justify-center flex-shrink-0 group-hover:bg-accent transition-colors">
                          <Target className="w-4 h-4 text-secondary-foreground" />
                        </div>
                        <p className="text-muted-foreground leading-relaxed font-medium text-lg group-hover:text-foreground transition-colors">
                          {prereq}
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </section>

            {/* Instructor */}
            <section className="space-y-8">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center">
                    <Users className="w-5 h-5 text-primary" />
                  </div>
                  <h2 className="text-3xl font-bold text-secondary-foreground">Lead Instructor</h2>
                </div>
                <div className="w-16 h-1 bg-primary rounded-full"></div>
              </div>

              <Card className="border-0 bg-card shadow-lg hover:shadow-xl transition-shadow">
                <CardContent className="p-8">
                  <div className="space-y-6">
                    <div className="flex items-start gap-6">
                      <div className="w-16 h-16 bg-accent/80 rounded-xl flex items-center justify-center shadow-lg">
                        <Users className="w-8 h-8 text-secondary-foreground" />
                      </div>
                      <div className="space-y-2">
                        <h3 className="font-bold text-2xl text-secondary-foreground">{courseData.instructor.name}</h3>
                        <p className="text-muted-foreground font-medium text-lg">{courseData.instructor.title}</p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center gap-4 p-4 rounded-lg">
                        <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                          <Award className="w-4 h-4 text-primary" />
                        </div>
                        <span className="text-muted-foreground font-medium">{courseData.instructor.experience}</span>
                      </div>

                      <div className="flex items-start gap-4 p-4 rounded-lg">
                        <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                          <Clock className="w-4 h-4 text-primary" />
                        </div>
                        <p className="text-muted-foreground leading-relaxed font-medium">
                          {courseData.instructor.background}
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </section>
          </div>
        </div>
      </div>
    </>
  )
}