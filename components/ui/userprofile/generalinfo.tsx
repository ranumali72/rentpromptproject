"use client";

import { useState } from "react";
import { PencilIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { SubmitHandler } from "react-hook-form";
import { toast } from "sonner";
import { log } from "console";

interface MenuItemProps {
  user: any;
}
type FormData = {
  [key: string]: any;
};

// const calculateAge = (dob: string): number => {
//   const birthDate = new Date(dob);
//   const today = new Date();
//   let age = today.getFullYear() - birthDate.getFullYear();
//   const monthDifference = today.getMonth() - birthDate.getMonth();
//   if (monthDifference < 0 || (monthDifference === 0 && today.getDate() < birthDate.getDate())) {
//     age--;
//   }
//   return age;
// };

const GeneralInfo = ({ user }: MenuItemProps) => {
  const [isEdit, setIsEdit] = useState(false);
  // const defaultAge = user?.generalInformation?.age ? calculateAge(user.generalInformation.age) : "";

  const { register, handleSubmit, setValue, reset, formState } = useForm({
    defaultValues: {
      age: user?.generalInformation?.age ?? "",
      education: user?.generalInformation?.education ?? "",
      gender: user?.generalInformation?.gender ?? "",
      skills: user?.generalInformation?.skills ?? "",
      workExperience: user?.generalInformation?.workExperience ?? "",
      profession: user?.generalInformation?.profession ?? "",
      interests: user?.generalInformation?.interests ?? "",
    },
  });

  const onSubmit: SubmitHandler<FormData> = async (formData) => {
    // console.log("Form Data:>>>>>>>>>>>>>>>", formData);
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
            generalInformation: {
              age: formData.age,
              education: formData.education,
              gender: formData.gender,
              skills: formData.skills,
              workExperience: formData.workExperience,
              profession: formData.profession,
              interests: formData.interests,
            },
          }),
        }
      );
      const data = await req.json();
      // console.log("data>>>>>>>>>>>>>>>>>", data);

      toast.success("User Updated Successfully");
    } catch (err) {
      console.log(err);
      toast.error("User Update Failed, Please try again");
    }
  };

  return (
    <>
      <div className="bg-card rounded-xl px-4 py-10">
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="mb-8 w-full">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-navy-700 dark:text-white">
                General Information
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

            <p className="mt-2 text-base text-slate-400">
              As we live, our hearts turn colder. Cause pain is what we go
              through as we become older. We get insulted by others, lose trust
              for those others. We get back stabbed by friends. It becomes
              harder for us to give others a hand. We get our heart broken by
              people we love, even that we give them all...
            </p>
          </div>
          {/* Cards */}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 ">
          <div className="flex justify-between rounded-2xl bg-clip-border px-3 py-4 shadow-shadow-500 dark:!bg-navy-700 dark:shadow-none transition ease-in-out delay-150 hover:border-slate-400 hover:-translate-y-1 hover:scale-100 duration-300 bg-[#FFFFFF0F]">
              <div className="flex flex-col items-start justify-center w-full">
                <label className="text-sm text-navy-700 dark:text-white font-semibold">
                  Age
                </label>
                <input
                  className="bg-transparent w-full placeholder:text-base placeholder:font-medium"
                  placeholder="Age"
                  type="number"
                  min="1"
                  max="100"
                  readOnly={!isEdit}
                  {...register("age")}
                />
              </div>
            </div>

            <div className="flex justify-between rounded-2xl bg-clip-border px-3 py-4 shadow-shadow-500 dark:!bg-navy-700 dark:shadow-none transition ease-in-out delay-150 hover:border-slate-400 hover:-translate-y-1 hover:scale-100 duration-300 bg-[#FFFFFF0F]">
              <div className="flex flex-col items-start justify-center w-full">
                <label className="text-sm text-navy-700 dark:text-white font-semibold">
                  Education
                </label>
                <input
                  className="bg-transparent w-full placeholder:text-base placeholder:font-medium outline-none"
                  placeholder="Education"
                  type="text"
                  readOnly={!isEdit}
                  {...register("education")}
                />
              </div>
            </div>

            <div className="flex justify-between rounded-2xl bg-clip-border px-3 py-4 shadow-shadow-500 dark:!bg-navy-700 dark:shadow-none transition ease-in-out delay-150 hover:border-slate-400 hover:-translate-y-1 hover:scale-100 duration-300 bg-[#FFFFFF0F]">
              <div className="flex flex-col items-start justify-center w-full">
                <label className="text-sm text-navy-700 dark:text-white font-semibold pl-1">
                  Gender
                </label>
                <select
                  className="bg-transparent w-full placeholder:text-base placeholder:font-medium"
                  {...register("gender")}
                  disabled={!isEdit}
                >
                  <option style={{ color: "black" }} value="Male">Male</option>
                  <option style={{ color: "black" }} value="Female">Female</option>
                  <option style={{ color: "black" }} value="Other">Other</option>
                </select>
              </div>
            </div>
            

            <div className="flex justify-between rounded-2xl bg-clip-border px-3 py-4 shadow-shadow-500 dark:!bg-navy-700 dark:shadow-none transition ease-in-out delay-150 hover:border-slate-400 hover:-translate-y-1 hover:scale-100 duration-300 bg-[#FFFFFF0F]">
              <div className="flex flex-col items-start justify-center w-full">
                <label className="text-sm text-navy-700 dark:text-white font-semibold">
                  Skills
                </label>
                <input
                  className="bg-transparent w-full placeholder:text-base placeholder:font-medium"
                  placeholder="Skills"
                  type="text"
                  readOnly={!isEdit}
                  {...register("skills")}
                />
              </div>
            </div>

            <div className="flex justify-between rounded-2xl bg-clip-border px-3 py-4 shadow-shadow-500 dark:!bg-navy-700 dark:shadow-none transition ease-in-out delay-150 hover:border-slate-400 hover:-translate-y-1 hover:scale-100 duration-300 bg-[#FFFFFF0F]">
              <div className="flex flex-col items-start justify-center w-full">
                <label className="text-sm text-navy-700 dark:text-white font-semibold">
                  Work Experience
                </label>
                <input
                  className="bg-transparent w-full placeholder:text-base placeholder:font-medium"
                  placeholder="Work Experience"
                  type="text"
                  readOnly={!isEdit}
                  {...register("workExperience")}
                />
              </div>
            </div>

            <div className="flex justify-between rounded-2xl bg-clip-border px-3 py-4 shadow-shadow-500 dark:!bg-navy-700 dark:shadow-none transition ease-in-out delay-150 hover:border-slate-400 hover:-translate-y-1 hover:scale-100 duration-300 bg-[#FFFFFF0F]">
              <div className="flex flex-col items-start justify-center w-full">
                <label className="text-sm text-navy-700 dark:text-white font-semibold">
                  Profession
                </label>
                <input
                  className="bg-transparent w-full placeholder:text-base placeholder:font-medium"
                  placeholder="Profession"
                  type="text"
                  readOnly={!isEdit}
                  {...register("profession")}
                />
              </div>
            </div>

            <div className="flex justify-between rounded-2xl bg-clip-border px-3 py-4 shadow-shadow-500 dark:!bg-navy-700 dark:shadow-none transition ease-in-out delay-150 hover:border-slate-400 hover:-translate-y-1 hover:scale-100 duration-300 bg-[#FFFFFF0F]">
              <div className="flex flex-col items-start justify-center w-full">
                <label className="text-sm text-navy-700 dark:text-white font-semibold">
                  Interests
                </label>
                <input
                  className="bg-transparent w-full placeholder:text-base placeholder:font-medium"
                  placeholder="Interests"
                  type="text"
                  readOnly={!isEdit}
                  {...register("interests")}
                />
              </div>
            </div>
          </div>
        </form>
      </div>
    </>
  );
};
export default GeneralInfo;

// const calculateAge = (birthdate: string): number | string => {
//   const today = new Date();
//   const birthDate = new Date(birthdate);
//   const age = today.getFullYear() - birthDate.getFullYear();
//   const monthDiff = today.getMonth() - birthDate.getMonth();
//   if (
//     monthDiff < 0 ||
//     (monthDiff === 0 && today.getDate() < birthDate.getDate())
//   ) {
//     return age - 1;
//   }
//   return age;
// };

// const data = [
//   {
//     name: "Age",
//     institution: userdata?.age ? `${calculateAge(userdata.age)} year` : "",
//   },
