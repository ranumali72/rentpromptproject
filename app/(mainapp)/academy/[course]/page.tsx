"use client";

import { useState } from "react";
import CourseDetail from "@/components/ui/academy/courseDetail";
import InteractiveCurriculum from "@/components/ui/academy/InteractiveCurriculum";
import CourseCard from "@/components/ui/academy/courseCard";
import TestimonialsSection from "@/components/ui/academy/testimonials";

// Sample course data matching the reference image
const sampleCourses = [
  {
    id: 1,
    title: "Speak to Influence",
    instructor: "Raj Shamani",
    price: 4999,
    image:
      "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/attachments/gen-images/public/professional-man-speaking-confidently-QcdKzNMqgNM0rhQjdmUKJWXNoqnyQ3.png",
  },
  {
    id: 2,
    title: "Webflow Mastery",
    instructor: "Keshav Sharma",
    price: 4999,
    image:
      "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/attachments/gen-images/public/person-working-on-computer-design-rUA03m6i7NdOHfB1jgeYrJypLMvFqi.png",
  },
  {
    id: 3,
    title: "Growth Hacking",
    instructor: "Vaibhav Sisinty",
    price: 12999,
    image:
      "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/attachments/gen-images/public/woman-working-on-laptop-analytics-HFjqpAWXadnafxh2NglY4xgziGlCmj.png",
  },
  {
    id: 4,
    title: "MS Excel Mastery",
    instructor: "Harish Mahale",
    price: 12999,
    image:
      "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/attachments/gen-images/public/person-with-glasses-working-on-spreadsheets-vLR6M72zEvkxVil70h84lZAwHsDuIR.png",
  },
];

// Example course data
const courses = [
  {
    course: "ai-generalist-fellowship",
    title: "AI Generalist Fellowship",
    subtitle:
      "Master the Fundamentals and Advanced Concepts of AI Through a Hybrid Learning Experience",
    description:
      "Transform your career with our comprehensive AI Generalist Program. This intensive 6-month journey combines theoretical foundations with hands-on practical experience, preparing you to tackle real-world AI challenges across industries.",
    image: "/img/ai-fellowship-banner.png",
    duration: "6 Months",
    mode: "Hybrid Mode",
    countries: "8+ Countries",
    startDate: "23rd August, 2025",
    startTime: "11 AM IST",
    levels: "3 LEVELS • HYBRID MODE",
    whatYouLearn: [
      "Machine Learning fundamentals and advanced algorithms",
      "Deep Learning with neural networks and transformers",
      "Natural Language Processing and Computer Vision",
      "AI Ethics and responsible AI development",
      "MLOps and production deployment strategies",
      "Industry-specific AI applications and case studies",
    ],
    curriculum: [
      {
        id: 1,
        level: "Level 1: Fundamentals",
        duration: "4 weeks",
        title: "Getting Started with Web Development",
        topics: [
          "HTML structure and semantic elements",
          "CSS styling and layout techniques",
          "JavaScript basics and DOM manipulation",
          "Responsive design principles",
          "Version control with Git",
        ],
        tools: "VS Code, Chrome DevTools, Git",
      },
      {
        id: 2,
        level: "Level 2: Frontend Frameworks",
        duration: "4 weeks",
        title: "Modern Frontend Development",
        topics: [
          "React components and JSX",
          "State management with hooks",
          "Component lifecycle and effects",
          "Routing and navigation",
          "API integration and data fetching",
        ],
        tools: "React, Next.js, Tailwind CSS",
      },
      {
        id: 3,
        level: "Level 3: Backend Development",
        duration: "4 weeks",
        title: "Server-Side Programming",
        topics: [
          "Node.js and Express framework",
          "Database design and SQL",
          "RESTful API development",
          "Authentication and authorization",
          "Error handling and validation",
        ],
        tools: "Node.js, Express, PostgreSQL, JWT",
      },
      {
        id: 4,
        level: "Level 4: Full-Stack Integration",
        duration: "4 weeks",
        title: "Complete Application Development",
        topics: [
          "Frontend-backend communication",
          "State management across the stack",
          "File uploads and media handling",
          "Real-time features with WebSockets",
          "Testing strategies and implementation",
        ],
        tools: "Full-stack frameworks, Socket.io, Jest",
      },
      {
        id: 5,
        level: "Level 5: Deployment & DevOps",
        duration: "4 weeks",
        title: "Production-Ready Applications",
        topics: [
          "Cloud deployment strategies",
          "CI/CD pipeline setup",
          "Performance optimization",
          "Security best practices",
          "Monitoring and analytics",
        ],
        tools: "Vercel, Docker, GitHub Actions",
      },
    ],
    prerequisites: [
      "Basic programming knowledge (Python preferred)",
      "High school level mathematics",
      "Curiosity and passion for AI technology",
      "Commitment to dedicate 10-15 hours per week",
    ],
    instructor: {
      name: "Dr. Sarah Chen",
      title: "AI Research Director",
      experience: "10+ years in AI/ML",
      background: "Former Google AI, Stanford PhD",
    },
    testimonials: [
      {
        name: "Alex Kumar",
        role: "ML Engineer at Microsoft",
        content:
          "This program completely transformed my career. The hands-on approach and industry connections were invaluable.",
      },
      {
        name: "Maria Rodriguez",
        role: "AI Product Manager",
        content:
          "The curriculum is perfectly balanced between theory and practice. I landed my dream job within 2 months of graduation.",
      },
    ],
    mentors: ["/img/mentor1.png", "/img/mentor2.png", "/img/mentor3.png"],
    extraMentors: 2,
    mentorNote: "Multiple mentors from Google, Adobe & more",
    button: "Explore Courses",
  },
  {
    course: "ai-product-builder-fellowship",
    title: "AI Product Builder Fellowship",
    subtitle:
      "Build and launch real-world AI products with hands-on mentorship and project-based learning.",
    description:
      "Launch your AI product career with our intensive fellowship program. Learn to build, deploy, and scale AI products from ideation to market launch with guidance from industry experts.",
    image: "/img/ai-product-banner.png",
    duration: "4 Months",
    mode: "Hybrid Mode",
    countries: "5+ Countries",
    startDate: "10th September, 2025",
    startTime: "5 PM IST",
    levels: "3 LEVELS • HYBRID MODE",
    whatYouLearn: [
      "AI product strategy and market analysis",
      "Rapid prototyping with AI/ML models",
      "User experience design for AI products",
      "Product management for AI teams",
      "Go-to-market strategies for AI products",
      "Scaling and monetizing AI solutions",
    ],
    curriculum: [
      {
        id: 1,
        level: "Level 1: Fundamentals",
        duration: "4 weeks",
        title: "Getting Started with Web Development",
        topics: [
          "HTML structure and semantic elements",
          "CSS styling and layout techniques",
          "JavaScript basics and DOM manipulation",
          "Responsive design principles",
          "Version control with Git",
        ],
        tools: "VS Code, Chrome DevTools, Git",
      },
      {
        id: 2,
        level: "Level 2: Frontend Frameworks",
        duration: "4 weeks",
        title: "Modern Frontend Development",
        topics: [
          "React components and JSX",
          "State management with hooks",
          "Component lifecycle and effects",
          "Routing and navigation",
          "API integration and data fetching",
        ],
        tools: "React, Next.js, Tailwind CSS",
      },
      {
        id: 3,
        level: "Level 3: Backend Development",
        duration: "4 weeks",
        title: "Server-Side Programming",
        topics: [
          "Node.js and Express framework",
          "Database design and SQL",
          "RESTful API development",
          "Authentication and authorization",
          "Error handling and validation",
        ],
        tools: "Node.js, Express, PostgreSQL, JWT",
      },
      {
        id: 4,
        level: "Level 4: Full-Stack Integration",
        duration: "4 weeks",
        title: "Complete Application Development",
        topics: [
          "Frontend-backend communication",
          "State management across the stack",
          "File uploads and media handling",
          "Real-time features with WebSockets",
          "Testing strategies and implementation",
        ],
        tools: "Full-stack frameworks, Socket.io, Jest",
      },
      {
        id: 5,
        level: "Level 5: Deployment & DevOps",
        duration: "4 weeks",
        title: "Production-Ready Applications",
        topics: [
          "Cloud deployment strategies",
          "CI/CD pipeline setup",
          "Performance optimization",
          "Security best practices",
          "Monitoring and analytics",
        ],
        tools: "Vercel, Docker, GitHub Actions",
      },
    ],
    prerequisites: [
      "Basic understanding of AI/ML concepts",
      "Product management or development experience preferred",
      "Strong analytical and problem-solving skills",
      "Entrepreneurial mindset and drive",
    ],
    instructor: {
      name: "Michael Zhang",
      title: "VP of AI Products",
      experience: "8+ years in product management",
      background: "Former OpenAI, Y Combinator alum",
    },
    testimonials: [
      {
        name: "Jennifer Park",
        role: "AI Product Lead at Stripe",
        content:
          "The fellowship gave me the confidence and skills to lead AI product initiatives at a major tech company.",
      },
      {
        name: "David Thompson",
        role: "Founder, AI Startup",
        content:
          "I launched my AI startup during the program and raised $2M in seed funding. The mentorship was incredible.",
      },
    ],
    mentors: ["/img/mentor1.png", "/img/mentor2.png", "/img/mentor3.png"],
    extraMentors: 2,
    mentorNote: "Multiple mentors from Google, Adobe & more",
    button: "Explore Courses",
  },
];

