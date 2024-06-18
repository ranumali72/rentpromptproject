"use client";

import { Pencil, PencilIcon } from "lucide-react";
import { AiTools } from "../aitoollist";
import { useEffect, useRef, useState } from "react";

interface MenuItemProps {
  user: any;
  onUpdate: (index: number, updatedText: string) => void;
}

const InfoBox = ({ user, onUpdate }: MenuItemProps) => {
  const [editingIndex, setEditingIndex] = useState(-1);
  const [updatedText, setUpdatedText] = useState("");
  const inputRef = useRef(null);

  const handleEdit = (index: number, initialText: string) => {
    setEditingIndex(index);
    setUpdatedText(initialText);
  };

  const handleUpdate = (index: number) => {
    onUpdate(index, updatedText);
    setEditingIndex(-1);
  };
  useEffect(() => {
    if (editingIndex !== -1) {
      inputRef.current.focus();
    }
  }, [editingIndex]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (inputRef.current && event.target instanceof Node && !inputRef.current.contains(event.target)) {
        setEditingIndex(-1);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const userdata = user?.generalInformation;

  const calculateAge = (birthdate: string): number | string => {
    const today = new Date();
    const birthDate = new Date(birthdate);
    const age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birthDate.getDate())
    ) {
      return age - 1;
    }
    return age;
  };

  const data = [
    {
      name: "Age",
      institution: userdata?.age ? `${calculateAge(userdata.age)} year` : "", // Extracting year from the date string
    },
    {
      name: "Education",
      institution: userdata?.education ? userdata?.education : "", // Getting education value
    },
    {
      name: "Gender",
      institution: userdata?.gender ? userdata?.gender : "", // Getting gender value
    },
    {
      name: "Skills",
      institution: userdata?.skills ? userdata?.skills : "", // Getting skills value
    },
    {
      name: "Work Experience",
      institution: userdata?.workExperience ? userdata?.workExperience : "", // Getting work experience value
    },
    {
      name: "Profession",
      institution: userdata?.profession ? userdata?.profession : "", // Getting work experience value
    },
  ];

  return (
    <>
      {/* Cards */}
      <div className="grid grid-cols-3 gap-4 ">
        {data.map((item, index) => (
          <div
            key={index}
            className="flex justify-between rounded-2xl bg-clip-border px-3 py-4 shadow-shadow-500 dark:!bg-navy-700 dark:shadow-none transition ease-in-out delay-150 hover:border-slate-400 hover:-translate-y-1 hover:scale-100 duration-300 bg-[#FFFFFF0F]"
            onClick={() => handleEdit(index, item.institution)}
          >
            <div className="flex flex-col items-start justify-center w-full">
              <p className="text-sm text-navy-700 dark:text-white font-semibold">
                {item.name}
              </p>
              {editingIndex === index ? (
                <input
                  ref={inputRef}
                  type="text"
                  value={updatedText}
                  onChange={(e) => setUpdatedText(e.target.value)}
                  onBlur={() => handleUpdate(index)}
                  className="bg-transparent w-full mt-1"
                />
              ) : (
                <p className="text-base font-medium text-slate-400">
                  {item.institution}
                </p>
              )}
            </div>

            <PencilIcon
              className="w-4 cursor-pointer"
              onClick={() => handleEdit(index, item.institution)}
            />
          </div>
        ))}
      </div>
    </>
  );
};
export default InfoBox;
