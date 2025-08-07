"use client";
import React, { useEffect, useRef, useState } from "react";
import { Course, User } from "@/server/payload-types";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { SpaceModal } from "@/components/SpaceModal";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import ReactMarkdown from "react-markdown";
import TestimonialsCarousel from "./testimonial";
import Vision from "@/components/ui/academy/Vision";
import { GlowingEffectDemo } from "@/components/ui/academy/acdemyProgram";
import Image from "next/image";

interface AcademyChildProps {
    user: User | null;
}

const AcademyChild = ({user}:AcademyChildProps) => {
  const [course, setcourse] = useState<any>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [showAlldescription, setShowAllDescription] = useState<Course | null>(
    null
  );
  const [hoveredCardIndex, setHoveredCardIndex] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredCourses, setFilteredCourses] = useState<Course[]>([]);
  const [selectedLevel, setSelectedLevel] = useState<string>("");
  const [selectedPriceFilter, setSelectedPriceFilter] = useState<string>("");
  const [selectedTypeFilter, setSelectedTypeFilter] = useState("");
  const cardRef = useRef(null);
  const [position, setPosition] = useState("left-full"); // Default to right side

  useEffect(() => {
    if (hoveredCardIndex && cardRef.current) {
      const cardRect = cardRef.current.getBoundingClientRect();
      const screenWidth = window.innerWidth;

      if (cardRect.right > screenWidth) {
        setPosition("right-full"); // Move left if it overflows
      } else {
        setPosition("left-full"); // Keep right if it fits
      }
    }
  }, [hoveredCardIndex]);

  const courses = [
    {
      title: "React for Beginners",
      instructor: "John Doe",
      price: "49.99",
      image: "https://via.placeholder.com/150"
    },
    {
      title: "Advanced JavaScript",
      instructor: "Jane Smith",
      price: "69.99",
      image: "https://via.placeholder.com/150"
    },
    {
      title: "Tailwind CSS Mastery",
      instructor: "Mike Johnson",
      price: "39.99",
      image: "https://via.placeholder.com/150"
    }
  ];

  

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/courses/get-approved-course`);
        const getdata = await res.json();
        setcourse(getdata?.data);
        setFilteredCourses(getdata?.data);
        setLoading(false);
      } catch (err) {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  const handleBuyNow = (course: any, event: React.MouseEvent) => {
    event.stopPropagation();
    if (user) {
      if (user?.coinBalance >= course.cost) {
        setSelectedCourse(course);
        setIsModalOpen(true);
      } else {
        toast.error("Insufficient Credits to buy the course");
      }
    } else {
      toast.error("Please login to Buy Course");
    }
  };

  const handleConfirmPurchase = async (course: any) => {
    try {
      toast.loading("Downloading...");
      setIsModalOpen(false);
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/courses/purchaseCourse`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            courseId: course.id,
          }),
        }
      );
      const result = await response.json();
      if (response.ok) {
        setLoading(true);

        const pdfId =
          typeof course.pdf === "string" ? course.pdf : course.pdf?.id;
        // let fileName = course.pdf.filename;
        let fileName = course.pdf;
        const id = course.id;
        const type = "course";

        if (fileName === "undefined" || fileName === null) {
          try {
            const req = await fetch(
              `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/product_files/${pdfId}`
            );
            const data = await req.json();
            fileName = data.filename;
          } catch (err) {
            console.log(err);
            toast.dismiss();
          }
        }

        if (
          !fileName ||
          fileName === "undefined" ||
          (fileName === null && !id) ||
          id === "undefined"
        ) {
          toast.dismiss();
          toast.error("Unable to downlaod file due to some reason");
          return;
        }

        fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/downloadFile/${type}/${id}/${fileName}/${user?.id}`
        )
          .then((response) => response.blob())
          .then((blob) => {
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.style.display = "none";
            a.href = url;
            a.download = fileName;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            toast.dismiss();
            toast.success(
              "Course Purchase Successful and Credits have been deducted."
            );
            setLoading(false);
          })
          .catch(() => {
            toast.dismiss();
            toast("Failed to download file"), setLoading(false);
          });
      } else {
        toast.dismiss();
        toast.error(result.message);

        // throw new Error(result.message);
      }
    } catch (error) {
      toast.dismiss();
      toast.error(`An error occurred while purchasing the Course`);
    }
  };

  const handleCardClick = (course: Course) => {
    setShowAllDescription(course);
  };

  useEffect(() => {
    const filtered = course?.filter((course: Course) => {
      const matchesSearch = course.title
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      const matchesLevel = selectedLevel
        ? course.level === selectedLevel
        : true;
      const matchesPrice =
        selectedPriceFilter === "free"
          ? course.cost === 0
          : selectedPriceFilter === "paid"
            ? course.cost > 0
            : true;
      const matchesType =
        selectedTypeFilter === "" ||
        (Array.isArray(course.type) &&
          course.type.includes(
            selectedTypeFilter as
              | "AI Assistants / Agents"
              | "Basics of DL"
              | "Agent Graph"
              | "Advance Prompt Eng"
              | "RAG"
              | "Basics of Prompt Eng"
          ));
      return matchesSearch && matchesLevel && matchesPrice && matchesType;
    });
    setFilteredCourses(filtered);
  }, [
    searchQuery,
    selectedLevel,
    selectedPriceFilter,
    course,
    selectedTypeFilter,
  ]);
  return (
    <>
    
    <GlowingEffectDemo/>
    <Vision/> 
<TestimonialsCarousel />
    <section className="rounded-2xl p-6 md:p-10 max-w-5xl mx-auto text-center space-y-10">
      <h2 className="text-3xl sm:text-4xl font-bold text-transparent bg-gradient-to-b from-white to-gray-400 bg-clip-text ">At RentPrompts - We’re RARE Academy</h2>
      <h3 className="text-3xl sm:text-4xl font-bold text-transparent bg-gradient-to-b from-white to-gray-400 bg-clip-text mb-4">We celebrate the amazing success of our Next-GenAI Talent!</h3>


      <ul className="text-gray-200 text-base md:text-lg text-center grid grid-cols-1 md:grid-cols-3 gap-8">
        <li className="bg-indigo-700 border border-indigo-600 p-4 rounded-lg">
          <strong className="bg-gradient-to-br from-amber-500 to-pink-500 bg-clip-text text-transparent">Skill-up Program Wins:</strong> Our champions are making an impact in top companies through immersive roles.
        </li>
        <li className="bg-indigo-700 border border-indigo-600 p-4 rounded-lg">
          <strong className="bg-gradient-to-br from-amber-500 to-pink-500 bg-clip-text text-transparent">Career Growth:</strong>We’ve helped our learners transition into GenAI careers.
        </li>
        <li className="bg-indigo-700 border border-indigo-600 p-4 rounded-lg">
          <strong className="bg-gradient-to-br from-amber-500 to-pink-500 bg-clip-text text-transparent">Real Impact:</strong>Our rising stars are using GenAI to make the world smarter, one solution at a time.
        </li>
      </ul>

      <p className="text-lg md:text-xl font-medium text-gray-100">
        Your success is our story! Let’s write the next chapter together.
      </p>
    </section>

      {isModalOpen && (
        <SpaceModal
          title=""
          description=""
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setErrorMessage(null); // Reset error message on close
          }}
        >
          <div className="space-y-3 py-2 pb-2">
            <p className="text-2xl font-bold">
              {selectedCourse.cost === 0 ? (
                "This course is free and No credits will be deducted for this course. Confirm your purchase"
              ) : (
                <div>
                  The Course Price {selectedCourse.cost}
                  <Image
                    src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                    alt="Coin"
                    style={{
                      width: "25px",
                      height: "27px",
                      display: "inline",
                      margin: "0px 4px 4px 2px",
                    }}
                    width={25}
                    height={27}
                  />
                  Credits will be deducted from your account for this purchase.
                </div>
              )}
            </p>
            {errorMessage && <p className="text-red-500">{errorMessage}</p>}
            <div className="pt-6 space-x-2 flex items-center justify-end">
              <Button variant="outline" onClick={() => setIsModalOpen(false)}>
                Close
              </Button>
              <Button
                variant="outline"
                onClick={() => handleConfirmPurchase(selectedCourse)}
              >
                Confirm
              </Button>
            </div>
          </div>
        </SpaceModal>
      )}

      {showAlldescription && (
        <SpaceModal
          title=""
          description=""
          isOpen={true}
          onClose={() => {
            setShowAllDescription(null); // Close the modal by setting the state to null
          }}
        >
          <div className="space-y-3 py-2 pb-2">
            <p className="text-2xl font-bold capitalize">{showAlldescription?.title}</p>
            <div className="text-lg max-h-72 overflow-y-auto">
              <ReactMarkdown
                components={{
                  a: ({ href, children }) => (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-500 hover:underline "
                    >
                      {children}
                    </a>
                  ),
                }}
                className="first-letter:uppercase"
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeRaw]}
              >
                {showAlldescription?.description}
              </ReactMarkdown>
            </div>
            <div className="pt-6 space-x-2 flex items-center justify-end">
              <Button
                variant="outline"
                onClick={() => setShowAllDescription(null)}
              >
                Close
              </Button>
            </div>
          </div>
        </SpaceModal>
      )}
    </>
  );
};

export default AcademyChild;
