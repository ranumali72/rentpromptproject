"use client";
import React, { useState } from "react";
import { SpaceModal } from "@/components/SpaceModal";
import { useForm, SubmitHandler } from "react-hook-form";
import { toast } from "sonner";
import { User } from "@/server/payload-types";
import { useRouter, useSearchParams } from "next/navigation";
import axios from "axios";
import debounce from "lodash.debounce";
import Link from "next/link";
import { Button } from "./ui/button";

const User_Interests = [
  {
    label: "Prompt Engineering",
    value: "prompt engineering" as const,
  },
  {
    label: "Content Creation",
    value: "content creation" as const,
  },
  {
    label: "Assets",
    value: "assets" as const,
  },
  {
    label: "AI Applications",
    value: "ai applications" as const,
  },
  {
    label: "Learning and Courses",
    value: "learning and courses" as const,
  },
  {
    label: "Blogs",
    value: "blogs" as const,
  },
  {
    label: "Bounties",
    value: "bounties" as const,
  },
  {
    label: "Community Collaboration",
    value: "community collaboration" as const,
  },
];

const Professions = [
  { value: "engineer", label: "Engineer" },
  { value: "artist", label: "Artist" },
  { value: "content creator", label: "Content Creator" },
  { value: "designer", label: "Designer" },
  { value: "developer", label: "Developer" },
  { value: "marketer", label: "Marketer" },
  { value: "researcher", label: "Researcher" },
  { value: "teacher", label: "Teacher" },
  { value: "writer", label: "Writer" },
  { value: "other", label: "Other" },
];

const EnterpriseStageThree = [
  {
    name: "For Create Bounty",
    link: "/bounties",
  },
  {
    name: "For Create Private or Public AI App",
    link: "/sell/collections/rapps?limit=10",
  },
  {
    name: "Affiliate with Community Members",
    link: "/community",
  },
  {
    name: "Visit Services for Custom AI Solutions",
    link: "/services#write-to-us",
  },
];

interface UserJourneyProps {
  isModalOpen: boolean;
  setIsModalOpen: any;
  user: User | null;
}

type FormData = {
  user_name: string;
  userType: string;
  profession: string;
  otherProfession?: string;
  interests: string[];
  over18: boolean;
};

