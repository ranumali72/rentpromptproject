import React, { useEffect, useState } from "react";
import { SpaceModal } from "../SpaceModal";
import { Button } from "../ui/button";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { CheckCircle, Award, AlertCircle, ArrowRight } from "lucide-react";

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
    <div>
        {bounty.applicants.length > 0 &&  bounty.status === 'approved' &&
         <Button
          variant="gradient"
          onClick={() => {
            getSubmissionUsers();
            setIsModalOpen(true);
          }}
          disabled={bounty.rewardReleased}
          className={` absolute bottom-2 right-2 rounded-lg px-4 py-2 text-white shadow-lg flex items-center gap-2 ${bounty.rewardReleased ? "opacity-50 cursor-not-allowed" : "hover:shadow-xl"}`}
        >
          <Award className="h-5 w-5" />
          {bounty.rewardReleased ? "Rewards Released" : "Release Joules"}
        </Button>}
    
      <SpaceModal
        title="Release Bounty Rewards"
        description="Distribute joules to accepted submissions" isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      >
        <div className="space-y-6 py-4 max-h-[70vh] overflow-y-auto no-scrollbar">
          <div className="bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10 p-4 rounded-lg mb-6">
            <h3 className="text-xl font-semibold mb-2">Reward Distribution</h3>
            <p className="text-sm text-gray-400">
              Allocate the total bounty amount of <span className="font-bold text-white">{bounty.estimatedPrice} joules</span> among accepted submissions.
            </p>
          </div>
          
          {acceptedSubmissionUsers.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-8 text-center"> 
              <AlertCircle className="h-12 w-12 text-gray-400 mb-4" />
              <p className="text-gray-300">No accepted submissions found</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {acceptedSubmissionUsers.map((user) => (
                <motion.div 
                  key={user.userId} 
                  className="border border-indigo-500/30 bg-black/20 backdrop-blur-sm p-6 rounded-xl shadow-lg overflow-hidden relative"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 rounded-bl-full -z-10" />
                  
                  <div
                    className="cursor-pointer flex items-center gap-3 mb-3"
                    onClick={() =>
                      setSelected(selected === user.userId ? null : user.userId)
                    }
                  >
                    <div className="h-10 w-10 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold">
                      {user.userName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold">{user.userName}</h3>
                      <p className="text-xs text-gray-400">{user.finalSubmissions?.length || 0} accepted submission(s)</p>
                    </div>
                    <div className="ml-auto">
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="bg-indigo-500  hover:bg-indigo-600 border-indigo-500/50 text-white hover:bg-indigo-500/20"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelected(selected === user.userId ? null : user.userId);
                        }}
                      >
                        {selected === user.userId ? "Hide" : "Allocate"}
                      </Button>
                    </div>
                  </div>

                  {selected === user.userId && (
                    <motion.div 
                      className="mt-4 border-t border-indigo-500/30 pt-4"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      transition={{ duration: 0.3 }}
                    >
                      <label className="block text-sm font-medium mb-2 text-indigo-300">
                        Reward Amount (in joules)
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="number"
                          className="border border-indigo-500/50 bg-black/30 px-4 py-2 rounded-lg w-full text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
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
                        <Button 
                          variant="outline"
                          className="bg-indigo-500 hover:bg-indigo-600 border-indigo-500/50 text-white hover:bg-indigo-500/20"
                          onClick={() => handleAmountChange(user.userId, bounty.estimatedPrice)}
                        >
                          Max
                        </Button>
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              ))}
            </div>
          )}
          
          <div className="sticky bottom-0 bg-black/80 backdrop-blur-md p-4 rounded-lg border border-indigo-500/30 mt-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-gray-300">Total Allocation:</span>
              <div className="flex items-center gap-2">
                <span className={`text-lg font-bold ${isValidTotal ? 'text-green-400' : 'text-amber-400'}`}>
                  {totalAmount}
                </span>
                <span className="text-gray-400">/ {bounty.estimatedPrice}</span>
                {isValidTotal && <CheckCircle className="h-5 w-5 text-green-400" />}
              </div>
            </div>
            
            {!isValidTotal && (
              <p className="text-amber-400 text-sm mb-3 flex items-center gap-1">
                <AlertCircle className="h-4 w-4" />
                Total must equal {bounty.estimatedPrice} joules
              </p>
            )}
            
            <Button 
              className="w-full bg-gradient-to-br from-indigo-500 via-purple-600 to-indigo-700 hover:from-indigo-700 hover:via-purple-600 hover:to-indigo-500 text-white hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-2"
              onClick={handleReleaseJoules}
              disabled={!isValidTotal || isLoading}
            >
              {isLoading ? (
                "Processing..."
              ) : (
                <>
                  Release Rewards <ArrowRight className="h-4 w-4 ml-1" />
                </>
              )}
            </Button>
          </div>
        </div>
      </SpaceModal>
    </div>
  );
};

export default BountyReward;
