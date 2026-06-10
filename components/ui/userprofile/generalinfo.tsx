"use client";

import { useState, useRef, useEffect } from "react";
import {  Loader2, PencilIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { SubmitHandler } from "react-hook-form";
import { toast } from "sonner";
import { ChevronDownIcon, ChevronUpIcon } from "lucide-react";
import Loader from "@/components/Loader";
import { useUser } from "@/app/context/UserContext";

interface MenuItemProps {
  user: any;
}
type FormData = {
  [key: string]: any;
};

const interestsTags = [
  { value: "prompt engineering", label: "Prompt Engineering" },
  { value: "content creation", label: "Content Creation" },
  { value: "assets", label: "Assets" },
  { value: "ai applications", label: "AI Applications" },
  { value: "learning and courses", label: "Learning and Courses" },
  { value: "blogs", label: "Blogs" },
  { value: "bounties", label: "Bounties" },
  { value: "community collaboration", label: "Community Collaboration" },
];

import { 
  Calendar, 
  GraduationCap, 
  User2, 
  Briefcase, 
  Award, 
  Sparkles,
  Heart
} from "lucide-react";

const GeneralInfo = ({ user }: MenuItemProps) => {
  const { refreshUser } = useUser();
  const [isEdit, setIsEdit] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [interests, setInterests] = useState(user?.genInfo?.interests || []);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [selectedGender, setSelectedGender] = useState(user?.genInfo?.gender || "");
  const [isGenderDropdownOpen, setIsGenderDropdownOpen] = useState(false);
  const genderDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
      if (genderDropdownRef.current && !genderDropdownRef.current.contains(event.target as Node)) {
        setIsGenderDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleSelect = (value) => {
    if (interests.includes(value)) {
      setInterests(interests.filter((item) => item !== value)); // Remove if already selected
    } else {
      setInterests([...interests, value]); // Add new selection
    }
  };

  const { register, handleSubmit, setValue, reset, formState } = useForm({
    defaultValues: {
      age: user?.genInfo?.age ?? "",
      education: user?.genInfo?.education ?? "",
      gender: user?.genInfo?.gender ?? "",
      skills: user?.genInfo?.skills ?? "",
      workExperience: user?.genInfo?.workExperience ?? "",
      profession: user?.genInfo?.profession ?? "",
      interests: user?.genInfo?.interests ?? [],
    },
  });

  useEffect(() => {
    setInterests(user?.genInfo?.interests || []);
    setSelectedGender(user?.genInfo?.gender || "");
    reset({
      age: user?.genInfo?.age ?? "",
      education: user?.genInfo?.education ?? "",
      gender: user?.genInfo?.gender ?? "",
      skills: user?.genInfo?.skills ?? "",
      workExperience: user?.genInfo?.workExperience ?? "",
      profession: user?.genInfo?.profession ?? "",
      interests: user?.genInfo?.interests ?? [],
    });
  }, [user, reset]);

  const onSubmit: SubmitHandler<FormData> = async (formData) => {
    setLoading(true);
    try {
      const req = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/update-gen-info`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            genInfo: {
              age: formData.age,
              education: formData.education,
              gender: formData.gender,
              skills: formData.skills,
              workExperience: formData.workExperience,
              profession: formData.profession,
              interests: interests,
            },
          }),
        }
      );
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

  // Split skills string by comma for rendering tags
  const skillsArray = user?.genInfo?.skills
    ? user.genInfo.skills.split(",").map((s) => s.trim()).filter(Boolean)
    : [];

  return (
    <div className="bg-white/[0.02] backdrop-blur-md border border-white/[0.08] rounded-2xl p-6 w-full flex flex-col relative z-10 focus-within:z-30">
      <style dangerouslySetInnerHTML={{ __html: `
        .scrollbar-none::-webkit-scrollbar {
          display: none !important;
        }
        .scrollbar-none {
          -ms-overflow-style: none !important;
          scrollbar-width: none !important;
        }
        input:-webkit-autofill,
        input:-webkit-autofill:hover, 
        input:-webkit-autofill:focus, 
        input:-webkit-autofill:active {
          -webkit-box-shadow: 0 0 0 30px #0c051a inset !important;
          -webkit-text-fill-color: white !important;
          transition: background-color 5000s ease-in-out 0s;
        }
        select option {
          background-color: #0c051a !important;
          color: white !important;
        }
      `}} />
      <form onSubmit={handleSubmit(onSubmit)} className="h-full flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <User2 className="w-5 h-5 text-white" />
              <span>About yourself</span>
            </h3>
            {isEdit ? (
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  onClick={() => {
                    reset();
                    setInterests(user?.genInfo?.interests || []);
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
            /* Editing State Form Inputs */
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5 bg-white/[0.01] border border-white/[0.05] rounded-xl p-3.5 col-span-1">
                <label className="text-xs text-slate-400 font-semibold">Age</label>
                <input
                  className="bg-transparent w-full text-white text-sm outline-none placeholder:text-slate-600 font-medium"
                  placeholder="Enter your age"
                  type="number"
                  min="18"
                  max="100"
                  {...register("age")}
                />
              </div>

              <div className="flex flex-col gap-1.5 bg-white/[0.01] border border-white/[0.05] rounded-xl p-3.5 col-span-1">
                <label className="text-xs text-slate-400 font-semibold">Education</label>
                <input
                  className="bg-transparent w-full text-white text-sm outline-none placeholder:text-slate-600 font-medium"
                  placeholder="Enter your degree"
                  type="text"
                  {...register("education")}
                />
              </div>

              <div ref={genderDropdownRef} className="relative flex flex-col gap-1.5 bg-white/[0.01] border border-white/[0.05] rounded-xl p-3.5 cursor-pointer col-span-1">
                <label className="text-xs text-slate-400 font-semibold">Gender</label>
                <div
                  className="flex items-center justify-between w-full"
                  onClick={() => setIsGenderDropdownOpen(!isGenderDropdownOpen)}
                >
                  <span className={`text-sm ${!selectedGender ? "text-slate-600" : "text-white font-medium capitalize"}`}>
                    {!selectedGender ? "Select Gender" : selectedGender}
                  </span>
                  {isGenderDropdownOpen ? (
                    <ChevronUpIcon className="w-4 h-4 text-slate-400" />
                  ) : (
                    <ChevronDownIcon className="w-4 h-4 text-slate-400" />
                  )}
                </div>

                {isGenderDropdownOpen && (
                  <div className="absolute z-50 left-0 top-full mt-2 min-w-[180px] bg-[#0c051a] border border-white/10 rounded-xl overflow-hidden shadow-2xl max-h-48 overflow-y-auto scrollbar-none">
                    {["male", "female", "other"].map((value) => (
                      <div
                        key={value}
                        className={`px-4 py-2.5 text-sm cursor-pointer hover:bg-indigo-600 transition-colors flex items-center justify-between capitalize ${
                          selectedGender === value ? "bg-white/[0.03] text-indigo-400" : "text-slate-300"
                        }`}
                        onClick={() => {
                          setSelectedGender(value);
                          setValue("gender", value);
                          setIsGenderDropdownOpen(false);
                        }}
                      >
                        <span>{value}</span>
                        {selectedGender === value && (
                          <span className="w-2 h-2 bg-indigo-500 rounded-full" />
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-1.5 bg-white/[0.01] border border-white/[0.05] rounded-xl p-3.5 col-span-1">
                <label className="text-xs text-slate-400 font-semibold">Work Experience (years)</label>
                <input
                  className="bg-transparent w-full text-white text-sm outline-none placeholder:text-slate-600 font-medium"
                  placeholder="Years of experience"
                  type="number"
                  min="0"
                  max="100"
                  {...register("workExperience")}
                />
              </div>

              <div className="flex flex-col gap-1.5 bg-white/[0.01] border border-white/[0.05] rounded-xl p-3.5 col-span-2">
                <label className="text-xs text-slate-400 font-semibold">Profession</label>
                <input
                  className="bg-transparent w-full text-white text-sm outline-none placeholder:text-slate-600 font-medium"
                  placeholder="e.g. AI Prompt Engineer"
                  type="text"
                  {...register("profession")}
                />
              </div>

              <div className="flex flex-col gap-1.5 bg-white/[0.01] border border-white/[0.05] rounded-xl p-3.5 col-span-2">
                <label className="text-xs text-slate-400 font-semibold">Skills (comma separated)</label>
                <input
                  className="bg-transparent w-full text-white text-sm outline-none placeholder:text-slate-600 font-medium"
                  placeholder="Prompt Design, Midjourney, Copywriting"
                  type="text"
                  {...register("skills")}
                />
              </div>

              <div ref={dropdownRef} className="relative flex flex-col gap-1.5 bg-white/[0.01] border border-white/[0.05] rounded-xl p-3.5 col-span-2 cursor-pointer">
                <label className="text-xs text-slate-400 font-semibold">Interests</label>
                <div
                  className="flex items-center justify-between w-full"
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                >
                  <span className={`text-sm ${interests.length === 0 ? "text-slate-600" : "text-white font-medium capitalize"}`}>
                    {interests.length === 0 ? "Select Interests" : interests.join(", ")}
                  </span>
                  {isDropdownOpen ? (
                    <ChevronUpIcon className="w-4 h-4 text-slate-400" />
                  ) : (
                    <ChevronDownIcon className="w-4 h-4 text-slate-400" />
                  )}
                </div>

                {isDropdownOpen && (
                  <div className="absolute z-50 left-0 right-0 top-full mt-2 bg-[#0c051a] border border-white/10 rounded-xl overflow-hidden shadow-2xl max-h-48 overflow-y-auto scrollbar-none">
                    {interestsTags.map((option) => (
                      <div
                        key={option.value}
                        className={`px-4 py-2.5 text-sm cursor-pointer hover:bg-indigo-600 transition-colors flex items-center justify-between ${
                          interests.includes(option.value) ? "bg-white/[0.03] text-indigo-400" : "text-slate-300"
                        }`}
                        onClick={() => handleSelect(option.value)}
                      >
                        <span>{option.label}</span>
                        {interests.includes(option.value) && (
                          <span className="w-2 h-2 bg-indigo-500 rounded-full" />
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* View Mode: Premium Cards and Grid */
            <div className="flex flex-col gap-5">
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5">
                {/* Age */}
                <div className="flex items-center gap-3 bg-[#0f0a1c]/80 backdrop-blur-sm border border-white/[0.06] hover:border-white/[0.12] rounded-xl p-3.5 transition-all col-span-1">
                  <Calendar className="w-4 h-4 text-white shrink-0" />
                  <div className="flex flex-col">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Age</span>
                    <span className="text-sm font-semibold text-white">{user?.genInfo?.age || "--"}</span>
                  </div>
                </div>

                {/* Education */}
                <div className="flex items-center gap-3 bg-[#0f0a1c]/80 backdrop-blur-sm border border-white/[0.06] hover:border-white/[0.12] rounded-xl p-3.5 transition-all col-span-1">
                  <GraduationCap className="w-4 h-4 text-white shrink-0" />
                  <div className="flex flex-col">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Education</span>
                    <span className="text-sm font-semibold text-white truncate max-w-[120px]">{user?.genInfo?.education || "--"}</span>
                  </div>
                </div>

                {/* Gender */}
                <div className="flex items-center gap-3 bg-[#0f0a1c]/80 backdrop-blur-sm border border-white/[0.06] hover:border-white/[0.12] rounded-xl p-3.5 transition-all col-span-1">
                  <User2 className="w-4 h-4 text-white shrink-0" />
                  <div className="flex flex-col">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Gender</span>
                    <span className="text-sm font-semibold text-white capitalize">{user?.genInfo?.gender || "--"}</span>
                  </div>
                </div>

                {/* Work Experience */}
                <div className="flex items-center gap-3 bg-[#0f0a1c]/80 backdrop-blur-sm border border-white/[0.06] hover:border-white/[0.12] rounded-xl p-3.5 transition-all col-span-1">
                  <Briefcase className="w-4 h-4 text-white shrink-0" />
                  <div className="flex flex-col">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Experience</span>
                    <span className="text-sm font-semibold text-white">
                      {user?.genInfo?.workExperience ? `${user.genInfo.workExperience} yrs` : "--"}
                    </span>
                  </div>
                </div>

                {/* Profession */}
                <div className="flex items-center gap-3 bg-[#0f0a1c]/80 backdrop-blur-sm border border-white/[0.06] hover:border-white/[0.12] rounded-xl p-3.5 col-span-2 transition-all">
                  <Award className="w-4 h-4 text-white shrink-0" />
                  <div className="flex flex-col">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Profession</span>
                    <span className="text-sm font-semibold text-white capitalize">{user?.genInfo?.profession || "--"}</span>
                  </div>
                </div>

                {/* Skills Card */}
                <div className="flex items-start gap-3 bg-[#0f0a1c]/80 backdrop-blur-sm border border-white/[0.06] hover:border-white/[0.12] rounded-xl p-3.5 transition-all col-span-2 lg:col-span-3">
                  <Sparkles className="w-4 h-4 text-white shrink-0 mt-0.5" />
                  <div className="flex flex-col w-full">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Skills</span>
                    <div className="flex flex-wrap gap-2 mt-1.5">
                      {skillsArray.length > 0 ? (
                        skillsArray.map((skill, i) => (
                          <span key={i} className="bg-white/[0.03] border border-white/[0.05] text-slate-300 text-xs px-2.5 py-1 rounded-lg font-medium">
                            {skill}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-slate-500 italic">No skills listed yet</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Interests Card */}
                <div className="flex items-start gap-3 bg-[#0f0a1c]/80 backdrop-blur-sm border border-white/[0.06] hover:border-white/[0.12] rounded-xl p-3.5 transition-all col-span-2 lg:col-span-3">
                  <Heart className="w-4 h-4 text-white shrink-0 mt-0.5" />
                  <div className="flex flex-col w-full">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Interests</span>
                    <div className="flex flex-wrap gap-2 mt-1.5">
                      {interests.length > 0 ? (
                        interests.map((interest, i) => (
                          <span key={i} className="bg-white/[0.03] border border-white/[0.05] text-slate-300 text-xs px-2.5 py-1 rounded-lg font-medium capitalize">
                            {interest}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-slate-500 italic">No interests selected yet</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </form>
    </div>
  );
};
export default GeneralInfo;
