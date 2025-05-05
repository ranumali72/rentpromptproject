import React from "react";

type ApplicantStatus = "approved" | "rejected" | string;

interface ApplicationStatusMessageProps {
  status: ApplicantStatus;
  rejectionReason?: string;
}

const ApplicationStatusMessage: React.FC<ApplicationStatusMessageProps> = ({
  status,
  rejectionReason,
}) => {
  if (status === "rejected") {
    const reason = rejectionReason?.trim() || "No reason provided.";

    return (
      <div className="flex justify-center md:mt-12">
        <div className="w-11/12 bg-red-50 border border-red-300 text-red-800 text-sm rounded-lg p-4">
          <p className="font-medium text-red-700">Application Rejected</p>
          <p className="mt-1 whitespace-pre-line">
            <span className="font-semibold">Reason:</span> {reason}
          </p>
        </div>
      </div>
    );
  }

  if (status === "approved") {
    return (
      <div className="flex justify-center md:mt-20">
        <div className="w-11/12 bg-green-50 border border-green-300 text-green-800 text-sm rounded-lg p-4">
          <p className="font-medium text-green-700">🎉 Congratulations!</p>
          <p className="mt-1">
            Your application has been approved. Click on the{" "}
            <span className="font-semibold underline">Discussion</span> tab to communicate with the bounty owner.
          </p>
        </div>
      </div>
    );
  }

  return null; // for pending or other statuses
};

export default ApplicationStatusMessage;
