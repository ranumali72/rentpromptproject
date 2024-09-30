"use client";
import React, { useState } from "react";
import { motion } from "framer-motion";
import { SpaceModal } from "@/components/SpaceModal";
import { useForm, SubmitHandler } from "react-hook-form";
import { toast } from "sonner";
import { User } from "@/server/payload-types";
import { useRouter, useSearchParams } from "next/navigation";
import axios from "axios";
import debounce from "lodash.debounce";

interface UserJourneyProps {
  isModalOpen: boolean;
  setIsModalOpen: any;
  user: User | null;
}

type FormData = {
  user_name: string;
  enterprise: boolean;
  profession: string;
  interests: string;
  over18: boolean;
};

const UserJourney = ({
  isModalOpen,
  setIsModalOpen,
  user,
}: UserJourneyProps) => {
  const searchParams = useSearchParams();
  const [step, setStep] = useState(1);
  const [username, setUsername] = useState(""); // Store username input
  const [usernameExists, setUsernameExists] = useState(false);
  const [loading, setLoading] = useState<boolean>(false);
  const redirectTo = searchParams.get("from") || "/";
  const router = useRouter();

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
    watch,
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
        // toast.error(data.message);
        return true;
      } else {
        return false;
      }

      // toast.success(`Verification email sent to ${email}.`);
      // router.push("/verify-email?to=" + email);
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

  const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const enteredUsername = e.target.value;
    setUsername(enteredUsername);
    setUsernameExists(false);
    if (enteredUsername.length >= 4) {
      debouncedCheckUsernameExists(enteredUsername);
    }
  };

  const handleNext = () => {
    // if (step === 1 && !userType) {
    //   alert("Please select if you are an Enterprise or Individual.");
    // } else if (step === 2 && !role) {
    //   alert("Please select a role.");
    // } else if (step === 3 && (!is18 || hobbies.length === 0)) {
    //   alert("Please confirm you are 18 and select at least one interest.");
    // } else {
    //   setStep(step + 1);
    // }
    setStep(step + 1);
  };

  const handleSkip = () => {
    setIsModalOpen(false);
    router.push("/");
  };

  const onSubmit: SubmitHandler<FormData> = async (formData, event) => {
    // console.log("journey formData>>>>>>>>>>>>>", formData);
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
            enterprise: formData.enterprise,
            genInfo: {
              profession: formData.profession,
              interests: formData.interests,
            },
            over18: formData.over18,
          }),
        }
      );
      const data = await req.json();
      //   console.log("data>>>>>>>>>>>>>>>>>", data);
      if (redirectTo === "/verify-email") {
        toast.success("Thanks for your time, Welcome to RentPrompts.");
        router.push("/");
      } else {
        toast.success("Thanks for your time.");
        router.push(redirectTo);
      }
      setIsModalOpen(false);
      setLoading(false);
    } catch (err) {
      console.log(err);
      toast.error("User Update Failed, Please try again");
    }
  };

  const handlePrevious = () => {
    setStep(step - 1);
  };

  return (
    // <div className="flex justify-center items-center min-h-screen bg-gradient-to-r from-blue-500 to-purple-500 relative">
    // <div className="absolute inset-0 bg-black bg-opacity-20 backdrop-blur-lg"></div>
    <SpaceModal
      title="For best experience at Rentprompts"
      description="It won't take long"
      isOpen={isModalOpen}
      onClose={() => setIsModalOpen(false)}
    >
      <div className="relative z-10 max-w-lg w-full mx-4 md:mx-0">
        <div className="mb-4 h-2 bg-gray-700 rounded">
          <div
            className="h-full bg-indigo-200 rounded"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
        <form onSubmit={handleSubmit(onSubmit)} encType="multipart/form-data">
          {step === 1 && (
            <motion.div
              className="bg-gradient-to-r from-blue-500 to-purple-500 text-white p-8 rounded-lg shadow-lg transition-transform duration-300"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <div className="text-lg font-semibold mb-3 text-white">
                Enter a username
              </div>
              <div className="flex gap-4 w-full">
                <label className="flex items-center w-full">
                  <input
                    className="w-full bg-transparent border border-indigo-800 p-2 rounded-lg placeholder:text-gray-200"
                    type="text"
                    placeholder="@username"
                    {...register("user_name", {
                      required: "Please enter a username",
                      minLength: {
                        value: 4,
                        message: "Username must be at least 4 characters long",
                      },
                      validate: () => {
                        if (username.length >= 4) {
                          return !usernameExists || "Username already exists";
                        }
                        return true;
                      },
                    })}
                    onChange={handleUsernameChange} // No need for onBlur now
                    value={username}
                  />
                </label>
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
                  <label className="flex items-center">
                    <input
                      type="radio"
                      value="false"
                      {...register("enterprise", {
                        required:
                          "Please select if you are an Enterprise or Individual.",
                      })}
                    />
                    <span className="ml-2">Individual</span>
                  </label>

                  <label className="flex items-center">
                    <input
                      type="radio"
                      value="true"
                      {...register("enterprise", {
                        required:
                          "Please select if you are an Enterprise or Individual.",
                      })}
                    />
                    <span className="ml-2">Enterprise</span>
                  </label>
                </div>
                {errors.enterprise && (
                  <p className="text-yellow-200 text-xs mt-1">
                    {errors.enterprise.message}
                  </p>
                )}
              </div>

              <div className="flex justify-between mt-2">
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
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              className="bg-gradient-to-r from-blue-500 to-purple-500 text-white p-8 rounded-lg shadow-lg transition-transform duration-300"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <h2 className="text-2xl font-bold mb-6 text-white">
                📝 What is your role?
              </h2>

              <div className="mb-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {["Developer", "Student", "Professional", "Entrepreneur"].map(
                    (r) => (
                      <label
                        key={r}
                        className="flex items-center p-4 border border-indigo-800 rounded-lg transition-all duration-300 hover:bg-gray-800 cursor-pointer"
                      >
                        <input
                          type="radio"
                          value={r}
                          {...register("profession", {
                            required: "Please select a role.",
                          })}
                          checked={watch("profession") === r}
                          onChange={() => setValue("profession", r)}
                          className="mr-2"
                        />
                        <span className="font-medium">{r}</span>
                      </label>
                    )
                  )}
                </div>
                {errors.profession && (
                  <p className="text-yellow-200 text-xs mt-1">
                    {errors.profession.message}
                  </p>
                )}
              </div>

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
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              className="bg-gradient-to-r from-blue-500 to-purple-500 text-white p-8 rounded-lg shadow-lg transition-transform duration-300"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <h2 className="text-2xl font-bold mb-6 text-white">
                🎨 What is your interest?
              </h2>

              <div className="mb-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    "Marketer",
                    "Education",
                    "Content Creator",
                    "Advertising",
                    "Product Design",
                  ].map((interest) => (
                    <label
                      key={interest}
                      className="flex items-center p-4 border border-indigo-800 rounded-lg transition-all duration-300 hover:bg-gray-800 cursor-pointer"
                    >
                      <input
                        type="radio"
                        value={interest}
                        {...register("interests", {
                          required: "Please select your interest",
                        })}
                        className="mr-2"
                      />
                      <span className="font-medium">{interest}</span>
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
                  I confirm that I'm 18 years or older
                </label>
                {errors.over18 && (
                  <p className="text-yellow-200 text-xs mt-1">
                    {errors.over18.message}
                  </p>
                )}
              </div>

              <div className="flex justify-between mt-6">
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
            </motion.div>
          )}
        </form>
      </div>
    </SpaceModal>
  );
};

export default UserJourney;
