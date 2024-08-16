"use client";

import { useState } from "react";
import {
  FacebookIcon,
  GithubIcon,
  InstagramIcon,
  PencilIcon,
  TwitterIcon,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { SubmitHandler } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

interface MenuItemProps {
  user: any;
}

type FormData = {
  [key: string]: any;
};

const SocialMediaIcon = ({ user }: MenuItemProps) => {
  const [isEdit, setIsEdit] = useState(false);
  const { register, handleSubmit, setValue, reset, formState } = useForm({
    defaultValues: {
      facebook: user?.socialMediaLinks?.facebook ?? "",
      twitter: user?.socialMediaLinks?.twitter ?? "",
      discord: user?.socialMediaLinks?.discord ?? "",
      instagram: user?.socialMediaLinks?.instagram ?? "",
      github: user?.socialMediaLinks?.github ?? "",
    },
  });

  const onSubmit: SubmitHandler<FormData> = async (formData) => {
    try {
      const req = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/api/users/${user?.id}`, {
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
      toast.success("User Updated Successfully");
    } catch (err) {
      console.log(err);
      toast.error("User Update Failed, Please try again");
    }
  };

  return (
    <>
      <div className="bg-card rounded-xl px-4 py-10 mt-4">
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="mb-8 w-full">
            <div className="flex justify-between items-center">
              <h2 className="px-2 text-2xl font-bold text-navy-700 dark:text-white">
                Social Media Link
              </h2>
              {isEdit ? (
                <Button
                  type="button"
                  onClick={() => setIsEdit((prev) => !prev)}
                  className="h-7"
                >
                  Update
                </Button>
              ) : (
                <Button
                  type="submit"
                  onClick={() => setIsEdit((prev) => !prev)}
                  className="h-7 gap-1"
                >
                  Edit
                  <PencilIcon className="w-3 cursor-pointer" />
                </Button>
              )}
            </div>
          </div>
          {/* Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div className="flex justify-between rounded-2xl bg-clip-border px-3 py-4 shadow-shadow-500 dark:!bg-navy-700 dark:shadow-none transition ease-in-out delay-150 hover:border-slate-400 hover:-translate-y-1 hover:scale-100 duration-300 bg-[#FFFFFF0F]">
              <div className="flex flex-col items-start justify-center w-full">
                <div className="flex w-full items-center">
                  <FacebookIcon className="w-6 h-6 mr-2" />
                  <input
                    className="bg-transparent w-full placeholder:text-base placeholder:font-medium"
                    placeholder="Facebook"
                    type="text"
                    readOnly={!isEdit}
                    {...register("facebook")}
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-between rounded-2xl bg-clip-border px-3 py-4 shadow-shadow-500 dark:!bg-navy-700 dark:shadow-none transition ease-in-out delay-150 hover:border-slate-400 hover:-translate-y-1 hover:scale-100 duration-300 bg-[#FFFFFF0F]">
              <div className="flex flex-col items-start justify-center w-full">
                <div className="flex w-full items-center">
                  <TwitterIcon className="w-6 h-6 mr-2" />
                  <input
                    className="bg-transparent w-full placeholder:text-base placeholder:font-medium"
                    placeholder="Twitter"
                    type="text"
                    readOnly={!isEdit}
                    {...register("twitter")}
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-between rounded-2xl bg-clip-border px-3 py-4 shadow-shadow-500 dark:!bg-navy-700 dark:shadow-none transition ease-in-out delay-150 hover:border-slate-400 hover:-translate-y-1 hover:scale-100 duration-300 bg-[#FFFFFF0F]">
              <div className="flex flex-col items-start justify-center w-full">
                <div className="flex w-full items-center">
                  <TwitterIcon className="w-6 h-6 mr-2" />
                  <input
                    className="bg-transparent w-full placeholder:text-base placeholder:font-medium"
                    placeholder="Discord"
                    type="text"
                    readOnly={!isEdit}
                    {...register("discord")}
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-between rounded-2xl bg-clip-border px-3 py-4 shadow-shadow-500 dark:!bg-navy-700 dark:shadow-none transition ease-in-out delay-150 hover:border-slate-400 hover:-translate-y-1 hover:scale-100 duration-300 bg-[#FFFFFF0F]">
              <div className="flex flex-col items-start justify-center w-full">
                <div className="flex w-full items-center">
                  <InstagramIcon className="w-6 h-6 mr-2" />
                  <input
                    className="bg-transparent w-full placeholder:text-base placeholder:font-medium"
                    placeholder="Instagram"
                    type="text"
                    readOnly={!isEdit}
                    {...register("instagram")}
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-between rounded-2xl bg-clip-border px-3 py-4 shadow-shadow-500 dark:!bg-navy-700 dark:shadow-none transition ease-in-out delay-150 hover:border-slate-400 hover:-translate-y-1 hover:scale-100 duration-300 bg-[#FFFFFF0F]">
              <div className="flex flex-col items-start justify-center w-full">
                <div className="flex w-full items-center">
                  <GithubIcon className="w-6 h-6 mr-2" /> 
                  <input
                    className="bg-transparent w-full placeholder:text-base placeholder:font-medium"
                    placeholder="Github"
                    type="text"
                    readOnly={!isEdit}
                    {...register("github")}
                  />
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </>
  );
};
export default SocialMediaIcon;
