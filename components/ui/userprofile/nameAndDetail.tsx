import React, { useState } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { toast } from "sonner";
import debounce from "lodash.debounce";
import axios from "axios";
import { PencilIcon, Loader2, BadgeCheck, BadgeAlert, Gift } from "lucide-react";
import Link from "next/link";
import { Button } from "../button";

interface NameAndDetailProps {
  user: any;
}

interface FormData {
  user_name: string;
}

const NameAndDetail = ({user}:NameAndDetailProps) => {
    const [isEditing, setIsEditing] = useState(false);
    const [fnLoading, setFnLoading] = useState(false);
    const [usernameExists, setUsernameExists] = useState(false);
    const [username, setUsername] = useState(user?.name);
    const [loading, setLoading] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
        clearErrors
      } = useForm<FormData>();

    const [resendLoading, setResendLoading] = useState(false);

    const handleResendVerification = async () => {
      setResendLoading(true);
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/verify-email-resend`, {
          method: 'POST',
          credentials: 'include',
        });
        const data = await response.json();
        
        if (response.ok && data.success) {
          toast.success("Verification email sent! Please check your inbox.");
        } else {
          toast.error(data.message || "Failed to send verification email.");
        }
      } catch (error) {
        console.error("Resend error:", error);
        toast.error("Something went wrong. Please try again.");
      } finally {
        setResendLoading(false);
      }
    };

      const checkUsernameExists = async (user_name: string) => {
    try {
      const { data }: { data: CustomEndPointResponse } = await axios.post(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/check-username`,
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

      const handleSubmitUserName: SubmitHandler<FormData> = async (
    formData,
    event
  ) => {
    if (!user) {
      toast.error("Please login to use this space");
      return;
    }

    setFnLoading(true);

    try {
      const req = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/update-username`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            user_name: formData.user_name,
          }),
        }
      );
      const data = await req.json();
      setIsEditing(false);
      setFnLoading(false);
      if(req.ok){
        toast.success("Username Updated Successfully");
      }else{
        toast.error("Failed to update username");
      }
    } catch (err) {
      console.log(err);
      toast.error("User Update Failed, Please try again");
    }
  };

  const facebookLink = user?.socialMediaLinks?.facebook
    ? user.socialMediaLinks.facebook.startsWith("http")
      ? user.socialMediaLinks.facebook
      : `https://${user.socialMediaLinks.facebook}`
    : "#";

  const instagramLink = user?.socialMediaLinks?.instagram
    ? user.socialMediaLinks.instagram.startsWith("http")
      ? user.socialMediaLinks.instagram
      : `https://${user.socialMediaLinks.instagram}`
    : "#";

  const twitterLink = user?.socialMediaLinks?.twitter
    ? user.socialMediaLinks.twitter.startsWith("http")
      ? user.socialMediaLinks.twitter
      : `https://${user.socialMediaLinks.twitter}`
    : "#";

  const githubLink = user?.socialMediaLinks?.github
    ? user.socialMediaLinks.github.startsWith("http")
      ? user.socialMediaLinks.github
      : `https://${user.socialMediaLinks.github}`
    : "#";

  const discordLink = user?.socialMediaLinks?.discord
    ? user.socialMediaLinks.discord.startsWith("http")
      ? user.socialMediaLinks.discord
      : `https://${user.socialMediaLinks.discord}`
    : "#";
    
    return (
        <div className="mt-14 flex flex-col items-center">
          <form onSubmit={handleSubmit(handleSubmitUserName)}>
            <div className="flex justify-center items-center">
              {isEditing ? (
                <div>
                  <div className="flex">
                    <input
                      type="text"
                      {...register("user_name", {
                        required: {
                          value: true,
                          message: "Please enter a username",
                        },
                        minLength: {
                          value: 4,
                          message:
                            "Username must be at least 4 characters long",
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
                      onKeyDown={(e) => {
                        if (e.key === ' ') {
                          e.preventDefault() // Prevent space key input
                        }
                      }}
                      className="border border-gray-300 px-2 py-1 rounded text-indigo-900"
                      autoFocus
                    />
                    <Button
                      type="submit"
                      className="ml-2 text-white bg-blue-500 px-3 py-1 rounded"
                    >
                      {fnLoading ? 
                      <>
                        Saving <Loader2 className="ml-1 h-4 w-4 spin-animation" />
                      </> : 'Save'}
                    </Button>
                  </div>
                  <div className="min-h-[20px]">
                    {loading && (
                      <p className="text-yellow-200 text-sm">
                        checking username...
                      </p>
                    )}
                    {!loading && usernameExists && (
                      <p className="text-yellow-200 text-xs mt-1">
                        Username already exists. Please choose another.
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <h4 className="text-xl font-bold">{username}</h4>
                   {user?.isVerified ? (
                      <div className="group relative">
                        <BadgeCheck className="w-5 h-5 text-green-500" />
                        <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-800 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                          Verified
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <div className="group relative">
                          <BadgeAlert className="w-5 h-5 text-yellow-500" />
                           <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-800 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                            Not Verified
                          </span>
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="h-7 text-xs border-yellow-500/50 text-yellow-500 hover:text-yellow-400 hover:bg-yellow-500/10"
                          onClick={handleResendVerification}
                          disabled={resendLoading}
                        >
                          {resendLoading ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : null}
                          {resendLoading ? 'Sending...' : 'Verify Email'}
                        </Button>
                      </div>
                    )}
                </div>
              )}

              {!isEditing && (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="ml-2"
                >
                  <PencilIcon className="w-4 h-5" />
                </button>
              )}
            </div>
          </form>
          <div className="flex mt-8 lg:mt-4 items-center lg:items-start lg:justify-start justify-center space-x-6 text-primary">
            <Link
              className="hover:text-indigo-500"
              href={facebookLink}
              target="_blank"
              rel="noreferrer"
            >
              <span className="sr-only"> Facebook </span>
              <svg
                className="w-6 h-6"
                fill="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z"
                  clipRule="evenodd"
                />
              </svg>
            </Link>
            <Link
              className="hover:text-indigo-500"
              href={instagramLink}
              target="_blank"
              rel="noreferrer"
            >
              <span className="sr-only"> Instagram </span>
              <svg
                className="w-6 h-6"
                fill="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z"
                  clipRule="evenodd"
                />
              </svg>
            </Link>
            <Link
              className="hover:text-indigo-500"
              href={twitterLink}
              target="_blank"
              rel="noreferrer"
            >
              <span className="sr-only"> Twitter </span>
              <svg
                className="w-5 h-5"
                viewBox="0 0 396 396"
                fill="currentColor"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M301.026 37.125H355.608L236.362 173.415L376.645 358.875H266.805L180.774 246.394L82.335 358.875H27.72L155.265 213.097L20.691 37.125H133.32L211.084 139.936L301.026 37.125ZM281.869 326.205H312.114L116.886 68.079H84.4305L281.869 326.205Z" />
              </svg>
            </Link>
            <Link
              className="hover:text-indigo-500"
              href={githubLink}
              target="_blank"
              rel="noreferrer"
            >
              <span className="sr-only"> GitHub </span>
              <svg
                className="w-6 h-6"
                fill="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                  clipRule="evenodd"
                />
              </svg>
            </Link>
            <Link
              className="hover:text-indigo-500"
              href={discordLink}
              target="_blank"
              rel="noreferrer"
            >
              <span className="sr-only"> Discord </span>
              <svg
                className="w-6 h-6"
                fill="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M20.317 4.369a19.791 19.791 0 00-4.885-1.515.074.074 0 00-.079.037 13.9 13.9 0 00-.608 1.248 19.22 19.22 0 00-5.785 0 13.365 13.365 0 00-.617-1.248.077.077 0 00-.079-.037c-1.692.295-3.343.82-4.885 1.515a.064.064 0 00-.029.025C.533 9.473-.32 14.444.099 19.378a.08.08 0 00.031.056 19.982 19.982 0 005.996 3.044.078.078 0 00.084-.028 13.452 13.452 0 001.144-1.87.077.077 0 00-.041-.108 13.123 13.123 0 01-1.872-.903.078.078 0 01-.008-.13c.125-.094.25-.192.371-.291a.075.075 0 01.077-.01c3.927 1.832 8.18 1.832 12.061 0a.075.075 0 01.079.009c.122.1.247.198.372.291a.078.078 0 01-.006.13 12.62 12.62 0 01-1.873.903.077.077 0 00-.04.109c.362.654.765 1.288 1.144 1.87a.078.078 0 00.084.028 19.953 19.953 0 006.001-3.044.08.08 0 00.031-.056c.512-5.308-.883-10.258-4.452-14.984a.067.067 0 00-.03-.025zM8.02 15.331c-1.185 0-2.167-1.086-2.167-2.419 0-1.333.955-2.419 2.167-2.419 1.217 0 2.202 1.092 2.173 2.419 0 1.333-.955 2.419-2.173 2.419zm7.959 0c-1.185 0-2.167-1.086-2.167-2.419 0-1.333.955-2.419 2.167-2.419 1.217 0 2.202 1.092 2.173 2.419 0 1.333-.955 2.419-2.173 2.419z" />
              </svg>
            </Link>
            <Link
              className="hover:text-indigo-500 flex items-center gap-2"
              href="/dashboard/refer-and-earn"
              prefetch
            >
              <span className="sr-only"> Refer & Earn </span>
              <Gift className="w-6 h-6" />
              <span className="text-sm font-medium hidden md:block">Refer & Earn</span>
            </Link>
          </div>
        </div>
    );
};

export default NameAndDetail;