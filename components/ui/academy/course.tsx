
// import React from "react";



// const CourseSection = () => (
//   <section className="w-full bg-transparent text-foreground pb-12">
//     <div className="max-w-[1400px] mx-auto px-8">
//       <div className="subheading-large mt-16 mb-2 tracking-wide uppercase">FIND YOUR NEXT BIG STEP</div>
//       <h1 className="heading-1 mb-0">Explore Courses</h1>
//       <div className="mt-10 mb-2">
//         <div className="heading-3">Fellowships</div>
//         <div className="subheading mt-1">Deep-dive AI programs to master advanced skills and real projects.</div>
//       </div>
//       {/* First Course Card */}
//       <div
//         className="card-border-enhanced bg-card text-card-foreground rounded-2xl flex items-end min-h-[420px] relative overflow-hidden mt-10"
//       >
//         <img
//           src="/img/ai-fellowship-banner.png"
//           alt="AI Generalist Fellowship"
//           style={{
//             position: "absolute",
//             left: 0,
//             top: 0,
//             width: "100%",
//             height: "100%",
//             objectFit: "cover",
//             zIndex: 1,
//             borderRadius: "1.25rem",
//             filter: "brightness(0.7) grayscale(0.1)",
//           }}
//         />
//         <div className="relative z-10 flex flex-col justify-end items-start p-10 w-[60%]">
//           <h2 className="card-title text-3xl md:text-4xl mb-0">AI Generalist Fellowship</h2>
//           <div className="card-subtitle text-lg my-5">Master the Fundamentals and Advanced Concepts of AI Through a Hybrid Learning Experience</div>
//           <div className="flex gap-10 mb-6">
//             <div className="flex items-center gap-2 text-base text-muted-foreground"><span role="img" aria-label="duration">⏱️</span> 6 Months</div>
//             <div className="flex items-center gap-2 text-base text-muted-foreground"><span role="img" aria-label="mode">💻</span> Hybrid Mode</div>
//             <div className="flex items-center gap-2 text-base text-muted-foreground"><span role="img" aria-label="countries">🌎</span> 8+ Countries</div>
//           </div>
//         </div>
//         <div className="relative z-10 flex flex-col items-end justify-end w-[40%] pr-10 pb-10">
//           <div className="flex items-center gap-2 mb-3">
//             <img src="/img/mentor1.png" alt="Mentor 1" className="w-9 h-9 rounded-full border-2 border-white object-cover" />
//             <img src="/img/mentor2.png" alt="Mentor 2" className="w-9 h-9 rounded-full border-2 border-white object-cover -ml-3" />
//             <img src="/img/mentor3.png" alt="Mentor 3" className="w-9 h-9 rounded-full border-2 border-white object-cover -ml-3" />
//             <span className="bg-primary text-background font-bold rounded-full px-3 py-1 text-base -ml-2">+2</span>
//             <span className="text-muted-foreground text-base ml-2">Multiple mentors from<br />Google, Adobe & more</span>
//           </div>
//           <a
//             href="#"
//             className="inline-block bg-primary text-primary-foreground font-bold rounded-xl px-8 py-3 text-lg shadow-md mt-2 transition-colors duration-200 hover:bg-primary/80 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
//           >
//             Explore Courses
//           </a>
//         </div>
//       </div>

