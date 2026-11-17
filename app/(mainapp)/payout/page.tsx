"use client";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useUser } from "@/app/context/UserContext";
import { track } from "@/lib/analytics";
import { Loader2, ArrowLeft, CheckCircle2, History, Landmark, CreditCard, Globe, Banknote } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface FormData {
  userName?: string;
  userType: "indian" | "foreign";
  bankAccount?: string;
  confirmBankAccount?: string;
  ifscCode?: string;
  upiId?: string;
  confirmUpiId?: string;
  acceptTerms: boolean;
  payoutType: string;
  country?: string;
  internationalDetails?: string;
  coinsToWithdrawBank?: string;
  coinsToWithdrawUPI?: string;
  coinsToWithdrawInterNational: string;
}

export default function PayoutPage() {
  const [formData, setFormData] = useState<FormData>({
    userType: "indian",
    acceptTerms: false,
    payoutType: "bank",
    coinsToWithdrawInterNational:"",
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const { user, isLoadingUser } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isLoadingUser && !user) {
      router.replace("/sign-in?from=/payout");
    }
  }, [isLoadingUser, user, router]);

  const validateForm = (updatedData: FormData) => {
    let newErrors: { [key: string]: string } = {};

    // General validations
    if (!updatedData.userName) newErrors.userName = "Account Holder Name is required";

    // Excludes promo/discount credits (nonWithdrawableBalance), which are spendable but not eligible for Payout.
    const withdrawableBalance = Math.max(0, (user?.coinBalance || 0) - (user?.nonWithdrawableBalance || 0));
    const withdrawableBalanceDisplay = Number(withdrawableBalance).toFixed(1);

    // Payout type specific validations
    switch (updatedData.payoutType) {
      case "bank":
        if (Number(withdrawableBalance) < 500) {
          newErrors.coinsToWithdrawBank = `Your withdrawable balance (${withdrawableBalanceDisplay}) is below the minimum required (500 Joules).`;
        } else if (Number(updatedData.coinsToWithdrawBank) > withdrawableBalance) {
          newErrors.coinsToWithdrawBank = `Withdrawal amount cannot exceed your withdrawable balance (${withdrawableBalanceDisplay}).`;
        } else if (Number(updatedData.coinsToWithdrawBank) < 500) {
          newErrors.coinsToWithdrawBank = "Minimum 500 credits required for withdrawal";
        }

        if (!updatedData.bankAccount) {
          newErrors.bankAccount = "Bank account is required";
        } else if (!/^\d+$/.test(updatedData.bankAccount)) {
          newErrors.bankAccount = "Bank account must be numeric";
        }

        if (!updatedData.confirmBankAccount) {
          newErrors.confirmBankAccount = "Please confirm your bank account";
        } else if (updatedData.bankAccount !== updatedData.confirmBankAccount) {
          newErrors.confirmBankAccount = "Entered Bank Account Number does not match";
        }

        if (!updatedData.ifscCode) {
          newErrors.ifscCode = "IFSC code is required";
        } else if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(updatedData.ifscCode)) {
          newErrors.ifscCode = "Invalid IFSC code format (should be alphanumeric and uppercase)";
        }
        break;

      case "upi":
        if (Number(withdrawableBalance) < 500) {
          newErrors.coinsToWithdrawUPI = `Your withdrawable balance (${withdrawableBalanceDisplay}) is below the minimum required (500 Joules).`;
        } else if (Number(updatedData.coinsToWithdrawUPI) > withdrawableBalance) {
          newErrors.coinsToWithdrawUPI = `Withdrawal amount cannot exceed your withdrawable balance (${withdrawableBalanceDisplay}).`;
        } else if (Number(updatedData.coinsToWithdrawUPI) < 500) {
          newErrors.coinsToWithdrawUPI = "Minimum 500 credits required for withdrawal";
        }

        if (!updatedData.upiId) {
          newErrors.upiId = "UPI ID is required";
        } else if (!/^[a-zA-Z0-9.\-_]+@[a-zA-Z]+$/.test(updatedData.upiId)) {
          newErrors.upiId = "Invalid UPI ID format";
        }

        if (!updatedData.confirmUpiId) {
          newErrors.confirmUpiId = "Please confirm your UPI ID";
        } else if (updatedData.upiId !== updatedData.confirmUpiId) {
          newErrors.confirmUpiId = "Entered UPI Address does not match";
        }
        break;

      case "international":
        if (Number(withdrawableBalance) < 1000) {
          newErrors.coinsToWithdrawInterNational = `Your withdrawable balance (${withdrawableBalanceDisplay}) is below the minimum required (1000 Joules).`;
        } else if (Number(updatedData.coinsToWithdrawInterNational) > withdrawableBalance) {
          newErrors.coinsToWithdrawInterNational = `Withdrawal amount cannot exceed your withdrawable balance (${withdrawableBalanceDisplay}).`;
        } else if (Number(updatedData.coinsToWithdrawInterNational) < 1000) {
          newErrors.coinsToWithdrawInterNational = "Minimum 1000 credits required for withdrawal";
        }

        if (!updatedData.internationalDetails) {
          newErrors.internationalDetails = "Please provide international payment details";
        }
        break;
    }

    if (!updatedData.acceptTerms) {
      newErrors.acceptTerms = "You must accept terms and conditions";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const filteredData: FormData = { ...formData }; 

    if (formData.payoutType === "bank") {
      delete filteredData.upiId;
      delete filteredData.confirmUpiId;
      delete filteredData.internationalDetails;
    } else if (formData.payoutType === "upi") {
      delete filteredData.bankAccount;
      delete filteredData.confirmBankAccount;
      delete filteredData.ifscCode;
      delete filteredData.internationalDetails;
    } else if (formData.payoutType === "international") {
      delete filteredData.bankAccount;
      delete filteredData.confirmBankAccount;
      delete filteredData.ifscCode;
      delete filteredData.upiId;
      delete filteredData.confirmUpiId;
    }

    if (validateForm(filteredData)) {
      setIsSubmitting(true);
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/payout?depth=0`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            credentials: 'include',
            // Only the SELECTED method's group is sent: amounts typed on another tab must never ride along (the
            // server also rejects a request with more than one non-zero amount and clears the other groups).
            body: JSON.stringify({
              ...(formData.payoutType === "bank"
                ? {
                    bankDetails: {
                      accountNumber: formData.bankAccount,
                      confirmAccountNumber: formData.confirmBankAccount,
                      ifscCode: formData.ifscCode,
                      withdrawAmountBank: formData.coinsToWithdrawBank,
                    },
                  }
                : formData.payoutType === "upi"
                  ? {
                      upiDetails: {
                        upiAddress: formData.upiId,
                        confirmUpiAddress: formData.confirmUpiId,
                        withdrawAmountUpi: formData.coinsToWithdrawUPI,
                      },
                    }
                  : {
                      international: {
                        country: formData.country,
                        internationalDetails: formData.internationalDetails,
                        withdrawAmountInternational: formData.coinsToWithdrawInterNational,
                      },
                    }),
              username: formData.userName,
              payoutType: formData.payoutType,
            }),
          }
        );

        if (res.ok) {
          track('PAYOUT_REQUESTED', { payout_method: formData.payoutType });
          toast.success("Payout Request Submitted successfully!");
          setIsSuccess(true);
        } else {
          // Payload's APIError responses are { errors: [{ message }] } — show the real reason instead of a generic message.
          let message = "Payout request failed, please contact support team";
          try {
            const body = await res.json();
            message = body?.errors?.[0]?.message || message;
          } catch {
            // Non-JSON error body — keep the generic message.
          }
          toast.error(message);
        }
      } catch (error) {
        toast.error("Payout request failed, please contact support team")
      } finally {
        setIsSubmitting(false);
      }
    } else {
      toast.error("Please fill all required fields correctly.");
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value, type } = e.target;
    let updatedValue = value;

    if (name === "coinsToWithdrawBank" || name === "coinsToWithdrawUPI" || name === "coinsToWithdrawInterNational") {
      updatedValue = updatedValue.replace(/[^0-9]/g, "");
    }

    if (name === "ifscCode") {
      updatedValue = value.toUpperCase();
    }

    let updatedData = { ...formData, [name]: updatedValue };
    if (type === "checkbox") {
      const isChecked = (e.target as HTMLInputElement).checked;
      updatedData = { ...formData, [name]: isChecked };
    }

    const updatedErrors = { ...errors };
    if (name in updatedErrors) {
      delete updatedErrors[name];
      setErrors(updatedErrors);
    }

    setFormData(updatedData);
  };

  const handlePayoutTypeChange = (val: string) => {
    setErrors({});
    setFormData({ ...formData, payoutType: val });
  };

  if (isLoadingUser || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-dash">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dash py-12 px-4 sm:px-6 lg:px-8 mt-16 md:mt-10">
      <div className="max-w-4xl mx-auto">
        <Link 
          href="/" 
          className="inline-flex items-center text-sm font-medium text-slate-400 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Home
        </Link>
        
        <div className="bg-gradient-to-tr from-dash to-sidebar-primary border border-white/10 rounded-2xl shadow-xl overflow-hidden">
          
          <Tabs defaultValue="request" className="w-full">
            <div className="border-b border-white/10 px-6 py-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h1 className="text-lg md:text-2xl font-bold text-white tracking-tight">Payout Management</h1>
                  <p className="text-sm text-slate-400 mt-1 flex items-center flex-wrap">
                    Available for Payout: <span className="text-white font-semibold mx-1">{Number(Math.max(0, (user.coinBalance || 0) - (user.nonWithdrawableBalance || 0))).toFixed(1)}</span>
                    <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} width={16} height={16} alt="Joules" className="ml-0.5" />
                    {(user.nonWithdrawableBalance || 0) > 0 && (
                      <span className="text-xs text-slate-500 ml-2">
                        ({Number(user.nonWithdrawableBalance).toFixed(1)} promo credits excluded from Payout)
                      </span>
                    )}
                  </p>
                </div>
                <TabsList className="bg-black/20 border border-white/5 mt-4 sm:mt-0 p-1">
                  <TabsTrigger value="request" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-slate-300">
                    <Banknote className="h-4 w-4 mr-2" />
                    Request Payout
                  </TabsTrigger>
                  <TabsTrigger value="history" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-slate-300">
                    <History className="h-4 w-4 mr-2" />
                    History
                  </TabsTrigger>
                </TabsList>
              </div>
            </div>

            <TabsContent value="request" className="m-0 focus-visible:ring-0">
              {user.payoutBlocked ? (
                <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
                  <div className="h-20 w-20 bg-red-500/20 rounded-full flex items-center justify-center mb-6">
                    <Banknote className="h-10 w-10 text-red-500" />
                  </div>
                  <h2 className="text-2xl font-bold text-white mb-2">Payout Requests Restricted</h2>
                  <p className="text-slate-400 max-w-md mb-8">
                    Your account is currently restricted from submitting Payout requests. If you believe this is
                    an error, contact <a href="mailto:support@rentprompts.com" className="text-primary underline">support@rentprompts.com</a>.
                  </p>
                  <Link href="/">
                    <button className="px-6 py-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-md transition-colors font-medium text-sm">
                      Back to Home
                    </button>
                  </Link>
                </div>
              ) : isSuccess ? (
                <div className="flex flex-col items-center justify-center py-20 px-6 text-center animate-in fade-in zoom-in duration-300">
                  <div className="h-20 w-20 bg-green-500/20 rounded-full flex items-center justify-center mb-6">
                    <CheckCircle2 className="h-10 w-10 text-green-500" />
                  </div>
                  <h2 className="text-2xl font-bold text-white mb-2">Request Submitted Successfully!</h2>
                  <p className="text-slate-400 max-w-md mb-8">
                    Your payout request has been received and is currently being processed. It usually takes 2-3 business days.
                  </p>
                  <div className="flex gap-4">
                    <button 
                      onClick={() => {
                        setIsSuccess(false);
                        setFormData({
                          ...formData,
                          coinsToWithdrawBank: "",
                          coinsToWithdrawUPI: "",
                          coinsToWithdrawInterNational: "",
                          bankAccount: "",
                          confirmBankAccount: "",
                          ifscCode: "",
                          upiId: "",
                          confirmUpiId: "",
                          acceptTerms: false,
                        });
                      }}
                      className="px-6 py-2 bg-white/10 hover:bg-white/20 text-white rounded-md transition-colors font-medium text-sm border border-white/10"
                    >
                      Submit Another
                    </button>
                    <Link href="/">
                      <button className="px-6 py-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-md transition-colors font-medium text-sm">
                        Back to Home
                      </button>
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="p-6 md:p-8">
                  <form onSubmit={handleSubmit} className="space-y-8">
                    
                    <div className="space-y-4">
                      <label className="block text-sm font-medium text-slate-300">Select Payout Method</label>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <MethodCard 
                          id="bank" 
                          icon={<Landmark className="h-5 w-5" />} 
                          title="Bank Transfer" 
                          selected={formData.payoutType === "bank"} 
                          onClick={() => handlePayoutTypeChange("bank")} 
                        />
                        <MethodCard 
                          id="upi" 
                          icon={<CreditCard className="h-5 w-5" />} 
                          title="UPI Details" 
                          selected={formData.payoutType === "upi"} 
                          onClick={() => handlePayoutTypeChange("upi")} 
                        />
                        <MethodCard 
                          id="international" 
                          icon={<Globe className="h-5 w-5" />} 
                          title="International" 
                          selected={formData.payoutType === "international"} 
                          onClick={() => handlePayoutTypeChange("international")} 
                        />
                      </div>
                    </div>

                    <div className="bg-black/20 border border-white/5 rounded-xl p-6 space-y-6">
                      <LabelInputContainer>
                        <Label htmlFor="userName" className="text-slate-300">Account Holder Name <span className="text-red-500">*</span></Label>
                        <Input
                          name="userName"
                          className="bg-black/30 border-white/10 text-white placeholder:text-slate-500"
                          placeholder="Enter Account Holder Name"
                          type="text"
                          value={formData.userName || ""}
                          onChange={handleInputChange}
                          disabled={isSubmitting}
                        />
                        {errors.userName && <p className="text-red-400 text-xs mt-1">{errors.userName}</p>}
                      </LabelInputContainer>

                      {formData.payoutType === "bank" && (
                        <div className="grid gap-6">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <LabelInputContainer>
                              <Label htmlFor="bankAccount" className="text-slate-300">Bank Account Number <span className="text-red-500">*</span></Label>
                              <Input
                                type="text"
                                name="bankAccount"
                                placeholder="Enter Account Number"
                                value={formData.bankAccount || ""}
                                onChange={handleInputChange}
                                className="bg-black/30 border-white/10 text-white placeholder:text-slate-500"
                                disabled={isSubmitting}
                              />
                              {errors.bankAccount && <p className="text-red-400 text-xs mt-1">{errors.bankAccount}</p>}
                            </LabelInputContainer>

                            <LabelInputContainer>
                              <Label htmlFor="confirmBankAccount" className="text-slate-300">Confirm Account Number <span className="text-red-500">*</span></Label>
                              <Input
                                type="text"
                                name="confirmBankAccount"
                                placeholder="Re-Enter Account Number"
                                value={formData.confirmBankAccount || ""}
                                onChange={handleInputChange}
                                className="bg-black/30 border-white/10 text-white placeholder:text-slate-500"
                                disabled={isSubmitting}
                              />
                              {errors.confirmBankAccount && <p className="text-red-400 text-xs mt-1">{errors.confirmBankAccount}</p>}
                            </LabelInputContainer>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <LabelInputContainer>
                              <Label htmlFor="ifscCode" className="text-slate-300">IFSC Code <span className="text-red-500">*</span></Label>
                              <Input
                                type="text"
                                name="ifscCode"
                                placeholder="Enter IFSC Code"
                                value={formData.ifscCode || ""}
                                onChange={handleInputChange}
                                className="bg-black/30 border-white/10 text-white placeholder:text-slate-500"
                                disabled={isSubmitting}
                              />
                              {errors.ifscCode && <p className="text-red-400 text-xs mt-1">{errors.ifscCode}</p>}
                            </LabelInputContainer>

                            <LabelInputContainer>
                              <Label htmlFor="coinsToWithdrawBank" className="text-slate-300">Credits to Withdraw <span className="text-red-500">*</span></Label>
                              <Input
                                type="text"
                                name="coinsToWithdrawBank"
                                placeholder="Min 500 Joules"
                                value={formData.coinsToWithdrawBank || ""}
                                onChange={handleInputChange}
                                className="bg-black/30 border-white/10 text-white placeholder:text-slate-500"
                                disabled={isSubmitting}
                              />
                              {errors.coinsToWithdrawBank && <p className="text-red-400 text-xs mt-1">{errors.coinsToWithdrawBank}</p>}
                            </LabelInputContainer>
                          </div>
                        </div>
                      )}

                      {formData.payoutType === "upi" && (
                        <div className="grid gap-6">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <LabelInputContainer>
                              <Label htmlFor="upiId" className="text-slate-300">UPI ID <span className="text-red-500">*</span></Label>
                              <Input
                                type="text"
                                name="upiId"
                                placeholder="Enter UPI Address"
                                value={formData.upiId || ""}
                                onChange={handleInputChange}
                                className="bg-black/30 border-white/10 text-white placeholder:text-slate-500"
                                disabled={isSubmitting}
                              />
                              {errors.upiId && <p className="text-red-400 text-xs mt-1">{errors.upiId}</p>}
                            </LabelInputContainer>

                            <LabelInputContainer>
                              <Label htmlFor="confirmUpiId" className="text-slate-300">Confirm UPI ID <span className="text-red-500">*</span></Label>
                              <Input
                                type="text"
                                name="confirmUpiId"
                                placeholder="Enter Confirm UPI Address"
                                value={formData.confirmUpiId || ""}
                                onChange={handleInputChange}
                                className="bg-black/30 border-white/10 text-white placeholder:text-slate-500"
                                disabled={isSubmitting}
                              />
                              {errors.confirmUpiId && <p className="text-red-400 text-xs mt-1">{errors.confirmUpiId}</p>}
                            </LabelInputContainer>
                          </div>
                          
                          <LabelInputContainer>
                            <Label htmlFor="coinsToWithdrawUPI" className="text-slate-300">Credits to Withdraw <span className="text-red-500">*</span></Label>
                            <Input
                              type="text"
                              name="coinsToWithdrawUPI"
                              placeholder="Min 500 Joules"
                              value={formData.coinsToWithdrawUPI || ""}
                              onChange={handleInputChange}
                              className="bg-black/30 border-white/10 text-white placeholder:text-slate-500"
                              disabled={isSubmitting}
                            />
                            {errors.coinsToWithdrawUPI && <p className="text-red-400 text-xs mt-1">{errors.coinsToWithdrawUPI}</p>}
                          </LabelInputContainer>
                        </div>
                      )}

                      {formData.payoutType === "international" && (
                        <div className="grid gap-6">
                          <LabelInputContainer>
                            <Label htmlFor="internationalDetails" className="text-slate-300">Payment Details <span className="text-red-500">*</span></Label>
                            <textarea
                              name="internationalDetails"
                              placeholder="Provide Stripe ID, PayPal email, or SWIFT details..."
                              value={formData.internationalDetails || ""}
                              onChange={handleInputChange}
                              className="w-full rounded-md border border-white/10 bg-black/30 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary min-h-[100px]"
                              disabled={isSubmitting}
                            />
                            <p className="text-slate-400 text-xs mt-1">Please provide complete international fund transfer information.</p>
                            {errors.internationalDetails && <p className="text-red-400 text-xs mt-1">{errors.internationalDetails}</p>}
                          </LabelInputContainer>

                          <LabelInputContainer>
                            <Label htmlFor="coinsToWithdrawInterNational" className="text-slate-300">Credits to Withdraw <span className="text-red-500">*</span></Label>
                            <Input
                              type="text"
                              name="coinsToWithdrawInterNational"
                              placeholder="Min 1000 Joules"
                              value={formData.coinsToWithdrawInterNational || ""}
                              onChange={handleInputChange}
                              className="bg-black/30 border-white/10 text-white placeholder:text-slate-500"
                              disabled={isSubmitting}
                            />
                            {errors.coinsToWithdrawInterNational && <p className="text-red-400 text-xs mt-1">{errors.coinsToWithdrawInterNational}</p>}
                          </LabelInputContainer>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col space-y-4">
                      <label className="flex items-start text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          name="acceptTerms"
                          checked={formData.acceptTerms}
                          onChange={handleInputChange}
                          className="mt-1 mr-3 h-4 w-4 rounded border-white/20 bg-black/30 text-primary focus:ring-primary"
                          disabled={isSubmitting}
                        />
                        <span className="text-sm leading-relaxed">
                          I confirm that the provided details are accurate. I understand that incorrect details may result in payout delays or failures, and I accept the terms of service regarding withdrawals.
                        </span>
                      </label>
                      {errors.acceptTerms && <p className="text-red-400 text-xs font-medium">{errors.acceptTerms}</p>}
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className={cn(
                        "w-full flex items-center justify-center py-3 px-4 rounded-lg text-sm font-semibold text-primary-foreground shadow-lg transition-all",
                        isSubmitting ? "bg-primary/70 cursor-not-allowed" : "bg-primary hover:bg-primary/90 hover:shadow-primary/20 hover:-translate-y-0.5"
                      )}
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="animate-spin mr-2 h-5 w-5" />
                          Processing Request...
                        </>
                      ) : (
                        "Submit Payout Request"
                      )}
                    </button>
                  </form>
                </div>
              )}
            </TabsContent>

            <TabsContent value="history" className="m-0 focus-visible:ring-0">
              <PayoutHistoryTab />
            </TabsContent>
            
          </Tabs>
        </div>
      </div>
    </div>
  );
}

function MethodCard({ id, icon, title, selected, onClick }: { id: string, icon: React.ReactNode, title: string, selected: boolean, onClick: () => void }) {
  return (
    <div 
      onClick={onClick}
      className={cn(
        "flex flex-col items-center justify-center p-4 rounded-xl border cursor-pointer transition-all duration-200",
        selected 
          ? "bg-primary/10 border-primary text-primary" 
          : "bg-black/20 border-white/10 text-slate-400 hover:bg-white/5 hover:text-slate-300"
      )}
    >
      <div className="mb-2">{icon}</div>
      <span className="text-sm font-medium">{title}</span>
    </div>
  );
}

const LabelInputContainer: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => {
  return <div className={cn("flex flex-col space-y-1.5 w-full", className)}>{children}</div>;
};

function PayoutHistoryTab() {
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/payout?depth=0&limit=50&sort=-createdAt`, {
          credentials: 'include'
        });
        if (res.ok) {
          const data = await res.json();
          setHistory(data.docs || []);
        }
      } catch (error) {
        console.error("Failed to fetch history", error);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
        <p className="text-slate-400 text-sm">Loading payout history...</p>
      </div>
    );
  }

  if (history.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center px-4">
        <div className="h-16 w-16 bg-white/5 rounded-full flex items-center justify-center mb-4">
          <History className="h-8 w-8 text-slate-500" />
        </div>
        <h3 className="text-lg font-medium text-white mb-2">No past payouts found</h3>
        <p className="text-slate-400 text-sm max-w-sm">You haven't requested any payouts yet. Submit a request from the other tab.</p>
      </div>
    );
  }

  // Same precedence as the admin payout table and the server (the method whose details are filled in), so the
  // amount shown always belongs to the method shown.
  const getAmount = (req: any) => {
    // Legacy requests carried every tab's fields: when the shown method has no amount, show what completion deducts.
    const deducted = req.bankDetails?.withdrawAmountBank || req.upiDetails?.withdrawAmountUpi || req.international?.withdrawAmountInternational;
    if (req.bankDetails?.accountNumber) return req.bankDetails.withdrawAmountBank || deducted || '---';
    if (req.upiDetails?.upiAddress) return req.upiDetails.withdrawAmountUpi || deducted || '---';
    if (req.international?.internationalDetails) return req.international.withdrawAmountInternational || deducted || '---';
    return deducted || '---';
  };

  const getMethodType = (req: any) => {
    if (req.bankDetails?.accountNumber) return 'Bank Transfer';
    if (req.upiDetails?.upiAddress) return 'UPI Transfer';
    if (req.international?.internationalDetails) return 'International';
    return 'Unknown';
  };

  return (
    <div className="p-0">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-black/40 text-slate-400">
            <tr>
              <th className="px-6 py-4 font-medium">Date</th>
              <th className="px-6 py-4 font-medium">Method</th>
              <th className="px-6 py-4 font-medium">Amount</th>
              <th className="px-6 py-4 font-medium text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 bg-transparent">
            {history.map((req, i) => (
              <tr key={i} className="hover:bg-white/5 transition-colors">
                <td className="px-6 py-4 text-slate-300 whitespace-nowrap">
                  {new Date(req.createdAt).toLocaleString(undefined, {
                    year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true
                  })}
                </td>
                <td className="px-6 py-4 text-white font-medium">
                  {getMethodType(req)}
                </td>
                <td className="px-6 py-4 text-slate-300">
                  <span className="font-semibold text-white">{getAmount(req)}</span> Joules
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex flex-col items-end gap-1">
                    <span className={cn(
                      "inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium capitalize",
                      req.status === 'completed' ? "bg-green-500/10 text-green-400 border border-green-500/20" :
                      // 'processed' = picked up / in flight, NOT paid yet: amber, not the green of completed.
                      req.status === 'processed' ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" :
                      req.status === 'rejected' || req.status === 'denied' ? "bg-red-500/10 text-red-400 border border-red-500/20" :
                      "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20"
                    )}>
                      {req.status || 'Pending'}
                    </span>
                    {req.status === 'denied' && req.denialReason && (
                      <span className="text-xs text-slate-400 whitespace-normal text-right max-w-[220px]">
                        Reason: {req.denialReason}
                      </span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}