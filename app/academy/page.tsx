"use client";
import { cn } from "@/lib/utils";
import React, { useEffect, useState } from "react";
import { BackgroundGradientAnimation } from "@/components/ui/background-gradient-animation";
import { FlipWords } from "@/components/ui/flip-words";
import coinImage from "../../public/img/coin-png.png";
import { NavigationMenuLink } from "@/components/ui/navigation-menu";
import axios from "axios";
import { Course, User } from "@/server/payload-types";
import Container from "@/components/ui/container";
import { Download } from "lucide-react";
import { Clock4 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { SpaceModal } from "@/components/SpaceModal";
import Loader from "@/components/Loader";

const words = ["Better", "Strong", "Advance", "Modern"];

const Highlight = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  return (
    <span
      className={cn(
        "font-bold bg-indigo-400 text-indigo-800 dark:bg-emerald-700/[0.2] dark:text-emerald-500 border border-white px-1 py-0.5",
        className
      )}
    >
      {children}
    </span>
  );
};

const components: { title: string }[] = [
  {
    title: "Web Development",
  },
  {
    title: "React",
  },
  {
    title: "Python",
  },
  {
    title: "Data Structure",
  },
  {
    title: "Machine Learning",
  },
  {
    title: "Prompt Eng",
  },
];

const Beginner: { title: string }[] = [
  {
    title: "Basics of DL",
  },
  {
    title: "Basics of Prompt Eng",
  },
];

const Intermediate: { title: string }[] = [
  {
    title: "AI Assistants / Agents",
  },
  {
    title: "Agent Graph",
  },
];

const Advance: { title: string }[] = [
  {
    title: "Advance Prompt Eng",
  },
  {
    title: "RAG",
  },
];

const ListItem = React.forwardRef<
  React.ElementRef<"a">,
  React.ComponentPropsWithoutRef<"a">
>(({ className, title, children, ...props }, ref) => {
  return (
    <li>
      <NavigationMenuLink asChild>
        <a
          ref={ref}
          className={cn(
            "block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground",
            className
          )}
          {...props}
        >
          <div className="text-sm font-medium leading-none">{title}</div>
          <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
            {children}
          </p>
        </a>
      </NavigationMenuLink>
    </li>
  );
});
ListItem.displayName = "ListItem";

const CARDS = [
  {
    id: 0,
    name: "514+ enrolled",
    designation: "Beginner",
    image: "/img/course1.png",
    title: "Basics of",
    content: (
      <p>
        <Highlight>Prompt Engg</Highlight>
      </p>
    ),
  },
  {
    id: 1,
    name: "214+ enrolled",
    designation: "Intermediate",
    image: "/img/course3.jpg",
    title: "Introduction of",
    content: (
      <p>
        <Highlight> Deep Learning</Highlight>
      </p>
    ),
  },
  {
    id: 2,
    name: "121+ enrolled",
    designation: "Advance",
    image: "/img/ml.jpg",
    title: "Algorithms of",
    content: (
      <p>
        <Highlight>Machine Learning</Highlight>
      </p>
    ),
  },
];

const data = [
  {
    title: "Introduction to Propmt Eng",
    description:
      '"Learn to create Deep Learning models in Python from two Machine Learning, Data Science experts. Code templates included."',
    price: "$100",
    participants: 50,
    time: "20 mins",
    level: "Beginner",
  },
  {
    title: "Basic Introduction to Git and Git hub",
    description:
      '"Learn to create Deep Learning models in Python from two Machine Learning, Data Science experts. Code templates included."',
    price: "$150",
    participants: 75,
    time: "45 mins",
    level: "Beginner",
  },
  {
    title: "How to write a propmt easily",
    description:
      '"Learn to create Deep Learning models in Python from two Machine Learning, Data Science experts. Code templates included."',
    price: "$200",
    participants: 100,
    time: "50 mins",
    level: "Beginner",
  },
];

