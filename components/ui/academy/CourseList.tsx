"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Clock, BookOpen, User, Download, ChevronRight } from "lucide-react";
import CourseEnrollmentModal from "./CourseEnrollmentModal";

interface Course {
  id: string;
  title: string;
  shortDescription: string;
  description: any;
  cost: number;
  isFree: boolean;
  level: string;
  slug: string;
  isFeatured: boolean;
  attachment: any[];
  time: string;
  type: string[];
  whatYouWillLearn: { point: string }[];
  prerequisites: { point: string }[];
  instructor: {
    name: string;
    bio: string;
    image: string;
    credentials?: string;
  };
  coursePDF?: {
    id: string;
    url: string;
    filename: string;
  };
}

const CourseList = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'error') => {
    alert(`${type.toUpperCase()}: ${message}`); // Simple alert for now
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      console.log('Fetching courses from /api2/courses...');
      const response = await fetch("/api2/courses?limit=20");
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('API Error:', {
          status: response.status,
          statusText: response.statusText,
          error: errorText
        });
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      console.log('Courses API Response:', JSON.stringify(result, null, 2));
      
      // Handle different response formats
      let coursesData = [];
      if (result && result.docs && Array.isArray(result.docs)) {
        console.log('Using result.docs');
        coursesData = result.docs;
      } else if (result && result.data && Array.isArray(result.data)) {
        console.log('Using result.data');
        coursesData = result.data;
      } else if (Array.isArray(result)) {
        console.log('Using direct array result');
        coursesData = result;
      } else if (result && result.success && Array.isArray(result.courses)) {
        console.log('Using result.courses');
        coursesData = result.courses;
      } else {
        console.warn('Unexpected API response format:', result);
      }
      
      if (coursesData && coursesData.length > 0) {
        setCourses(coursesData);
      } else {
        console.warn('No courses found in response');
        setCourses([]);
        showToast("No courses available at the moment", 'info');
      }
    } catch (error) {
      console.error("Error fetching courses:", error);
      showToast("Failed to load courses", 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = (course: Course) => {
    setSelectedCourse(course);
    setModalOpen(true);
  };

  const handleEnrollmentSuccess = () => {
    setModalOpen(false);
    setSelectedCourse(null);
    fetchCourses(); // Refresh courses after successful enrollment
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="overflow-hidden">
            <Skeleton className="h-48 w-full" />
            <CardHeader>
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-1/2 mt-2" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-5/6" />
            </CardContent>
            <CardFooter>
              <Skeleton className="h-10 w-full" />
            </CardFooter>
          </Card>
        ))}
      </div>
    );
  }

  if (courses.length === 0) {
    return (
      <div className="text-center py-12">
        <h3 className="text-2xl font-semibold mb-2">No courses available</h3>
        <p className="text-muted-foreground">Check back later for new courses!</p>
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
        {courses.map((course) => (
          <Card key={course.id} className="overflow-hidden hover:shadow-lg transition-shadow">
            {/* Course Image */}
            {course.attachment?.length > 0 && (
              <div className="h-48 bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center">
                {typeof course.attachment[0] === 'string' ? (
                  <img 
                    src={course.attachment[0]} 
                    alt={course.title}
                    className="w-full h-full object-cover"
                  />
                ) : course.attachment[0]?.url ? (
                  <img 
                    src={course.attachment[0].url} 
                    alt={course.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <BookOpen className="w-16 h-16 text-primary/50" />
                )}
              </div>
            )}

            <CardHeader>
              <div className="flex justify-between items-start mb-2">
                <Badge variant={(course.isFree || (course.cost ?? 0) === 0) ? "secondary" : "default"}>
                  {(course.isFree || (course.cost ?? 0) === 0) ? "Free" : `₹${course.cost}`}
                </Badge>
                <Badge variant="outline">{course.level}</Badge>
              </div>
              
              <CardTitle className="line-clamp-2">{course.title}</CardTitle>
              <CardDescription className="line-clamp-3 mt-2">
                {course.shortDescription}
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              {/* Instructor Info */}
              {course.instructor && (
                <div className="flex items-center gap-3">
                  {course.instructor.image ? (
                    <img 
                      src={course.instructor.image} 
                      alt={course.instructor.name}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="w-5 h-5 text-primary" />
                    </div>
                  )}
                  <div className="flex-1">
                    <p className="text-sm font-medium">{course.instructor.name}</p>
                    <p className="text-xs text-muted-foreground line-clamp-1">
                      {course.instructor.bio}
                    </p>
                  </div>
                </div>
              )}

              {/* Course Details */}
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                {course.time && (
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    <span>{course.time}</span>
                  </div>
                )}
                <div className="flex items-center gap-1">
                  <BookOpen className="w-4 h-4" />
                  <span>{course.whatYouWillLearn?.length || 0} lessons</span>
                </div>
              </div>

              {/* What You'll Learn Preview */}
              {course.whatYouWillLearn?.length > 0 && (
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-muted-foreground">You&apos;ll learn:</p>
                  <ul className="text-xs space-y-1">
                    {course.whatYouWillLearn.slice(0, 2).map((item, index) => (
                      <li key={index} className="flex items-start gap-1">
                        <ChevronRight className="w-3 h-3 mt-0.5 text-primary flex-shrink-0" />
                        <span className="line-clamp-1">{item.point}</span>
                      </li>
                    ))}
                    {course.whatYouWillLearn.length > 2 && (
                      <li className="text-muted-foreground text-xs">
                        +{course.whatYouWillLearn.length - 2} more...
                      </li>
                    )}
                  </ul>
                </div>
              )}
            </CardContent>

            <CardFooter className="flex gap-2">
              <Button 
                className="flex-1"
                onClick={() => handleEnroll(course)}
              >
                {(course.isFree || (course.cost ?? 0) === 0) ? (
                  <>
                    <Download className="w-4 h-4 mr-2" />
                    Get Free Course
                  </>
                ) : (
                  `Enroll for ₹${course.cost}`
                )}
              </Button>
              <Button variant="outline" asChild>
                <Link href={`/academy/course/${course.slug || course.id}`}>
                  View Details
                </Link>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
      
      {/* Enrollment Modal */}
      {selectedCourse && (
        <CourseEnrollmentModal
          isOpen={modalOpen}
          onClose={() => {
            setModalOpen(false);
            setSelectedCourse(null);
          }}
          course={selectedCourse}
          onSuccess={handleEnrollmentSuccess}
        />
      )}
    </div>
  );
};

export default CourseList;
