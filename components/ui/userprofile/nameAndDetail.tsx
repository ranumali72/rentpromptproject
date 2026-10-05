import React, { useState, useEffect } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { toast } from "sonner";
import debounce from "lodash.debounce";
import axios from "axios";
import { PencilIcon, Loader2, BadgeCheck, BadgeAlert, Gift, Eye } from "lucide-react";
import Link from "next/link";
import { Button } from "../button";
import { useUser } from "@/app/context/UserContext";

interface NameAndDetailProps {
  user: any;
  rappCount?: number;
}

interface FormData {
  user_name: string;
}

const NameAndDetail = ({user, rappCount = 0}:NameAndDetailProps) => {
    const { refreshUser } = useUser();
    const [isEditing, setIsEditing] = useState(false);
    const [fnLoading, setFnLoading] = useState(false);
    const [usernameExists, setUsernameExists] = useState(false);
    const [username, setUsername] = useState(user?.user_name || user?.name || "");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
      setUsername(user?.user_name || user?.name || "");
    }, [user]);

    const calculateCompleteness = () => {
      let score = 0;
      const total = 10;

      if (user?.profileImage) score++;
      if (user?.coverImage) score++;
      if (user?.user_name || user?.name) score++;
      if (user?.genInfo?.age) score++;
      if (user?.genInfo?.education) score++;
      if (user?.genInfo?.gender) score++;
      if (user?.genInfo?.skills) score++;
      if (user?.genInfo?.profession) score++;
      if (user?.genInfo?.interests && user?.genInfo?.interests.length > 0) score++;
      
      const hasSocial = user?.socialMediaLinks && Object.values(user.socialMediaLinks).some(link => !!link);
      if (hasSocial) score++;

      return Math.min(Math.round((score / total) * 100), 100);
    };

    const completeness = calculateCompleteness();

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
      if(req.ok){
        await refreshUser();
        setIsEditing(false);
        setFnLoading(false);
        toast.success("Username Updated Successfully");
      }else{
        setIsEditing(false);
        setFnLoading(false);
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
        <div className="mt-4 flex flex-col md:flex-row md:items-start justify-between gap-4 w-full pl-0 md:pl-56 px-4 md:px-0 pt-8 md:pt-0 items-center md:items-start text-center md:text-left">
          <div className="flex flex-col items-center md:items-start w-full md:w-auto">
            <form onSubmit={handleSubmit(handleSubmitUserName)} className="w-full">
              <div className="w-full">
                {isEditing ? (
                  <div className="flex flex-col w-full sm:w-auto">
                    <div className="flex items-center">
                      <input
                        type="text"
                        {...(() => {
                          const { onChange, onBlur, ...rest } = register("user_name", {
                            required: {
                              value: true,
                              message: "Please enter a username",
                            },
                            minLength: {
                              value: 4,
                              message:
                                "Username must be at least 4 characters long",
                            },
                            maxLength: {
                              value: 15,
                              message: "Username cannot exceed 15 characters",
                            },
                            validate: () => {
                              if (usernameExists) return "Username already exists";
                              return true;
                            },
                          });
                          return rest;
                        })()}
                        maxLength={15}
                        onChange={(e) => {
                          register("user_name").onChange(e);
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
                          if (e.key === 'Escape') {
                            setIsEditing(false);
                            setUsername(user?.user_name || user?.name || "");
                            clearErrors("user_name");
                          }
                        }}
                        onBlur={(e) => {
                          register("user_name").onBlur(e);
                          if (!e.currentTarget.form?.contains(e.relatedTarget as Node)) {
                            setIsEditing(false);
                            setUsername(user?.user_name || user?.name || "");
                            clearErrors("user_name");
                          }
                        }}
                        className="border border-white/10 bg-slate-950 px-3 py-1.5 rounded-lg text-white text-sm outline-none focus:border-indigo-500 transition-all"
                        autoFocus
                      />
                      <Button
                        type="submit"
                        size="sm"
                        onMouseDown={(e) => e.preventDefault()}
                        className="ml-2 text-white bg-indigo-600 hover:bg-indigo-700 px-3.5 rounded-lg text-xs font-semibold transition-all h-[34px] !min-h-0"
                      >
                        {fnLoading ? 
                        <>
                          Saving <Loader2 className="ml-1 h-3.5 w-3.5 animate-spin" />
                        </> : 'Save'}
                      </Button>
                    </div>
                    <div className="min-h-[20px] mt-1 text-left">
                      {loading && (
                        <p className="text-yellow-500/80 text-xs">
                          checking username...
                        </p>
                      )}
                      {!loading && usernameExists ? (
                        <p className="text-yellow-500/80 text-xs">
                          Username already exists. Please choose another.
                        </p>
                      ) : errors.user_name?.message ? (
                        <p className="text-red-500/80 text-xs">
                          {errors.user_name.message}
                        </p>
                      ) : null}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center md:items-start gap-y-4 w-full max-w-full">
                    <div className="flex items-center gap-2 max-w-full flex-wrap">
                      <h4 className="text-5xl md:text-3xl font-bold text-white tracking-tight leading-tight break-all">
                        {username && username.length > 15 ? `${username.substring(0, 15)}...` : username}
                      </h4>
                      {!isEditing && (
                        <button
                          type="button"
                          onClick={() => setIsEditing(true)}
                          className="p-1 hover:bg-white/5 rounded-md transition-all text-slate-400 hover:text-white shrink-0"
                        >
                          <PencilIcon className="w-4 h-4" />
                        </button>
                      )}

                      {/* Verified / Not Verified tags next to Edit button */}
                      {user?.isVerified ? (
                        <div className="group relative">
                          <BadgeCheck className="w-5 h-5 text-emerald-500 fill-emerald-500/10" />
                          <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-900 border border-white/10 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                            Verified
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <div className="group relative">
                            <BadgeAlert className="w-5 h-5 text-amber-500" />
                            <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-900 border border-white/10 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                              Not Verified
                            </span>
                          </div>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="h-7 text-xs border-amber-500/30 text-amber-500 hover:text-amber-400 hover:bg-amber-500/10 rounded-md bg-transparent"
                            onClick={handleResendVerification}
                            disabled={resendLoading}
                          >
                            {resendLoading ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : null}
                            {resendLoading ? 'Sending...' : 'Verify Email'}
                          </Button>
                        </div>
                      )}
                    </div>
                    
                    {username && username.length > 15 && <div className="w-full h-0 md:h-1" />}

                    <div className="flex items-center gap-2.5 shrink-0 flex-wrap justify-center">

                      <div className="creator-shine-tag flex items-center bg-indigo-600 border border-white/10 text-white text-sm px-3.5 py-1 rounded-full font-semibold shadow-md shadow-black/80">
                        <span className="capitalize">{user?.genInfo?.profession || "Creator"}</span>
                      </div>

                      {completeness < 100 && (
                        <div className="creator-shine-tag flex items-center gap-2 bg-black border border-white/10 text-white text-sm px-3.5 py-1 rounded-full font-semibold shadow-md shadow-black/80">
                          <span>Profile {completeness}%</span>
                          <div className="w-12 h-1 bg-white/10 rounded-full overflow-hidden">
                            <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${completeness}%` }} />
                          </div>
                        </div>
                      )}
                    </div>

                    <style dangerouslySetInnerHTML={{ __html: `
                      @keyframes shine-sweep {
                        0% { transform: translateX(-100%); }
                        50%, 100% { transform: translateX(100%); }
                      }
                      .creator-shine-tag {
                        position: relative;
                        overflow: hidden;
                      }
                      .creator-shine-tag::after {
                        content: '';
                        position: absolute;
                        top: 0; left: -50%; width: 200%; height: 100%;
                        background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2) 50%, transparent);
                        transform: translateX(-100%);
                        animation: shine-sweep 3s infinite ease-in-out;
                      }
                    `}} />
                  </div>
                )}
              </div>
            </form>

            {/* Posts, Followers & Following Stats */}
            <div className="flex items-center justify-center md:justify-start gap-8 text-base font-semibold text-white mt-[10px] w-full">
              <span>{user?.followersLength ?? 0} followers</span>
              <span>{user?.followingLength ?? 0} following</span>
            </div>
          </div>

          {/* Social icons and Refer button column aligned to the right on desktop */}
          <div className="flex flex-row md:flex-col items-center md:items-end justify-center md:justify-end gap-5 md:gap-3.5 mt-0 w-full md:w-auto flex-wrap">
            <div className="flex items-center gap-3.5 shrink-0">
              <Link
                className="transition-all text-slate-400 hover:text-white shrink-0"
                href={facebookLink}
                target="_blank"
                rel="noreferrer"
              >
                <span className="sr-only"> Meta </span>
                <svg className="w-[24px] h-[24px]" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true">
                  <path fillRule="evenodd" d="M8.217 5.243C9.145 3.988 10.171 3 11.483 3 13.96 3 16 6.153 16.001 9.907c0 2.29-.986 3.725-2.757 3.725-1.543 0-2.395-.866-3.924-3.424l-.667-1.123-.118-.197a55 55 0 0 0-.53-.877l-1.178 2.08c-1.673 2.925-2.615 3.541-3.923 3.541C1.086 13.632 0 12.217 0 9.973 0 6.388 1.995 3 4.598 3q.477-.001.924.122c.31.086.611.22.913.407.577.359 1.154.915 1.782 1.714m1.516 2.224q-.378-.615-.727-1.133L9 6.326c.845-1.305 1.543-1.954 2.372-1.954 1.723 0 3.102 2.537 3.102 5.653 0 1.188-.39 1.877-1.195 1.877-.773 0-1.142-.51-2.61-2.87zM4.846 4.756c.725.1 1.385.634 2.34 2.001A212 212 0 0 0 5.551 9.3c-1.357 2.126-1.826 2.603-2.581 2.603-.777 0-1.24-.682-1.24-1.9 0-2.602 1.298-5.264 2.846-5.264q.137 0 .27.018" clipRule="evenodd" />
                </svg>
              </Link>
              <Link
                className="transition-all text-slate-400 hover:text-white shrink-0"
                href={instagramLink}
                target="_blank"
                rel="noreferrer"
              >
                <span className="sr-only"> Instagram </span>
                <svg className="w-[26px] h-[26px]" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path fillRule="evenodd" d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z" clipRule="evenodd" />
                </svg>
              </Link>
              <Link
                className="transition-all text-slate-400 hover:text-white shrink-0"
                href={twitterLink}
                target="_blank"
                rel="noreferrer"
              >
                <span className="sr-only"> Twitter </span>
                <svg className="w-[24px] h-[24px]" viewBox="0 0 396 396" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                  <path d="M301.026 37.125H355.608L236.362 173.415L376.645 358.875H266.805L180.774 246.394L82.335 358.875H27.72L155.265 213.097L20.691 37.125H133.32L211.084 139.936L301.026 37.125ZM281.869 326.205H312.114L116.886 68.079H84.4305L281.869 326.205Z" />
                </svg>
              </Link>
              <Link
                className="transition-all text-slate-400 hover:text-white shrink-0"
                href={githubLink}
                target="_blank"
                rel="noreferrer"
              >
                <span className="sr-only"> GitHub </span>
                <svg className="w-[26px] h-[26px]" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
                </svg>
              </Link>
              <Link
                className="transition-all text-slate-400 hover:text-white shrink-0"
                href={discordLink}
                target="_blank"
                rel="noreferrer"
              >
                <span className="sr-only"> Discord </span>
                <svg className="w-[26px] h-[26px]" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M20.317 4.369a19.791 19.791 0 00-4.885-1.515.074.074 0 00-.079.037 13.9 13.9 0 00-.608 1.248 19.22 19.22 0 00-5.785 0 13.365 13.365 0 00-.617-1.248.077.077 0 00-.079-.037c-1.692.295-3.343.82-4.885 1.515a.064.064 0 00-.029.025C.533 9.473-.32 14.444.099 19.378a.08.08 0 00.031.056 19.982 19.982 0 005.996 3.044.078.078 0 00.084-.028 13.452 13.452 0 001.144-1.87.077.077 0 00-.041-.108 13.123 13.123 0 01-1.872-.903.078.078 0 01-.008-.13c.125-.094.25-.192.371-.291a.075.075 0 01.077-.01c3.927 1.832 8.18 1.832 12.061 0a.075.075 0 01.079.009c.122.1.247.198.372.291a.078.078 0 01-.006.13 12.62 12.62 0 01-1.873.903.077.077 0 00-.04.109c.362.654.765 1.288 1.144 1.87a.078.078 0 00.084.028 19.953 19.953 0 006.001-3.044.08.08 0 00.031-.056c.512-5.308-.883-10.258-4.452-14.984a.067.067 0 00-.03-.025zM8.02 15.331c-1.185 0-2.167-1.086-2.167-2.419 0-1.333.955-2.419 2.167-2.419 1.217 0 2.202 1.092 2.173 2.419 0 1.333-.955 2.419-2.173 2.419zm7.959 0c-1.185 0-2.167-1.086-2.167-2.419 0-1.333.955-2.419 2.167-2.419 1.217 0 2.202 1.092 2.173 2.419 0 1.333-.955 2.419-2.173 2.419z" />
                </svg>
              </Link>
              <Link
                className="transition-all text-slate-400 hover:text-white shrink-0 block md:hidden"
                href="/dashboard/refer-and-earn"
              >
                <Gift className="w-[26px] h-[26px]" />
              </Link>
            </div>
 
            {/* Public view: opens this user's own public profile, the way other
                people see it. Needs a user_name — that's what /users/[slug] keys on. */}
            {(user?.user_name || user?.name) && (
              <Link
                className="hidden md:flex items-center gap-2 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-lg px-4 py-2 text-sm font-semibold transition-all shadow-md shadow-black/80"
                href={`/users/${encodeURIComponent(user.user_name || user.name)}`}
                target="_blank"
                rel="noopener noreferrer"
                prefetch
              >
                <Eye className="w-4 h-4 text-white" />
                <span>Public view</span>
              </Link>
            )}

            {/* Refer and Earn Button */}
            <Link
              className="hidden md:flex creator-shine-tag items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white border border-white/10 rounded-lg px-4 py-2 text-sm font-semibold transition-all shadow-md shadow-black/80"
              href="/dashboard/refer-and-earn"
              prefetch
            >
              <Gift className="w-4 h-4 text-white" />
              <span>Refer & Earn</span>
            </Link>
          </div>
        </div>
    );
};

export default NameAndDetail;