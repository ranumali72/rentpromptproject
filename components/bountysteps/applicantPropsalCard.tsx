import React, { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import Link from "next/link";
import pdfimg from "../../public/PDF-icon.svg.webp";
import Image from "next/image";
import { Button } from "../ui/button";
import { X } from "lucide-react";

interface ProposalCardProps {
  userName: string;
  approach: string;
  isOwner: boolean;
  applicantId: string;
  bountyId: string;
  applicants?: any;
}

const ApplicantProposalCard: React.FC<ProposalCardProps> = ({
  userName,
  approach,
  isOwner,
  applicantId,
  bountyId,
  applicants,
}) => {
  const [rejectionReason, setRejectionReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loadingType, setLoadingType] = useState<null | "approved" | "reject">(
    null
  );

  const handleStatusChange = async (
    status: "approved" | "rejected",
    reason?: string
  ) => {
    try {
      setLoadingType(status === "approved" ? "approved" : "reject");

      const { data: existingBounty } = await axios.get(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/bounties/${bountyId}?depth=0`
      );

      const updatedApplicants = existingBounty.applicants.map((applicant) => {
        const isTargetApplicant = applicant.id === applicantId;
        return {
          ...applicant,
          applicantStatus: isTargetApplicant
            ? status
            : applicant.applicantStatus,
          rejectionReason: isTargetApplicant
            ? status === "rejected"
              ? reason
              : applicant.rejectionReason // keep existing reason if not rejecting
            : applicant.rejectionReason,
          // relatedFile: applicant.relatedFile?.map((file) => file.id) || [],
        };
      });

      await axios.patch(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/bounties/${bountyId}?depth=0`,
        { applicants: updatedApplicants }
      );

      toast.success(`Applicant ${status} successfully!`);
      setLoadingType(null);
      window.location.reload();
    } catch (err) {
      console.error(err);
      toast.error("Failed to update status.");
    } finally {
      setLoading(false);
    }
  };

  const openModal = () => setIsModalOpen(true);
  const closeModal = () => {
    setIsModalOpen(false);
    setRejectionReason("");
  };

  const confirmRejection = async () => {
    try {
      setLoading(true);
      await handleStatusChange("rejected", rejectionReason);
      closeModal();
    } finally {
      setLoading(false);
    }
  };

  const acceptApplicant = async () => {
    try {
      setLoading(true);
      await handleStatusChange("approved");
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="px-6 py-4 flex flex-col relative max-h-full overflow-y-auto scrollbar-hide">
      <div className="overflow-y-auto max-w-[85%] mb-4">
        <div className="bg-indigo-800/30 p-4 rounded-lg shadow-md mb-6">
          <h3 className="font-semibold text-lg mb-2">
            {userName}&apos;s Proposal
          </h3>
          {/* {applicants?.phone && (
            <p className="text-gray-200 border-l-2 border-indigo-500 pl-3 italic">
              <Link href={`tel:${applicants?.phone}`}>{applicants?.phone}</Link>
            </p>
          )} */}
          {applicants?.linkedin && (
            <p className="text-gray-200 border-l-2 border-indigo-500 pl-3 italic">
              <Link href={`/${applicants?.linkedin}`} target="_blank">
                {applicants?.linkedin}
              </Link>
            </p>
          )}
          {approach && (
            <p className="text-gray-200 border-l-2 border-indigo-500 pl-3 italic break-words whitespace-normal truncate ">
              &apos;{approach}&apos;
            </p>
          )}
        </div>
      </div>
      {applicants?.applicantStatus === "rejected" && (
        <div className="bg-indigo-800/30 p-4 rounded-lg shadow-md mb-6">
          <h3 className="font-semibold text-lg mb-2">Rejection reasion</h3>
          <p className="text-gray-200 border-l-2 border-indigo-500 pl-3 italic">
            &apos;{applicants?.rejectionReason}&apos;
          </p>
        </div>
      )}
      {applicants?.relatedFile[0]?.url && (
        <div className="bg-indigo-800/30 p-4 rounded-lg shadow-md mb-6">
          <h3 className="font-semibold text-lg mb-2">Related file</h3>
          <div className="flex gap-2 items-center mt-2 border-l-2 border-indigo-500 pl-3">
            <Link
              href={applicants?.relatedFile[0].url}
              target="_blank"
              download
            >
              <Image alt="pdf" src={pdfimg} width={30} height={40} />
            </Link>
            <Link
              href={applicants?.relatedFile[0].url}
              target="_blank"
              download
            >
              <p>{applicants?.relatedFile[0].filename}</p>
              <span className="text-sm text-gray-500">
                {" "}
                Click here to view the PDF file.
              </span>
            </Link>
          </div>
        </div>
      )}

      {isOwner && (applicants as any)?.applicantStatus === "pending" && (
        <div className="mt-auto flex flex-row justify-end items-end gap-3">
          <Button
          variant="green"
            className="px-5 py-2 bg-green-600 text-white rounded-lg hover:bg-green-500 transition-colors font-medium"
            onClick={() => handleStatusChange("approved")}
            disabled={loading}
          >
            {loadingType === "approved" ? "Processing..." : "Accept"}
            {/* {loading ? "Processing..." : "Accept"} */}
          </Button>
          {applicants?.applicantStatus !== "rejected" && (
            <Button
            variant="red"
              className="px-5 py-2 bg-red-500 text-white rounded-lg hover:bg-red-400 transition-colors font-medium"
              onClick={openModal}
              disabled={loading}
            >
              {loadingType === "reject" ? "Submitting..." : "Reject"}
            </Button>
          )}
        </div>
      )}

      {/* Modal for Rejection */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-indigo-700 rounded-lg shadow-lg p-6 w-96 relative">
            <button
              onClick={closeModal}
              className="absolute top-3 right-3 text-white text-xl hover:text-black"
            >
              <X/>
            </button>
            <h2 className="text-lg font-semibold mb-4">Reason for Rejection</h2>
            <textarea
              className={`w-full h-32 p-2 border border-gray-300 rounded-md mb-4 resize-none bg-transparent placeholder-gray-400 ${
                rejectionReason.trim() ? "text-white" : "text-black"
              }`}
              placeholder="Enter reason..."
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
            ></textarea>
            <Button
            variant="red"
              className="w-full py-2 bg-red-500 text-white rounded-lg hover:bg-red-500 transition-colors font-medium"
              onClick={confirmRejection}
              disabled={loading || !rejectionReason.trim()}
            >
              {loadingType === "reject" ? "Submitting..." : "Confirm Rejection"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApplicantProposalCard;