interface ProgramPageProps {
  params: { course: string };
}

export default function ProgramPage({ params }: ProgramPageProps) {
  const course = courses.find((c) => c.course === params.course);

  if (!course) {
    return (
      <div className="min-h-screen flex items-center justify-center text-secondary-foreground bg-background">
        <h1 className="text-3xl font-bold">Course Not Found</h1>
      </div>
    );
  }

  return (
    <div>
      {/* All Details About the course */}
      <CourseDetail params={params} />

      {/* curriculum levels */}
      <main className="container mx-auto px-12">
        <div className="text-left pt-12  px-5">
          <h1 className="text-4xl font-bold mb-4 text-secondary-foreground">
            Course Curriculum
          </h1>
          <p className="text-muted-foreground text-lg mb-6">
            Explore what you'll learn at each level of our comprehensive course
          </p>
        </div>
        <InteractiveCurriculum curriculum={course.curriculum} />
        <div className="py-12">
          <p className="text-center text-muted-foreground">
            Ready to start your learning journey? Enroll now!
          </p>
        </div>
      </main>

      <div>
        <div className="text-left px-8 py-12">
          <h1 className="text-4xl font-bold mb-4 text-secondary-foreground">
            Other Popular Courses
          </h1>
          <p className="text-muted-foreground text-lg mb-6">
            Explore our range of courses designed to boost your skills and
            career
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 px-8">
          {sampleCourses.map(({ id, title, instructor, price, image }) => (
            <CourseCard
              // key={id}
              id={id}
              title={title}
              instructor={instructor}
              price={price}
              image={image}
            />
          ))}
        </div>
      </div>

      {/* Testmonials */}
      <div className="mt-20">
       <TestimonialsSection/>
      </div>
    </div>
  );
}
