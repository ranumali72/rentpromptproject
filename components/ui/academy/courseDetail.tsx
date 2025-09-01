// app/academy/[course]/page.tsx
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Clock, Monitor, Globe, CheckCircle, Users, Award, BookOpen, Target, Star, TrendingUp } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useState } from "react"

interface CourseDetailProps {
  params: {
    course: string
  }
}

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
        level: "Level 1: AI Foundations",
        duration: "4 weeks",
        topics: [
          "Introduction to AI/ML",
          "Python for AI",
          "Statistics & Probability",
          "Data Preprocessing",
        ],
      },
      {
        level: "Level 2: Machine Learning",
        duration: "4 weeks",
        topics: [
          "Supervised Learning",
          "Unsupervised Learning",
          "Model Evaluation",
          "Feature Engineering",
        ],
      },
      {
        level: "Level 3: Deep Learning",
        duration: "4 weeks",
        topics: ["Neural Networks", "CNNs", "RNNs", "Transfer Learning"],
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
        level: "Level 1: Product Foundations",
        duration: "4 weeks",
        topics: [
          "AI Product Strategy",
          "Market Research",
          "User Research",
          "MVP Planning",
        ],
      },
      {
        level: "Level 2: Building & Prototyping",
        duration: "4 weeks",
        topics: [
          "Rapid Prototyping",
          "AI Model Integration",
          "UI/UX for AI",
          "Testing Strategies",
        ],
      },
      {
        level: "Level 3: Launch & Scale",
        duration: "4 weeks",
        topics: [
          "Go-to-Market",
          "User Acquisition",
          "Product Analytics",
          "Scaling Strategies",
        ],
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
]


export default function CourseDetail({ params }: CourseDetailProps) {
  const course = courses.find((c) => c.course === params.course);

  const [openDialog, setOpenDialog] = useState(false)
  const [dialogType, setDialogType] = useState<"apply" | "brochure" | null>(null)
  const [loading, setLoading] = useState(false)
  
  const [form, setForm] = useState({ name: "", email: "", mobile: "" })

  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // fake API delay
      await new Promise((resolve) => setTimeout(resolve, 2000))

      if (dialogType === "apply") {
        // redirect to academy after submission
        window.location.href = "/academy"
      } else if (dialogType === "brochure") {
        // trigger PDF download
        const link = document.createElement("a")
        link.href = "/files/brochure.pdf" // place your brochure in public/files
        link.download = "course-brochure.pdf"
        link.click()
      }
    } finally {
      setForm({ name: "", email: "", mobile: "" });
      setLoading(false)
      setOpenDialog(false)
    }
  }



  if (!course) {
    return (
      <div className="min-h-screen flex items-center justify-center text-secondary-foreground bg-background">
        <h1 className="text-3xl font-bold">Course Not Found</h1>
      </div>
    )
  }

  return (
    <>
     <div className="min-h-screen bg-background flex items-center justify-center p-4">
            <div className="max-w-2xl mx-auto text-center space-y-8">
              {/* Badge */}
              <Badge
                variant="secondary"
                className="bg-accent hover:bg-accent/80 border-border px-4 py-2 text-sm font-medium rounded-full"
              >
                {course.levels}
              </Badge>
    
              {/* Main Heading */}
              <div className="space-y-4">
                <h1 className="text-4xl md:text-5xl font-bold text-secondary-foreground leading-tight">
                  {course.title}
                </h1>
                <p className="text-muted-foreground text-lg">{course.subtitle}</p>
              </div>
    
              {/* Feature Icons */}
              <div className="flex flex-col md:flex-row items-center justify-center gap-8 md:gap-12">
                <div className="flex items-center gap-3 text-secondary-foreground/90">
                  <Clock className="w-5 h-5 text-secondary-foreground" />
                  <span className="text-lg ">{course.duration}</span>
                </div>
                <div className="flex items-center gap-3 text-secondary-foreground/90">
                  <Monitor className="w-5 h-5 text-secondary-foreground" />
                  <span className="text-lg">{course.mode}</span>
                </div>
                <div className="flex items-center gap-3  text-secondary-foreground/90">
                  <Globe className="w-5 h-5 text-secondary-foreground" />
                  <span className="text-lg">{course.countries}</span>
                </div>
              </div>
    
              {/* Date and Time Info */}
              <div className="flex flex-col md:flex-row items-center justify-center gap-8 md:gap-16">
                <div className="text-center">
                  <p className="text-muted-foreground/90 text-sm mb-1">Start Date</p>
                  <p className="text-secondary-foreground text-xl font-semibold">{course.startDate}</p>
                </div>
                <div className="text-center">
                  <p className="text-muted-foreground/90 text-sm mb-1">Start Time</p>
                  <p className="text-secondary-foreground text-xl font-semibold">{course.startTime}</p>
                </div>
              </div>
    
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
                  Apply Now
                </Button>
    
                <Button
                  variant="secondary"
                  size="lg"
                  className="px-8 py-3 rounded-lg text-lg min-w-[160px] bg-accent/50"
                  onClick={() => {
                    setDialogType("brochure")
                    setOpenDialog(true)
                  }}
                >
                  Download brochure
                </Button>
              </div>
            </div>
          </div>
    
          {/* Dialogs of above section buttons */}
          <Dialog open={openDialog} onOpenChange={setOpenDialog}>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>
                  {dialogType === "apply" ? "Apply for this Course" : "Download Brochure"}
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
    
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading
                    ? dialogType === "apply"
                      ? "Submitting..."
                      : "Preparing Download..."
                    : dialogType === "apply"
                    ? "Submit Application"
                    : "Download Brochure"}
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
          <p className="text-xl text-muted-foreground max-w-5xl leading-relaxed font-medium">{course.description}</p>
        </section>

        {/* What You'll Learn - Enhanced */}
        <section className="space-y-10">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <h2 className="text-4xl font-bold text-secondary-foreground">What You'll Learn</h2>
            </div>
            <div className="w-20 h-1 bg-green-500 rounded-full"></div>
          </div>

          <Card className="border-0 bg-gradient-to-br from-card/80 to-card/40 shadow-lg">
            <CardContent className="p-10">
              <div className="grid md:grid-cols-2 gap-8 gap-x-20">
                {course.whatYouLearn.map((item, index) => (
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
          {/* Prerequisites - Enhanced */}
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
                  {course.prerequisites.map((prereq, index) => (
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

          {/* Instructor - Enhanced */}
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
                      <h3 className="font-bold text-2xl text-secondary-foreground">{course.instructor.name}</h3>
                      <p className="text-muted-foreground font-medium text-lg">{course.instructor.title}</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-4 p-4 rounded-lg">
                      <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                        <Award className="w-4 h-4 text-primary" />
                      </div>
                      <span className="text-muted-foreground font-medium">{course.instructor.experience}</span>
                    </div>

                    <div className="flex items-start gap-4 p-4 rounded-lg">
                      <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Clock className="w-4 h-4 text-primary" />
                      </div>
                      <p className="text-muted-foreground leading-relaxed font-medium">
                        {course.instructor.background}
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