const UserJourney = ({
  isModalOpen,
  setIsModalOpen,
  user,
}: UserJourneyProps) => {
  // const searchParams = useSearchParams();
  const [step, setStep] = useState(1);
  const [username, setUsername] = useState(""); // Store username input
  const [usernameExists, setUsernameExists] = useState(false);
  const [userTypeInput, setUserTypeInput] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [redirectLink, setRedirectLink] = useState<string | null>(null);
  // const redirectTo = searchParams.get("from") || "/";
  const [selectedUserType, setSelectedUserType] = useState("");
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    clearErrors,
  } = useForm<FormData>();

  const totalSteps = 3;
  const progressPercentage = (step / totalSteps) * 100;

  const checkUsernameExists = async (user_name: string) => {
    try {
      const { data }: { data: CustomEndPointResponse } = await axios.post(
        `/api2/user/check-username`,
        {
          user_name,
        }
      );
      if (data.success === false) {
        return true;
      } else {
        return false;
      }
    } catch (error) {
      console.error("Error checking username:", error);
      return false;
    }
  };

  const debouncedCheckUsernameExists = debounce(async (user_name) => {
    setLoading(true);
    try {
      const exists = await checkUsernameExists(user_name);
      setUsernameExists(exists); // Update the state based on response
      setLoading(false);
    } catch (error) {
      setLoading(false);
      console.error("Error checking username:", error);
    }
  }, 200);

  const handleOptionChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setUserTypeInput(event.target.value); // Update state with selected value
    setSelectedUserType(event.target.value);
  };

  const handleNext = async () => {
    setStep(step + 1);
  };

  const handleSkip = () => {
    setIsModalOpen(false);
    router.push("/");
  };

  const onSubmit: SubmitHandler<FormData> = async (formData, event) => {
    // console.log("journey formData>>>>>>>>>>>>>", formData);
    const profession =
      formData.profession === "other"
        ? formData.otherProfession
        : formData.profession;
    setLoading(true);
    try {
      const req = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/users/${user?.id}`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            user_name: formData.user_name,
            userType: formData.userType,
            genInfo: {
              profession: profession,
              interests: formData.interests,
            },
            over18: formData.over18,
          }),
        }
      );
      const data = await req.json();
      // console.log("data>>>>>>>>>>>>>>>>>", data);
      if (data.message === "Updated successfully.") {
        toast.success("Thanks for your time, Welcome to RentPrompts.");
        
        setLoading(false);
        if(redirectLink) {
        router.push(redirectLink);
        } else {
          router.push("/");
        }
      } 
      // else {
      //   toast.success("Thanks for your time.");
      //   router.push(redirectTo);
      // }
    } catch (err) {
      console.log(err);
      toast.error("User Update Failed, Please try again");
    }
  };

  const handlePrevious = () => {
    setStep(step - 1);
  };

  const watchProfession = watch("profession");

  return (
    // <div className="flex justify-center items-center min-h-screen bg-gradient-to-r from-blue-500 to-purple-500 relative">
    // <div className="absolute inset-0 bg-black bg-opacity-20 backdrop-blur-lg"></div>
    <SpaceModal
      title="For best experience at Rentprompts"
      description="It won't take long"
      isOpen={isModalOpen}
      onClose={() => setIsModalOpen(false)}
    >
      <div className="relative z-10 max-w-lg w-full ml-0 mr-2 md:mx-0">
        <div className="mb-4 h-2 bg-gray-700 rounded">
          <div
            className="h-full bg-indigo-200 rounded"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
        <form onSubmit={handleSubmit(onSubmit)} encType="multipart/form-data">
          {step === 1 && (
            <div className="bg-gradient-to-r from-blue-500 to-purple-500 text-white p-8 rounded-lg shadow-lg transition-transform duration-300">
              <div className="text-lg font-semibold mb-3 text-white">
                Enter a username
              </div>
              <div className="flex gap-4 w-full">
                <input
                  className="w-full bg-transparent border border-indigo-800 p-2 rounded-lg placeholder:text-gray-200"
                  type="text"
                  placeholder="@username"
                  {...register("user_name", {
                    required: {
                      value: true,
                      message: "Please enter a username",
                    },
                    minLength: {
                      value: 4,
                      message: "Username must be at least 4 characters long",
                    },
                    validate: () => {
                      if (usernameExists) return "Username already exists";
                      return true;
                    },
                  })}
                  onChange={(e) => {
                    const enteredUsername = e.target.value;
                    setUsername(enteredUsername);
                    if (
                      errors.user_name?.type === "required" &&
                      enteredUsername.length > 0
                    ) {
                      clearErrors("user_name");
                    }
                    debouncedCheckUsernameExists(enteredUsername);
                  }}
                  value={username}
                />
              </div>
              {loading && <p>Checking username...</p>}
              {errors.user_name && (
                <p className="text-yellow-200 text-xs mt-1">
                  {errors.user_name.message}
                </p>
              )}
              {usernameExists && (
                <p className="text-yellow-200 text-xs mt-1">
                  Username already exists. Please choose another.
                </p>
              )}

              <div className="mt-6">
                <div className="text-lg font-semibold mb-2 text-white">
                  Are you an enterprise or an individual?
                </div>
                <div className="flex gap-4">
                  <label className={`flex items-center`}>
                    <input
                      type="radio"
                      id="individual"
                      name="userType"
                      value="individual"
                      {...register("userType", {
                        required: "You have to choose one",
                      })}
                      onChange={handleOptionChange}
                    />
                    <span
                      className={`ml-2 ${selectedUserType === "individual" ? "text-white font-bold text-lg" : ""}`}
                    >
                      Individual
                    </span>
                  </label>

                  <label className={`flex items-center `}>
                    <input
                      type="radio"
                      id="enterprise"
                      name="userType" // Same name to make it mutually exclusive
                      value="enterprise"
                      {...register("userType", {
                        required: "You have to choose one",
                      })}
                      onChange={handleOptionChange}
                    />
                    <span
                      className={`ml-2 ${selectedUserType === "enterprise" ? "text-white font-bold text-xl" : ""}`}
                    >
                      Enterprise
                    </span>
                  </label>
                </div>
                {errors.userType && (
                  <p className="text-yellow-200 text-xs mt-1">
                    {errors.userType.message}
                  </p>
                )}
              </div>

              <div className="flex justify-between mt-9">
                <button
                  onClick={handleSkip}
                  className="py-2 rounded hover:border-gray-700/50 transition duration-300 transform hover:scale-105 text-gray-400"
                >
                  Skip
                </button>
                <button
                  onClick={handleSubmit(() => handleNext())} // Ensure validation runs before moving to the next step
                  className="px-4 py-2 border border-white bg-white text-blue-700  rounded transition duration-300 transform hover:border-purple-400/50 hover:scale-105 shadow-lg"
                >
                  Next
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="bg-gradient-to-r from-blue-500 to-purple-500 text-white p-6 rounded-lg shadow-lg transition-transform duration-300">
              {userTypeInput === "individual" ? (
                <>
                  <h2 className="text-2xl font-bold mb-6 text-white">
                    📝 What is your role?
                  </h2>

                  <div className="mb-6">
                    <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-2 gap-4">
                      {Professions.map((option) => (
                        <div key={option.value}>
                          <label className="flex overflow-hidden whitespace-normal justify-start text-sm px-3 py-2 border border-indigo-800 rounded-lg transition-all duration-300 hover:bg-gray-800 cursor-pointer">
                            <input
                              type="radio"
                              value={option.value}
                              {...register("profession", {
                                required: true,
                              })}
                              // onChange={() => setSelectedProfession(option.value)}
                              className="text-sm"
                            />
                            <span className="font-medium ml-0 sm:ml-2">{option.label}</span>
                          </label>
                        </div>
                      ))}
                      {watchProfession === "other" && (
                        <div>
                          <label>Enter your Role</label>
                          <input
                            className="bg-transparent border border-indigo-800 rounded-lg p-4 mt-2"
                            type="text"
                            {...register("otherProfession", {
                              required: watchProfession === "other",
                            })}
                          />
                          {errors.otherProfession && (
                            <p>This field is required</p>
                          )}
                        </div>
                      )}

                      {errors.profession && <p>Please select a profession</p>}
                    </div>
                    {errors.profession && (
                      <p className="text-yellow-200 text-xs mt-1">
                        {errors.profession.message}
                      </p>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <h2 className="text-2xl font-bold mb-2 text-white">
                    Features for you
                  </h2>

                  <div className="mb-10 p-3 flex flex-col gap-2">
                    <div className="list-item">
                      Challenge our Community by giving them Bounties
                    </div>
                    <div className="list-item">
                      Empower your workforce, Increase efficiency by creating
                      Private or Public AI apps
                    </div>
                    <div className="list-item">
                      Affiliate with Community Members and Generate leads
                    </div>
                    <div className="list-item">
                      Get your own custom AI solutions by visiting Services
                    </div>
                  </div>
                </>
              )}

              <div className="flex justify-between">
                <button
                  onClick={handlePrevious}
                  className="px-4 py-2 border border-gray-600 rounded bg-indigo-600 text-white hover:border-gray-700/50 transition duration-300 transform hover:scale-105"
                >
                  Prev
                </button>
                <button
                  onClick={handleSubmit(() => handleNext())} // Ensure validation runs before moving to the next step
                  className="px-4 py-2 border border-white bg-white text-blue-700 rounded transition duration-300 transform hover:border-purple-400/50 hover:scale-105 shadow-lg"
                >
                  Next
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="bg-gradient-to-r from-blue-500 to-purple-500 text-white p-3 md:p-8 rounded-lg shadow-lg transition-transform duration-300">
              {userTypeInput === "individual" ? (
                <>
                  <h2 className="text-2xl font-bold mb-6 text-white">
                    🎨 What is your interest?
                  </h2>

                  <div className="mb-6">
                    <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-2 gap-4">
                      {User_Interests.map((interest, i) => (
                        <label
                          key={i}
                          className="flex overflow-hidden whitespace-normal items-center text-sm  p-0 px-2 py-2 md:px-2 md:py-2 border border-indigo-800 rounded-lg transition-all duration-300 hover:bg-gray-800 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            value={interest.value}
                            {...register("interests", {
                              validate: {
                                atLeastOne: (value) =>
                                  value.length > 0 ||
                                  "Please select at least one tag",
                              },
                            })}
                            className="mr-2"
                          />
                          <span className="font-medium">{interest.label}</span>
                        </label>
                      ))}
                    </div>
                    {errors.interests && (
                      <p className="text-yellow-200 text-xs mt-1">
                        {errors.interests.message}
                      </p>
                    )}
                  </div>

                  <div className="mb-4">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        id="over18"
                        name="over18"
                        {...register("over18", {
                          required: "You must accept above condition",
                        })}
                        className="mr-2"
                      />
                      I confirm that I&apos;m 18 years or older
                    </label>
                    {errors.over18 && (
                      <p className="text-yellow-200 text-xs mt-1">
                        {errors.over18.message}
                      </p>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <h2 className="text-2xl font-bold mb-7 text-white">
                    Pages you might want to explore
                  </h2>
                  <div className="flex flex-col gap-2">
                    {EnterpriseStageThree.map((item, index) => {
                      return (
                        <div key={index} className="flex justify-between">
                          <div className="text-base font-bold">
                            - {item.name}
                          </div>
                          <Button type="submit"
                            onClick={(e) => {
                              setRedirectLink(item.link);
                            }}
                            className="text-sm ml-3 w-max bg-gradient-to-br from-cyan-600 to-indigo-700 border border-indigo-800 px-2 p-1 rounded-2xl"
                          >
                            Explore now
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              <div className="flex justify-between mt-6 md:mt-12">
                <button
                  onClick={handlePrevious}
                  className="px-4 py-2 border border-indigo-500 bg-indigo-600 text-white rounded hover:border-gray-700/50 transition duration-300 transform hover:scale-105 "
                >
                  Prev
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 border border-white bg-white text-indigo-700 bg-transparent rounded transition-all duration-300 transform hover:scale-105 shadow-lg hover:border-green-800"
                >
                  Submit
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </SpaceModal>
  );
};

export default UserJourney;
