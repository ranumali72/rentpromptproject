import React, { useEffect, useState } from "react";
import { SpaceModal } from "../SpaceModal";
import { Button } from "../ui/button";
import { toast } from "sonner";

interface BountyRewardProps {
  bounty: any;
}

interface Applicant {
  id: string;
  userId: string;
  userName: string;
  approach: string;
  applicantStatus: "pending" | "approved" | "rejected";
  finalSubmissions?: Array<{
    file: string; // ID of product_files document
    submittedAt: string;
    notes?: string;
    status?: string;
    filename?: string; // For UI display
    url?: string; // For UI display
  }>;
  rewardJoules: number;
  relatedFile?: string[]; // Array of product_files IDs
}

const BountyReward = ({ bounty }: BountyRewardProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [acceptedSubmissionUsers, setAcceptedSubmissionUsers] = useState<
    Applicant[]
  >([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [selectedAmounts, setSelectedAmounts] = useState<
    { id: string; amount: number }[]
  >([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const total = selectedAmounts.reduce(
      (sum, entry) => sum + (entry.amount || 0),
      0
    );
    setTotalAmount(total);
  }, [selectedAmounts]);

  const getSubmissionUsers = () => {
    try {
      setIsLoading(true);
      const acceptSubmissionUsers = (bounty.applicants || []).filter(
        (applicant: Applicant) =>
          applicant.finalSubmissions?.some(
            (submission) => submission.status === "accepted"
          )
      );
      setAcceptedSubmissionUsers(acceptSubmissionUsers);
    } catch (err) {
      console.error("Error getting accepting submission's applicants:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAmountChange = (id: string, amount: number) => {
    if (amount < 0) return;
    setSelectedAmounts((prev) => {
      const existing = prev.find((entry) => entry.id === id);
      if (existing) {
        return prev.map((entry) =>
          entry.id === id ? { ...entry, amount } : entry
        );
      } else {
        return [...prev, { id, amount }];
      }
    });
  };

  const isValidTotal = totalAmount === bounty.estimatedPrice;

  const handleReleaseJoules = () => {
    if (!isValidTotal) return;
    setIsLoading(true);

    const releaseJoules = async () => {
      try {
        const response = await fetch(
          `/api/bounties/bounty-reward/${bounty.id}`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Access-Control-Allow-Origin": "*",
            },
            credentials: "include",
            body: JSON.stringify({
              winners: selectedAmounts,
            }),
          }
        );

        if (response.ok) {
          const result = await response.json();
          setIsLoading(false);
          toast.success("Released rewards successfully.");
          setIsModalOpen(false);
          window.location.reload();
        } else {
          toast.error("Failed to release joules.");
        }
      } catch (error) {
        toast.error("Error releasing joules:", error);
      }
    };

    releaseJoules();
  };
  return (
    <div className="ml-3">
      {bounty.applicants.length > 0 &&
       <button
        onClick={() => {
          getSubmissionUsers();
          setIsModalOpen(true);
        }}
        disabled={bounty.rewardReleased}
        className={`bg-indigo-900 w-max rounded-lg p-2 mt-4 ${
          bounty.rewardReleased ? "opacity-50 cursor-not-allowed" : ""
        }`}
      >
        Release joules
      </button>
      }
    
      <SpaceModal
        title=""
        description=""
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      >
        <div className="space-y-4 py-2 pb-4">
          {acceptedSubmissionUsers.length === 0 ? 
          <div className="text-lg">No accepted final submissions yet</div> :
          
          <div>{acceptedSubmissionUsers.map((user) => (
            <div key={user.userId} className="border p-4 rounded shadow">
              <div
                className="cursor-pointer text-lg font-semibold"
                onClick={() =>
                  setSelected(selected === user.userId ? null : user.userId)
                }
              >
                {user.userName}
              </div>

              {selected === user.userId && (
                <div className="mt-2">
                  <label className="block text-sm font-medium mb-1">
                    Enter Release Amount
                  </label>
                  <input
                    type="number"
                    className="border px-3 py-1 rounded w-full text-black"
                    placeholder="Enter amount"
                    value={
                      selectedAmounts
                        .find((entry) => entry.id === user.userId)
                        ?.amount?.toString() || ""
                    }
                    onChange={(e) =>
                      handleAmountChange(
                        user.userId,
                        parseFloat(e.target.value)
                      )
                    }
                  />
                </div>
              )}
            </div>
          ))}</div>}
          <div className="mt-4 text-sm white">
            Total Release Amount: <strong>{totalAmount}</strong> /{" "}
            {bounty.estimatedPrice}
            {!isValidTotal && (
              <p className="text-red-500 mt-1">
                Total must equal {bounty.estimatedPrice}
              </p>
            )}
          </div>
          <Button className={`${acceptedSubmissionUsers.length === 0 ? 'opacity-50 cursor-not-allowed' : ''}`} onClick={handleReleaseJoules}>
            {isLoading ? "Releasing Joules.." : "Release joules"}
          </Button>
        </div>
      </SpaceModal>
    </div>
  );
};

export default BountyReward;