//       {/* Second Course Card */}
//       <div
//         className="card-border-enhanced bg-card text-card-foreground rounded-2xl flex items-end min-h-[420px] relative overflow-hidden mt-10"
//       >
//         <img
//           src="/img/ai-product-banner.png"
//           alt="AI Product Builder Fellowship"
//           style={{
//             position: "absolute",
//             left: 0,
//             top: 0,
//             width: "100%",
//             height: "100%",
//             objectFit: "cover",
//             zIndex: 1,
//             borderRadius: "1.25rem",
//             filter: "brightness(0.7) grayscale(0.1)",
//           }}
//         />
//         <div className="relative z-10 flex flex-col justify-end items-start p-10 w-[60%]">
//           <h2 className="card-title text-3xl md:text-4xl mb-0">AI Product Builder Fellowship</h2>
//           <div className="card-subtitle text-lg my-5">Build and launch real-world AI products with hands-on mentorship and project-based learning.</div>
//           <div className="flex gap-10 mb-6">
//             <div className="flex items-center gap-2 text-base text-muted-foreground"><span role="img" aria-label="duration">⏱️</span> 4 Months</div>
//             <div className="flex items-center gap-2 text-base text-muted-foreground"><span role="img" aria-label="mode">💻</span> Hybrid Mode</div>
//             <div className="flex items-center gap-2 text-base text-muted-foreground"><span role="img" aria-label="countries">🌎</span> 5+ Countries</div>
//           </div>
//         </div>
//         <div className="relative z-10 flex flex-col items-end justify-end w-[40%] pr-10 pb-10">
//           <div className="flex items-center gap-2 mb-3">
//             <img src="/img/mentor1.png" alt="Mentor 1" className="w-9 h-9 rounded-full border-2 border-white object-cover" />
//             <img src="/img/mentor2.png" alt="Mentor 2" className="w-9 h-9 rounded-full border-2 border-white object-cover -ml-3" />
//             <img src="/img/mentor3.png" alt="Mentor 3" className="w-9 h-9 rounded-full border-2 border-white object-cover -ml-3" />
//             <span className="bg-primary text-background font-bold rounded-full px-3 py-1 text-base -ml-2">+2</span>
//             <span className="text-muted-foreground text-base ml-2">Multiple mentors from<br />Google, Adobe & more</span>
//           </div>
//           <a
//             href="#"
//             className="inline-block bg-primary text-primary-foreground font-bold rounded-xl px-8 py-3 text-lg shadow-md mt-2 transition-colors duration-200 hover:bg-primary/80 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
//           >
//             Explore Courses
//           </a>
//         </div>
//       </div>
//     </div>
//   </section>
// );

// export default CourseSection;




import React from "react";
import Link from "next/link";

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

const CourseSection = () => (
  <section id="courses">
  <section className="w-full bg-transparent text-foreground pb-12">
    <div className="max-w-[1400px] mx-auto px-8">
      <div className="subheading-large mt-16 mb-2 tracking-wide uppercase">FIND YOUR NEXT BIG STEP</div>
      <h1 className="heading-1 mb-0">Your Learning, Your Way</h1>

      {courses.map((course, index) => (
        <div
          key={index}
          className="card-border-enhanced bg-card text-card-foreground rounded-2xl flex items-end min-h-[420px] relative overflow-hidden mt-10"
        >
          <img
            src={course.image}
            alt={course.title}
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              zIndex: 1,
              borderRadius: "1.25rem",
              filter: "brightness(0.7) grayscale(0.1)",
            }}
          />
          <div className="relative z-10 flex flex-col justify-end items-start p-10 w-[60%]">
            <h2 className="card-title text-3xl md:text-4xl mb-0">
              {course.title}
            </h2>
            <div className="card-subtitle text-lg my-5">{course.description}</div>
            <div className="flex gap-10 mb-6">
              <div className="flex items-center gap-2 text-base text-muted-foreground">
                <span role="img" aria-label="duration">⏱️</span> {course.duration}
              </div>
              <div className="flex items-center gap-2 text-base text-muted-foreground">
                <span role="img" aria-label="mode">💻</span> {course.mode}
              </div>
              <div className="flex items-center gap-2 text-base text-muted-foreground">
                <span role="img" aria-label="countries">🌎</span> {course.countries}
              </div>
            </div>
          </div>
          <div className="relative z-10 flex flex-col items-end justify-end w-[40%] pr-10 pb-10">
            <div className="flex items-center gap-2 mb-3">
              {course.mentors.map((mentor, i) => (
                <img
                  key={i}
                  src={mentor}
                  alt={`Mentor ${i + 1}`}
                  className={`w-9 h-9 rounded-full border-2 border-border object-cover ${
                    i > 0 ? "-ml-3" : ""
                  }`}
                />
              ))}
              <span className="bg-primary text-background font-bold rounded-full px-3 py-1 text-base -ml-2">
                +{course.extraMentors}
              </span>
              <span className="text-muted-foreground text-base ml-2">
                {course.mentorNote}
              </span>
            </div>
            <Link
              href={`/academy/${course.course}`}
              className="inline-block bg-primary text-primary-foreground font-bold rounded-xl px-8 py-3 text-lg shadow-md mt-2 transition-colors duration-200 hover:bg-primary/80 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
            >
              {course.button}
            </Link>
          </div>
        </div>
      ))}
      </div>
  </section>
  </section>
);

export default CourseSection;
