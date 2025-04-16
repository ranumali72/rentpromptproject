"use client";
import React, { useState, useEffect } from "react";

type Applicant = {
  id?: string;
  userId?: string;
  userName?: string;
  linkedin?: string;
  phone?: number;
  approach?: string;
  relatedFile?: string[];
  canReapply?: boolean;
  applicantStatus?: "pending" | "approved" | "rejected";
  rejectionReason?: string;
  winner?: boolean;
};

type Props = {
  applicants?: Applicant[]; // made optional to avoid type errors
};

const ApplicantList: React.FC<Props> = ({ applicants }) => {
  const [formData, setFormData] = useState<Applicant[]>([]);

  useEffect(() => {
    if (Array.isArray(applicants)) {
      setFormData(applicants);
    } else {
      setFormData([]); // fallback in case applicants is undefined or {}
    }
  }, [applicants]);

  const handleChange = (index: number, field: keyof Applicant, value: any) => {
    const updated = [...formData];
    updated[index] = { ...updated[index], [field]: value };
    setFormData(updated);
  };

  if (!formData.length) {
    return <p className="text-gray-500">No applicants to display.</p>;
  }

  return (
    <div className="space-y-6">
      {formData.map((applicant, index) => (
        <div
          key={applicant.id || index}
          className="border p-4 rounded-xl bg-black  shadow-md space-y-3"
        >
          <div className="font-semibold text-lg">👤 {applicant.userName}</div>

          <div>
            <label className="block text-sm font-medium">Status</label>
            <select
              value={applicant.applicantStatus}
              onChange={(e) =>
                handleChange(index, "applicantStatus", e.target.value)
              }
              className="w-full mt-1 p-2 border rounded text-black"
            >
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          {applicant.applicantStatus === "rejected" && (
            <div>
              <label className="block text-sm font-medium">
                Rejection Reason
              </label>
              <textarea
                value={applicant.rejectionReason || ""}
                onChange={(e) =>
                  handleChange(index, "rejectionReason", e.target.value)
                }
                className="w-full mt-1 p-2 border rounded text-black"
                rows={3}
              />
            </div>
          )}

          {applicant.applicantStatus === "approved" && (
            <div className="flex items-center gap-2 text-black">
              <input
                type="checkbox"
                checked={!!applicant.winner}
                onChange={(e) =>
                  handleChange(index, "winner", e.target.checked)
                }
              />
              <label>Mark as Winner 🏆</label>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default ApplicantList;