const AcademyPage = () => {
  //--------------------fetching data -----------------------------
  const [course, setcourse] = useState<any>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [showAlldescription, setShowAllDescription] = useState<Course | null>(
    null
  );

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_SERVER_URL}/api/courses?depth=2`
        );
        //console.log('Fetch response:', response);
        //console.log('Fetch response:', response.data.docs);
        setcourse(response.data.docs);
        setLoading(false);
      } catch (err) {
        // setError(err.message);
        setLoading(false);
      }
    };
    fetchBlogs();
  }, []);

  //----------------- Fetching Logged in User -----------------
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_SERVER_URL}/api/users/me`
        );
        const data = await res.json();
        if (!data) {
          setLoading(false);
        } else {
          setUser(data?.user);
          setLoading(false);
        }
      } catch (error) {
        console.error("Failed to fetch user data:", error);
        setLoading(false);
      }
    };
    fetchUserData();
  }, []);

  const handleBuyNow = (course: any, event: React.MouseEvent) => {
    event.stopPropagation();
    if (user) {
      if (user.coinBalance >= course.cost) {
        setSelectedCourse(course);
        setIsModalOpen(true);
      } else {
        toast.error("Insufficient coin balance to buy the product");
      }
    } else {
      toast.error("Please login to Buy Product");
    }
  };

  // const handleConfirmPurchase = async (course: any) => {
  //   try {
  //     const response = await fetch(
  //       `${process.env.NEXT_PUBLIC_SERVER_URL}/api/courses/purchaseCourse`,
  //       {
  //         method: "POST",
  //         headers: {
  //           "Content-Type": "application/json",
  //         },
  //         body: JSON.stringify({
  //           courseId: course.id,
  //         }),
  //       }
  //     );
  //     const result = await response.json();
  //     if (response.ok) {
  //       setIsModalOpen(false);

  //       setLoading(true);
  //       const fileName = course.pdf.filename;
  //       const id = course.id;
  //       const type = "course";

  //       fetch(
  //         `${process.env.NEXT_PUBLIC_SERVER_URL}/api2/downloadFile/${type}/${id}/${fileName}/${user.id}`
  //       )
  //         .then((response) => response.blob())
  //         .then((blob) => {
  //           const url = window.URL.createObjectURL(blob);
  //           const a = document.createElement("a");
  //           a.style.display = "none";
  //           a.href = url;
  //           a.download = fileName;
  //           document.body.appendChild(a);
  //           a.click();
  //           window.URL.revokeObjectURL(url);
  //           toast.success("Course Purchase successful!");
  //           setLoading(false);
  //         })
  //         .catch(() => {
  //           toast("Failed to download file"), setLoading(false);
  //         });
  //     } else {
  //       console.log(result.message);
  //       toast.error(result.message);

  //       // throw new Error(result.message);
  //     }
  //   } catch (error) {
  //     toast.error(`An error occurred while purchasing the product`);
  //   }
  // };

  const handleConfirmPurchase = async (course: any) => {
    try {
      setLoading(true);
      const pdfId =
        typeof course.pdf === "string" ? course.pdf : course.pdf?.id;
      let fileName = course.pdf.filename;
      const id = course.id;
      const type = "course";

      if (fileName === "undefined" || fileName === null) {
        try {
          const req = await fetch(
            `${process.env.NEXT_PUBLIC_SERVER_URL}/api/product_files/${pdfId}`
          );
          const data = await req.json();
          fileName = data.filename;
        } catch (err) {
          console.log(err);
        }
      }

      if (
        !fileName ||
        fileName === "undefined" ||
        (fileName === null && !id) ||
        id === "undefined"
      ) {
        toast.error("Unable to downlaod file due to some reason");
        return;
      }

      // Attempt to download the file first
      try {
        const downloadResponse = await fetch(
          `${process.env.NEXT_PUBLIC_SERVER_URL}/api2/downloadFile/${type}/${id}/${fileName}/${user.id}`
        );
  
        // console.log("Downloading file", downloadResponse);
  
        if (!downloadResponse.ok) {
          toast.error("Failed to download file");
          return;
        }
  
        const blob = await downloadResponse.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.style.display = "none";
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
      } catch (downloadError) {
        console.error("Error during file download:", downloadError);
        // toast.error("Failed to download file");
        return;
      }
  

      // If download is successful, proceed with the purchase
      try {
        const purchaseResponse = await fetch(
          `${process.env.NEXT_PUBLIC_SERVER_URL}/api/courses/purchaseCourse`,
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
  
        const result = await purchaseResponse.json();
  
        if (purchaseResponse.ok) {
          toast.success("Course Purchase successful!");
          setIsModalOpen(false);
        } else {
          console.error("Purchase error:", result.message);
          toast.error(result.message);
        }
      } catch (purchaseError) {
        console.error("Error during course purchase:", purchaseError);
      }
    } catch (error) {
      console.error("Error during course purchase:", error);
      toast.error("An error occurred while purchasing the Course");
    } finally {
      setLoading(false);
    }
  };

  const handleCardClick = (course: Course) => {
    setShowAllDescription(course);
  };

  return (
    <>
      <Container>
        <Loader />
        <BackgroundGradientAnimation>
          <div className="absolute mt-32 inset-0 items-center justify-center font-bold px-4 pointer-events-none text-3xl text-center md:text-4xl lg:text-7xl">
            <div className="sm:text-5xl text-weight lg:text-6xl mx-auto font-normal text-white dark:text-neutral-400">
              Learn & Become
              <FlipWords words={words} /> <br />
            </div>
            <h1 className="text-xl md:text-3xl py-4 text-cyan-300 md:w-10/12 mx-auto">
              Explore the possibilities and start learning today!
            </h1>
          </div>
        </BackgroundGradientAnimation>

        <div className="w-11/12 mx-auto md:max-w-3xl lg:max-w-6xl justify-center">
          {/*
          <div className="pt-10">
            <h1 className="font-bold text-xl">Courses Available</h1>
            <hr className="border border-white my-2" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-20 gap-5 pt-8">
            {CARDS.map((CARD, index) => (
              <div key={index} className="flex justify-center">
                <CardStack items={CARDS} />
              </div>
            ))}
          </div> */}

          {/* <div className="pt-20">
            {" "}
            <div>
              <h1 className="py-4 font-bold text-xl">View all Courses</h1>
            </div>
            <NavigationMenu>
              <NavigationMenuList>
                <NavigationMenuItem>
                  <NavigationMenuTrigger>Beginner</NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <ul className="grid grid-cols-2 md:grid-cols-3 w-auto gap-3 p-4 md:w-[500px]  lg:w-[600px] ">
                      {Beginner.map((Beginner) => (
                        <ListItem
                          key={Beginner.title}
                          title={Beginner.title}
                        ></ListItem>
                      ))}
                    </ul>
                  </NavigationMenuContent>
                </NavigationMenuItem>
                <NavigationMenuItem>
                  <NavigationMenuTrigger>Intermediate</NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <ul className="grid grid-cols-2 md:grid-cols-3 w-auto gap-3 p-4 md:w-[500px]  lg:w-[600px] ">
                      {Intermediate.map((Intermediate) => (
                        <ListItem
                          key={Intermediate.title}
                          title={Intermediate.title}
                        ></ListItem>
                      ))}
                    </ul>
                  </NavigationMenuContent>
                </NavigationMenuItem>
                <NavigationMenuItem>
                  <NavigationMenuTrigger>Advance</NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <ul className="grid grid-cols-2 md:grid-cols-2 w-[500px] gap-3 p-4">
                      {Advance.map((Advance) => (
                        <ListItem
                          key={Advance.title}
                          title={Advance.title}
                        ></ListItem>
                      ))}
                    </ul>
                  </NavigationMenuContent>
                </NavigationMenuItem>
              </NavigationMenuList>
            </NavigationMenu>
          </div> 
          */}

          {/* <hr className="border border-white mb-7" /> */}
          {/* {/-------------------------------------------------table------------------------------------------------------/} */}

          {course.map((course: any, index: any) => (
            <div key={index}>
              <div
                className="px-0 mx-auto min-w-full py-4 rounded-lg pt-2 cursor-pointer"
                key={index}
                onClick={() => handleCardClick(course)}
              >
                <div
                  className="  from-indigo-600 to-indigo-700 text-white rounded-xl  
              hover:shadow-lg transition duration-200 shadow-input bg-gradient-to-br  border border-transparent hover:scale-[1.06]
              "
                >
                  <div className=" flex flex-col justify-between p-6 gap-1">
                    <div className="flex justify-between">
                      <div className="flex items-center">
                        <p className="text-4xl font-bold">{course.cost}</p>
                        <img
                          src={coinImage.src}
                          alt="Coin"
                          style={{ width: "28px", height: "35px" }}
                        />
                      </div>
                      <div className="flex justify-end gap-5 items-center">
                        <div className="flex items-center gap-1">
                          <Clock4 size={16} />
                          <p className="text-sm">{course.time}</p>
                        </div>

                        <p className="">{course.level}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 "></div>
                    <h4 className="text-3xl">{`${
                      course.title.length > 50
                        ? course.title.substring(0, 50) + "..."
                        : course.title
                    }`}</h4>
                    <div className="flex justify-between items-center gap-3">
                      <h4 className="text-md text-gray-300">
                        {`${
                          course.description.length > 100
                            ? course.description.substring(0, 120) + "..."
                            : course.description
                        }`}
                      </h4>
                      <div className=" flex justify-end gap-5 z-10">
                        {/* <p className="text-sm">3</p> */}
                        <button
                          className="bg-indigo-900 hover:bg-indigo-800 cursor-pointer px-4 rounded-lg py-1 items-center gap-1 hidden md:flex"
                          onClick={(e) => handleBuyNow(course, e)}
                        >
                          <Download /> Download
                        </button>
                      </div>
                    </div>
                    <div>
                      <button
                        className="bg-indigo-900 hover:bg-indigo-800 cursor-pointer px-4 rounded-lg py-1 flex items-center gap-1
                  md:hidden mt-2"
                        onClick={(e) => handleBuyNow(course, e)}
                      >
                        <Download /> Download
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}

          <h3 className=" text-center text-xl mt-24 py-2 font-bold">
            Learn and teach generative AI affordably with courses designed to
            enhance skills and share expertise.
          </h3>
          <h1 className="text-center py-4 text-xl font-bold">
            Join now to make AI education accessible to all!
          </h1>
        </div>
      </Container>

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
              The Course Price {selectedCourse.cost}
              <img
                src={coinImage.src}
                alt="Coin"
                style={{
                  width: "25px",
                  height: "27px",
                  display: "inline",
                  margin: "0px 4px 4px 2px",
                }}
              />
              will be deducted from your account for this purchase.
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
            <p className="text-2xl font-bold">{showAlldescription?.title}</p>
            <p className="text-lg">{showAlldescription?.description}</p>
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

export default AcademyPage;
