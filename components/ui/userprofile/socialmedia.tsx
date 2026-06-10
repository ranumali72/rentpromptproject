"use client";

import { useState, useEffect } from "react";
import {
  FacebookIcon,
  GithubIcon,
  InstagramIcon,
  Loader2,
  PencilIcon,
  Link2,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { SubmitHandler } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useUser } from "@/app/context/UserContext";

interface MenuItemProps {
  user: any;
}

type FormData = {
  [key: string]: any;
};

const SocialMediaIcon = ({ user }: MenuItemProps) => {
  const { refreshUser } = useUser();
  const [isEdit, setIsEdit] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, setValue, reset, formState } = useForm({
    defaultValues: {
      facebook: user?.socialMediaLinks?.facebook ?? "",
      twitter: user?.socialMediaLinks?.twitter ?? "",
      discord: user?.socialMediaLinks?.discord ?? "",
      instagram: user?.socialMediaLinks?.instagram ?? "",
      github: user?.socialMediaLinks?.github ?? "",
    },
  });

  useEffect(() => {
    reset({
      facebook: user?.socialMediaLinks?.facebook ?? "",
      twitter: user?.socialMediaLinks?.twitter ?? "",
      discord: user?.socialMediaLinks?.discord ?? "",
      instagram: user?.socialMediaLinks?.instagram ?? "",
      github: user?.socialMediaLinks?.github ?? "",
    });
  }, [user, reset]);

  const onSubmit: SubmitHandler<FormData> = async (formData) => {
    setLoading(true);
    try {
      const req = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/update-social-media`, {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          socialMediaLinks: {
            facebook: formData.facebook,
            twitter: formData.twitter,
            discord: formData.discord,
            instagram: formData.instagram,
            github: formData.github,
          },
        }),
      });
      const data = await req.json();
      await refreshUser();
      setLoading(false);
      setIsEdit(false);
      toast.success("User Updated Successfully");
    } catch (err) {
      console.log(err);
      toast.error("User Update Failed, Please try again");
    }
  };

  const socialsList = [
    {
      name: "facebook",
      label: "Meta",
      value: user?.socialMediaLinks?.facebook,
      icon: (
        <svg className="w-4 h-4 text-white" viewBox="0 0 16 16" fill="currentColor">
          <path fillRule="evenodd" d="M8.217 5.243C9.145 3.988 10.171 3 11.483 3 13.96 3 16 6.153 16.001 9.907c0 2.29-.986 3.725-2.757 3.725-1.543 0-2.395-.866-3.924-3.424l-.667-1.123-.118-.197a55 55 0 0 0-.53-.877l-1.178 2.08c-1.673 2.925-2.615 3.541-3.923 3.541C1.086 13.632 0 12.217 0 9.973 0 6.388 1.995 3 4.598 3q.477-.001.924.122c.31.086.611.22.913.407.577.359 1.154.915 1.782 1.714m1.516 2.224q-.378-.615-.727-1.133L9 6.326c.845-1.305 1.543-1.954 2.372-1.954 1.723 0 3.102 2.537 3.102 5.653 0 1.188-.39 1.877-1.195 1.877-.773 0-1.142-.51-2.61-2.87zM4.846 4.756c.725.1 1.385.634 2.34 2.001A212 212 0 0 0 5.551 9.3c-1.357 2.126-1.826 2.603-2.581 2.603-.777 0-1.24-.682-1.24-1.9 0-2.602 1.298-5.264 2.846-5.264q.137 0 .27.018" clipRule="evenodd" />
        </svg>
      ),
    },
    {
      name: "twitter",
      label: "Twitter/X",
      value: user?.socialMediaLinks?.twitter,
      icon: (
        <svg className="w-3.5 h-3.5 text-white" viewBox="0 0 396 396" fill="currentColor">
          <path d="M301.026 37.125H355.608L236.362 173.415L376.645 358.875H266.805L180.774 246.394L82.335 358.875H27.72L155.265 213.097L20.691 37.125H133.32L211.084 139.936L301.026 37.125ZM281.869 326.205H312.114L116.886 68.079H84.4305L281.869 326.205Z" />
        </svg>
      ),
    },
    {
      name: "discord",
      label: "Discord",
      value: user?.socialMediaLinks?.discord,
      icon: (
        <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
          <path d="M20.317 4.369a19.791 19.791 0 00-4.885-1.515.074.074 0 00-.079.037 13.9 13.9 0 00-.608 1.248 19.22 19.22 0 00-5.785 0 13.365 13.365 0 00-.617-1.248.077.077 0 00-.079-.037c-1.692.295-3.343.82-4.885 1.515a.064.064 0 00-.029.025C.533 9.473-.32 14.444.099 19.378a.08.08 0 00.031.056 19.982 19.982 0 005.996 3.044.078.078 0 00.084-.028 13.452 13.452 0 001.144-1.87.077.077 0 00-.041-.108 13.123 13.123 0 01-1.872-.903.078.078 0 01-.008-.13c.125-.094.25-.192.371-.291a.075.075 0 01.077-.01c3.927 1.832 8.18 1.832 12.061 0a.075.075 0 01.079.009c.122.1.247.198.372.291a.078.078 0 01-.006.13 12.62 12.62 0 01-1.873.903.077.077 0 00-.04.109c.362.654.765 1.288 1.144 1.87a.078.078 0 00.084.028 19.953 19.953 0 006.001-3.044.08.08 0 00.031-.056c.512-5.308-.883-10.258-4.452-14.984a.067.067 0 00-.03-.025zM8.02 15.331c-1.185 0-2.167-1.086-2.167-2.419 0-1.333.955-2.419 2.167-2.419 1.217 0 2.202 1.092 2.173 2.419 0 1.333-.955 2.419-2.173 2.419zm7.959 0c-1.185 0-2.167-1.086-2.167-2.419 0-1.333.955-2.419 2.167-2.419 1.217 0 2.202 1.092 2.173 2.419 0 1.333-.955 2.419-2.173 2.419z" />
        </svg>
      ),
    },
    {
      name: "instagram",
      label: "Instagram",
      value: user?.socialMediaLinks?.instagram,
      icon: (
        <InstagramIcon className="w-4 h-4 text-white" />
      ),
    },
    {
      name: "github",
      label: "Github",
      value: user?.socialMediaLinks?.github,
      icon: (
        <GithubIcon className="w-4 h-4 text-white" />
      ),
    },
  ];

  return (
    <div className="bg-white/[0.02] backdrop-blur-md border border-white/[0.08] rounded-2xl p-6 w-full flex flex-col">
      <form onSubmit={handleSubmit(onSubmit)} className="h-full flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <Link2 className="w-5 h-5 text-white" />
              <span>Social links</span>
            </h3>
            {isEdit ? (
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  onClick={() => {
                    reset();
                    setIsEdit(false);
                  }}
                  className="bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 text-xs px-3.5 py-1.5 h-auto rounded-lg font-medium cursor-pointer"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={loading}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs px-3.5 py-1.5 h-auto rounded-lg font-medium cursor-pointer"
                >
                  {loading ? (
                    <>
                      Updating <Loader2 className="ml-1 h-3.5 w-3.5 animate-spin" />
                    </>
                  ) : (
                    "Update"
                  )}
                </Button>
              </div>
            ) : (
              <Button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  setIsEdit(true);
                }}
                className="bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.08] text-slate-200 text-xs px-3.5 py-1.5 h-auto rounded-lg flex items-center gap-1.5 font-medium cursor-pointer"
              >
                <span>Edit</span>
                <PencilIcon className="w-3 h-3 text-slate-400" />
              </Button>
            )}
          </div>

          {isEdit ? (
            /* Editing State: Inputs Grid */
            <div className="flex flex-col gap-3.5">
              <div className="flex items-center gap-3 bg-white/[0.01] border border-white/[0.05] rounded-xl px-4 py-3.5">
                <svg className="w-4 h-4 text-slate-500 shrink-0 ml-0.5" viewBox="0 0 16 16" fill="currentColor">
                  <path fillRule="evenodd" d="M8.217 5.243C9.145 3.988 10.171 3 11.483 3 13.96 3 16 6.153 16.001 9.907c0 2.29-.986 3.725-2.757 3.725-1.543 0-2.395-.866-3.924-3.424l-.667-1.123-.118-.197a55 55 0 0 0-.53-.877l-1.178 2.08c-1.673 2.925-2.615 3.541-3.923 3.541C1.086 13.632 0 12.217 0 9.973 0 6.388 1.995 3 4.598 3q.477-.001.924.122c.31.086.611.22.913.407.577.359 1.154.915 1.782 1.714m1.516 2.224q-.378-.615-.727-1.133L9 6.326c.845-1.305 1.543-1.954 2.372-1.954 1.723 0 3.102 2.537 3.102 5.653 0 1.188-.39 1.877-1.195 1.877-.773 0-1.142-.51-2.61-2.87zM4.846 4.756c.725.1 1.385.634 2.34 2.001A212 212 0 0 0 5.551 9.3c-1.357 2.126-1.826 2.603-2.581 2.603-.777 0-1.24-.682-1.24-1.9 0-2.602 1.298-5.264 2.846-5.264q.137 0 .27.018" clipRule="evenodd" />
                </svg>
                <input
                  className="bg-transparent w-full text-white text-sm outline-none placeholder:text-slate-600 font-medium ml-0.5"
                  placeholder="Meta profile URL"
                  type="text"
                  {...register("facebook")}
                />
              </div>

              <div className="flex items-center gap-3 bg-white/[0.01] border border-white/[0.05] rounded-xl px-4 py-3.5">
                <svg className="w-4 h-4 text-slate-500 shrink-0 ml-0.5" viewBox="0 0 396 396" fill="currentColor">
                  <path d="M301.026 37.125H355.608L236.362 173.415L376.645 358.875H266.805L180.774 246.394L82.335 358.875H27.72L155.265 213.097L20.691 37.125H133.32L211.084 139.936L301.026 37.125ZM281.869 326.205H312.114L116.886 68.079H84.4305L281.869 326.205Z" />
                </svg>
                <input
                  className="bg-transparent w-full text-white text-sm outline-none placeholder:text-slate-600 font-medium ml-0.5"
                  placeholder="Twitter/X profile URL"
                  type="text"
                  {...register("twitter")}
                />
              </div>

              <div className="flex items-center gap-3 bg-white/[0.01] border border-white/[0.05] rounded-xl px-4 py-3.5">
                <svg className="w-5 h-5 text-slate-500 shrink-0" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M20.317 4.369a19.791 19.791 0 00-4.885-1.515.074.074 0 00-.079.037 13.9 13.9 0 00-.608 1.248 19.22 19.22 0 00-5.785 0 13.365 13.365 0 00-.617-1.248.077.077 0 00-.079-.037c-1.692.295-3.343.82-4.885 1.515a.064.064 0 00-.029.025C.533 9.473-.32 14.444.099 19.378a.08.08 0 00.031.056 19.982 19.982 0 005.996 3.044.078.078 0 00.084-.028 13.452 13.452 0 001.144-1.87.077.077 0 00-.041-.108 13.123 13.123 0 01-1.872-.903.078.078 0 01-.008-.13c.125-.094.25-.192.371-.291a.075.075 0 01.077-.01c3.927 1.832 8.18 1.832 12.061 0a.075.075 0 01.079.009c.122.1.247.198.372.291a.078.078 0 01-.006.13 12.62 12.62 0 01-1.873.903.077.077 0 00-.04.109c.362.654.765 1.288 1.144 1.87a.078.078 0 00.084.028 19.953 19.953 0 006.001-3.044.08.08 0 00.031-.056c.512-5.308-.883-10.258-4.452-14.984a.067.067 0 00-.03-.025zM8.02 15.331c-1.185 0-2.167-1.086-2.167-2.419 0-1.333.955-2.419 2.167-2.419 1.217 0 2.202 1.092 2.173 2.419 0 1.333-.955 2.419-2.173 2.419zm7.959 0c-1.185 0-2.167-1.086-2.167-2.419 0-1.333.955-2.419 2.167-2.419 1.217 0 2.202 1.092 2.173 2.419 0 1.333-.955 2.419-2.173 2.419z" />
                </svg>
                <input
                  className="bg-transparent w-full text-white text-sm outline-none placeholder:text-slate-600 font-medium"
                  placeholder="Discord invite or tag"
                  type="text"
                  {...register("discord")}
                />
              </div>

              <div className="flex items-center gap-3 bg-white/[0.01] border border-white/[0.05] rounded-xl px-4 py-3.5">
                <InstagramIcon className="w-5 h-5 text-slate-500 shrink-0" />
                <input
                  className="bg-transparent w-full text-white text-sm outline-none placeholder:text-slate-600 font-medium"
                  placeholder="Instagram profile URL"
                  type="text"
                  {...register("instagram")}
                />
              </div>

              <div className="flex items-center gap-3 bg-white/[0.01] border border-white/[0.05] rounded-xl px-4 py-3.5">
                <GithubIcon className="w-5 h-5 text-slate-500 shrink-0" />
                <input
                  className="bg-transparent w-full text-white text-sm outline-none placeholder:text-slate-600 font-medium"
                  placeholder="Github profile URL"
                  type="text"
                  {...register("github")}
                />
              </div>
            </div>
          ) : (
            /* View Mode: List rows with Connection indicators */
            <div className="flex flex-col gap-3">
              {socialsList.map((social) => {
                const isConnected = !!social.value;
                return (
                  <div
                    key={social.name}
                    className="flex items-center bg-[#0f0a1c]/80 backdrop-blur-sm border border-white/[0.06] hover:border-white/[0.12] transition-all rounded-xl px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-white/[0.02] border border-white/[0.05] flex items-center justify-center">
                        {social.icon}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[10px] font-semibold text-slate-500 tracking-wider uppercase">
                          {social.label}
                        </span>
                        <span className={`text-xs font-medium ${isConnected ? "text-slate-300 font-mono" : "text-slate-600 italic"}`}>
                          {social.value ? (social.value.length > 30 ? `${social.value.substring(0, 30)}...` : social.value) : "Not connected"}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </form>
    </div>
  );
};
export default SocialMediaIcon;
