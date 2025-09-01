"use client";

import Link from "next/link";
import Image from "next/image";
import { List } from "lucide-react";

export interface Applicant {
  userId: string;
  userName: string;
  userImage?: string;
  applicantStatus: "pending" | "approved" | "rejected";
  approach?: string;
}

interface ApplicantListProps {
  applicants: Applicant[];
  isValidId: (id: string) => boolean;
  setError: (msg: string) => void;
  setSelectedApplicant: React.Dispatch<React.SetStateAction<Applicant | null>>;
  setViewChat: (val: boolean) => void;
  setChatOpen: (val: boolean) => void;
}

export default function ApplicantList({
  applicants,
  isValidId,
  setError,
  setSelectedApplicant,
  setViewChat,
  setChatOpen,
}: ApplicantListProps) {
  return (
    <ul className="divide-y divide-indigo-700">
      {(applicants || []).map((applicant) => (
        <li
          key={applicant.userId}
          className="p-3 hover:bg-indigo-700 cursor-pointer flex items-center gap-3 transition-colors"
          onClick={() => {
            if (!isValidId(applicant.userId)) {
              setError("Invalid applicant user ID");
              return;
            }
            setSelectedApplicant(applicant);
            setViewChat(true);
            setChatOpen(applicant.applicantStatus === "approved");
          }}
        >
          {/* Avatar */}
          <div className="w-10 h-10 flex items-center justify-center rounded-full bg-indigo-600 text-white font-medium">
            <Link href={`/users/${applicant?.userName}`}>
              {applicant?.userImage ? (
                <Image
                  alt="User Avatar"
                  width={40}
                  height={40}
                  src={applicant?.userImage}
                  className="rounded-full w-10 h-10 object-cover"
                />
              ) : (
                applicant?.userName?.charAt(0)
              )}
            </Link>
          </div>

          {/* Name + approach */}
          <div className="flex-1">
            <p className="font-medium">
              <Link href={`/users/${applicant?.userName}`}>
                {applicant?.userName}
              </Link>
            </p>
            <p className="text-sm text-indigo-200 truncate">
              {applicant.approach && applicant.approach.length > 100
                ? `${applicant.approach.slice(0, 100)}...`
                : applicant.approach}
            </p>
          </div>

          {/* Status + actions */}
          <div className="flex items-center gap-1">
            {applicant.applicantStatus === "approved" && (
              <span className="bg-indigo-800 text-indigo-100 hover:text-indigo-300 p-1 rounded h-7">
                <List
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedApplicant(applicant);
                    setViewChat(false);
                    setChatOpen(false);
                  }}
                  className="cursor-pointer h-full"
                />
              </span>
            )}
            <span
              className={`text-xs px-2 py-1 rounded font-semibold capitalize ${
                applicant.applicantStatus === "approved"
                  ? "bg-green-600"
                  : applicant.applicantStatus === "rejected"
                  ? "bg-red-600"
                  : "bg-yellow-600"
              }`}
            >
              {applicant.applicantStatus}
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}
