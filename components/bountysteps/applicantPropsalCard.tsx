import React, { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import Link from "next/link";
import Image from "next/image";
import { Button } from "../ui/button";
import { X } from "lucide-react";

interface ProposalCardProps {
  // userName: string;
  // approach: string;
  isOwner: boolean;
  // applicantId: string;
  bounty: {
    id: string;
    applicantsLimit: number;
    applicants: any[];
    slug: string;
  };
  selectedApplicant?: any;
}

const ApplicantProposalCard: React.FC<ProposalCardProps> = ({
  // userName,
  // approach,
  isOwner,
  // applicantId,
  bounty,
  selectedApplicant,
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
      setLoading(true);

      // Call the new backend endpoint directly
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties/${bounty?.id}/updateApplicant`,
        {
          applicantId: selectedApplicant?.userId, // or id depending on your schema
          status,
          rejectionReason: reason,
        },
        {
          withCredentials: true,
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      const updatedApplicant = response.data.applicant;

      // Optionally update your local state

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
      setIsModalOpen(false);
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

  const downloadFile = async (fileName: string, displayFileName: string) => {
    toast.loading("Downloading...");

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/downloadUploadedFile/${fileName}`
      );

      if (!response.ok) {
        let errorMessage = `Download failed with status ${response.status}`;
        try {
          const errorText = await response.text();
          if (errorText) {
            errorMessage += `: ${errorText}`;
          }
        } catch (e) {}
        throw new Error(errorMessage);
      }

      const blob = await response.blob();
      if (!blob || blob.size === 0) {
        throw new Error("Downloaded file is empty.");
      }
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = displayFileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);

      toast.dismiss();
      toast.success("Download Successful");
    } catch (error: any) {
      console.error("Download error:", error);
      toast.dismiss();
      toast.error(error.message || "Download failed");
    }
  };

  const approvedCount = bounty?.applicants?.filter(
    (app: any) => app.applicantStatus === "approved"
  ).length;
  const hasLimit =
    bounty?.applicantsLimit !== null &&
    bounty?.applicantsLimit !== undefined &&
    bounty?.applicantsLimit !== 0;

  const canAcceptMore = hasLimit && approvedCount < bounty.applicantsLimit;
  // console.log("canAcceptmore", canAcceptMore);
  return (
    <div className="px-6 py-4 flex flex-col relative max-h-full overflow-y-auto scrollbar-hide">
      <div className="bg-card p-4 rounded-lg shadow-md overflow-y-auto max-w-[85%] mb-4">
        <h3 className="font-semibold text-lg mb-2 text-secondary-foreground">
          {selectedApplicant?.userName}&apos;s Proposal
        </h3>
        {/* {applicants?.phone && (
            <p className="text-gray-200 border-l-2 border-indigo-500 pl-3 italic">
              <Link href={`tel:${applicants?.phone}`}>{applicants?.phone}</Link>
            </p>
          )} */}
        {selectedApplicant?.linkedin && (
          <p className="text-muted-foreground border-l-2 border-secondary-foreground pl-3 italic ">
            <Link href={`/${selectedApplicant?.linkedin}`} target="_blank">
              {selectedApplicant?.linkedin}
            </Link>
          </p>
        )}
        {selectedApplicant?.approach && (
          <p className="text-muted-foreground border-l-2 border-secondary-foreground pl-3 italic break-words whitespace-normal truncate ">
            &apos;{selectedApplicant?.approach}&apos;
          </p>
        )}
      </div>

      {selectedApplicant?.relatedFile[0]?.url && (
        <div className="bg-accent p-4 rounded-lg shadow-md mb-6 max-w-[85%]">
          <h3 className="font-semibold text-lg mb-2">Related file</h3>
          <div
            className="flex gap-2 items-center mt-2 border-l-2 border-secondary-foreground pl-3 cursor-pointer"
            onClick={() =>
              downloadFile(
                selectedApplicant?.relatedFile[0].filename, // This can be a filename or fileId depending on your API design
                selectedApplicant?.relatedFile[0].filename
              )
            }
          >
            <div
            // href={applicant?.relatedFile[0].url}
            // target="_blank"
            >
              <Image
                alt="pdf"
                src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/PDF-icon.svg.webp`}
                width={30}
                height={40}
              />
            </div>
            <div className="flex flex-col gap-1">
              <span>{selectedApplicant?.relatedFile[0].filename}</span>
              <span className="text-sm text-muted-foreground">
                {" "}
                Click here to download the proposal PDF.
              </span>
            </div>
          </div>
        </div>
      )}

      {selectedApplicant?.applicantStatus === "rejected" && (
        <div className="bg-accent/40 text-destructive p-4 rounded-lg shadow-md mb-6 max-w-[85%] border border-border">
          <h3 className="font-semibold text-lg mb-2">Rejection Reason</h3>
          <p className="pl-3 italic border-l-4 border-desctructive text-sm">
            {selectedApplicant?.rejectionReason}
          </p>
        </div>
      )}

      {isOwner && (selectedApplicant as any)?.applicantStatus === "pending" && (
        <div className="mt-auto flex flex-row justify-end items-end gap-3">
          {canAcceptMore && (
            <Button
              variant="green"
              className="px-5 py-2 rounded-lg  transition-colors font-medium"
              onClick={() => handleStatusChange("approved")}
              disabled={loading}
            >
              {loadingType === "approved" ? "Processing..." : "Accept"}
              {/* {loading ? "Processing..." : "Accept"} */}
            </Button>
          )}
          {!canAcceptMore && (
            <p className="text-sm text-destructive">
              Applicant limit reached — can&apos;t accept more.
            </p>
          )}
          {selectedApplicant?.applicantStatus !== "rejected" && (
            <Button
              variant="red"
              className="px-5 py-2 rounded-lg transition-colors font-medium"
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
          <div className="bg-card rounded-2xl shadow-lg p-6 w-96 relative border-2 border-border">
            <button
              onClick={closeModal}
              className="absolute top-3 right-3 text-secondary-foreground text-xl hover:bg-accent/80 rounded-lg"
            >
              <X />
            </button>
            <h2 className="text-lg font-semibold mb-4 text-secondary-foreground">
              Enter Rejection Reason
            </h2>
            <textarea
              className={`w-full h-32 p-2 border border-border focus:ring-1 focus:ring-ring rounded-lg mb-4 resize-none bg-transparent placeholder-muted-foreground ${
                rejectionReason.trim() ? "text-foreground" : "text-muted-foreground"
              }`}
              placeholder="Please enter the rejection reason..."
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
            ></textarea>

            <div className="flex justify-end gap-3">
              <Button
                onClick={() => {
                  setIsModalOpen(false);
                  setRejectionReason("");
                }}
                variant="secondary"
              >
                Cancel
              </Button>

              <Button
                onClick={confirmRejection}
                variant="red"
                disabled={loading || !rejectionReason.trim()}
              >
                {loadingType === "reject" ? "Rejecting..." : "Reject"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApplicantProposalCard;
