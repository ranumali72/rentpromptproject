"use client";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { useRouter, useSearchParams } from "next/navigation";
import { Icons } from "@/components/Icons";
import Container from "@/components/ui/container";
import Image from "next/image";

interface Plan {
  id: string;
  packageName: string;
  numberOfCoins: number;
  discount: number;
  benefits: string;
  priceInDollars: number;
  tax: number;
}
interface TopUp {
  id: string;
  packageName: string;
  numberOfCoins: number;
  discount: number;
  benefits: string;
  priceInDollars: number;
  tax: number;
}
declare global {
  interface Window {
    Razorpay: any;
  }
}

const Pricing: React.FC = () => {
  const [user, setUser] = useState<any>();
  const [loading, setLoading] = useState<boolean>(true);
  const [userLoading, setUserLoading] = useState<boolean>(true);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [topUp, setTopUp] = useState<TopUp[]>([]);
  const router = useRouter();
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [customAmount, setCustomAmount] = useState("");
  const conversionRate = 0.012;

  const searchParams = useSearchParams();

  useEffect(() => {
    const openModal = searchParams.get("openModal");
    if (openModal === "true"&&user) {
      setIsPopupOpen(true);
      setCustomAmount("99"); 
    }
  }, [searchParams, user]);

  // ------------------- Fetching the plans and top-up details --------------
  useEffect(() => {
    const fetchPrices = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/prices?limit=20`
        );
        const data = await response.json();

        if (!data) {
          setLoading(false);
        }

        const isPlans = data.docs.filter((card: any) => card.isTopUp === false);
        setPlans(isPlans);

        const isTopUp = data.docs.filter((card: any) => card.isTopUp === true);
        setTopUp(isTopUp);

        setLoading(false);
      } catch (error) {
        console.error("Error fetching prices:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPrices();
  }, []);

  const plansDummyData = [
    {
      id: "6769498eee4aaad54fc1fcd4",
      packageName: "Free",
      numberOfCoins: 25,
      priceInDollars: "",
      isTopUp: false,
      rate: 0,
      tax: 0,
      discount: 0,
      active: false,
      button: "Sign-up Now",
      benefits: [
        "Unlimited access to all features",
        "List prompts and assets",
        "List public AI apps",
        "Apply unlimited bounties",
        "Ad-free experience",
        "Community support on discord",
        // "Secure and private access",
        // "No credit card required",
        // "Available on all devices",
        // "Access to community forums",
      ],
    },
    {
      id: "7678698abc8edf123fc1fcd5",
      packageName: "Professionals",
      numberOfCoins: 0,
      priceInDollars: "0",
      Description:
        "Designed for AI enthusiasts, developers and creators scaling AI projects",
      isTopUp: false,
      rate: 0,
      tax: 0,
      discount: 0,
      active: true,
      button: "Choose Plan",
      benefits: [
        "Access to premium models",
        "List unlimited prompts and assets",
        "Create unlimited private AI apps",
        "Create and apply unlimited bounties",
        "Collaborate on your use cases",
        "Team support on discord",
        // "No expiry date for the plan",
        // "Supports multiple platforms and devices",
        // "Simple and hassle-free setup process",
        // "24/7 access to recharge services",
      ],
    },
    {
      id: "6672b7713e006fe4c6411256",
      packageName: "Enterprises",
      numberOfCoins: 0,
      Description:
        "Perfect for businesses and organizations seeking secure, scalable AI solutions.",
      isTopUp: false,
      active: true,
      button: "Contact Sales",
      benefits: [
        "Access to secure models",
        "Custom apps, agents and workflow automation",
        "Collaborate, onboard team and share",
        "Branding and lead generation",
        "AI Consulting",
        "Dedicated support",
        "Easy API's to integrate",
        // "Dedicated account manager for premium users",
        // "Integration with third-party tools",
        // "Regular updates and new features",
        // "Comprehensive training and onboarding support",
      ],
      priceInDollars: "0",
    },
  ];

  //----------------- Fetching Logged inUser with custom endpoint -----------------
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setUserLoading(true);
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`,
          {
            method: "GET",
            credentials: 'include'
          }
        );
        if (!response.ok) {
          throw new Error("Network response was not ok");
        }
        const data = await response.json();
        setUser(data.data);
      } catch (error) {
        console.error("Error fetching user data:", error);
      } finally {
        setUserLoading(false);
      }
    };
    fetchUserData();
  }, []);
  const handlePayClick = (topUp) => {
    console.log("handlePayClick topUp", topUp);
    if (!user) {
      toast.error("Please login to make a payment");
    } else {
      const totalCoins = Math.round(
        topUp.numberOfCoins + (topUp.numberOfCoins * topUp.discount) / 100
      );
      const totalBasePrice = topUp.numberOfCoins;
      const totalTax = ((topUp?.tax ? topUp?.tax : 0) / 100) * totalBasePrice; 
      const total = totalBasePrice + totalTax;
      const receivedCoins = Math.round(
        topUp.numberOfCoins + (topUp.numberOfCoins * topUp.discount) / 100
      );

      const params = new URLSearchParams({
        packageId: topUp.id,
        packageName: topUp?.packageName,
        packageAmount: totalBasePrice.toString(),
        packageTax: totalTax.toFixed(2).toString(),
        totalPaidAmount: total.toFixed(2).toString(),
        receivedCoins: receivedCoins.toString(),
        userName: user.name,
        userEmail: user.email,
      });
      router.push(`/checkout?${params.toString()}`);
    }
  };

  const handleButtonClick = (plan: any) => {
    // Handle button actions based on the plan's button type
    if (plan.button === "Catch Now") {
      router.push("/");
    } else if (plan.button === "Choose Plan") {
      if (userLoading) {
        return;
      }
      if (!user) {
        toast.error("Please login to continue.");
        router.push("/sign-in");
        return;
      }
      setCustomAmount("99");
      setIsPopupOpen(true);
    } else if (plan.button === "Contact Sales") {
      router.push("/aboutus#write-to-us");
    }
  };

  const handleClosePopup = () => {
    setIsPopupOpen(false);
  };

  const generateId = () => {
    return (
      Math.random().toString(36).substring(2, 15) +
      Math.random().toString(36).substring(2, 15)
    );
  };
  const handlePay = () => {
    const amountInINR = parseInt(customAmount, 10) || 0; // Default to 0 if blank
    
    // Validate minimum amount
    if (amountInINR < 10) {
      toast.error("Minimum recharge amount is 10 coins");
      return;
    }
    
    const amountInDollars = amountInINR * conversionRate; // Convert INR to USD
    const id = generateId(); // Generate a unique ID

    const updatedPackage = {
      id, // Include the unique ID
      discount: 0,
      tax: 0,
      packageName: `Top-up (${customAmount} Rs)`,
      numberOfCoins: amountInINR, // Update number of coins with entered amount
      amountInDollars: amountInDollars.toFixed(2), // Add converted amount
    };

    handlePayClick(updatedPackage); // Pass the updated package to the handler
  };

  const handleCustomPrice = (e: React.ChangeEvent<HTMLInputElement>) => {
    let { id, value } = e.target;

    // Allow only positive numbers and up to one decimal place
    if (id === "rechargeAmount") {
      // Ensure the input doesn't allow negative values or more than one decimal point
      if (!/^\d*\.?\d{0,1}$/.test(value)) {
        return; // Prevent invalid input
      }

      // Prevent negative values programmatically
      if (parseFloat(value) < 0) {
        return;
      }
    }

    setCustomAmount(value); // Update state with valid input
  };

  const formatIndianNumber = (number) => {
    const numStr = number.toString();
  
    const parts = numStr.split('.');
    let wholePart = parts[0];
    const decimalPart = parts[1] || '';
  
    // Add commas in Indian style
    let lastThree = wholePart.slice(-3);
    let otherDigits = wholePart.slice(0, -3);
    if (otherDigits !== '') {
      lastThree = ',' + lastThree;
    }
    let result = otherDigits.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + lastThree;
  
    // Add decimal part if it exists
    if (decimalPart) {
      result += '.' + decimalPart;
    }
  
    return result;
  };

return (
  <>
    <Container>
<div className="flex flex-col items-center pt-24 sm:pt-20 mt-4 sm:mt-20 mb-10 mx-4 md:mx-8 text-center">
  <h1 className="text-3xl md:text-4xl font-bold text-foreground whitespace-nowrap">
    Use-and-Pay Pricing
  </h1>
</div>



      <div className="w-11/12 mx-auto md:w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 w-full md:w-11/12 mx-auto place-items-center bg-background px-0 md:px-4 py-6 text-foreground">
          {plansDummyData.map((plan, index) => {
            const isHighlight = index === Math.floor(plansDummyData.length / 2);
            return (
              <div
                key={plan.id}
                className={`p-6 rounded-xl h-full flex flex-col justify-between w-full max-w-sm transform hover:scale-105 transition-transform duration-300 border-2 ${
                  isHighlight
                    ? "bg-gradient-to-r from-primary/30 via-primary/10 to-primary/40 text-foreground border-primary"
                    : "bg-card text-card-foreground border-border"
                } card-border-enhanced`}
              >
                <div>
                  <h2 className="text-3xl font-bold mb-4">{plan.packageName}</h2>
                  {plan.numberOfCoins !== 0 ? (
                    <div className="text-base font-medium text-muted-foreground mb-4">
                      <span className="flex gap-[2px] items-center">
                        Sign up today and claim your {plan.numberOfCoins}
                        <span className="-rotate-45 inline-block">
                          <Image
                            src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                            width={30}
                            height={30}
                            alt="Coin"
                          />
                        </span>
                      </span>
                      <span>credits absolutely free!</span>
                    </div>
                  ) : (
                    <div className="flex font-bold leading-7 items-center mb-4 text-muted-foreground">
                      {plan.Description}
                    </div>
                  )}

                  {Array.isArray(plan.benefits) ? (
                    <ul className="text-sm mb-6 text-muted-foreground">
                      {plan.benefits.map((benefit, index) => (
                        <li key={index} className="flex items-center mb-1">
                          <span className="text-green-500 mr-2 text-xl">✔</span>
                          {benefit}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm mb-6 text-muted-foreground">
                      {plan.benefits}
                    </p>
                  )}
                </div>

                <button
                  onClick={() => handleButtonClick(plan)}
                  disabled={plan.button === "Choose Plan" && userLoading}
                  className="bg-gradient-to-r from-primary to-accent hover:from-primary/80 hover:to-accent/80 text-primary-foreground text-sm font-medium py-2 px-4 rounded-md w-full disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {plan.button === "Choose Plan" && userLoading ? "Loading..." : plan.button}
                </button>
              </div>
            );
          })}
        </div>

        {/* Recharge Modal */}
{isPopupOpen && (
  <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4">
    <div className="bg-card border-2 border-border p-6 sm:p-8 rounded-2xl shadow-2xl w-full max-w-md relative">
      <h2 className="text-2xl sm:text-3xl font-bold text-foreground text-center">Recharge</h2>
      <p className="text-muted-foreground mt-2 text-center text-sm">
        Top up your account and enjoy our services.
      </p>

      <button
        onClick={handleClosePopup}
        className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-full hover:bg-muted transition-colors text-foreground text-2xl font-bold"
        aria-label="Close"
      >
        ×
      </button>

      <div className="space-y-6 mt-6">
        {/* Preset Coins */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-3">
            Select Amount
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {(topUp.length > 0 ? topUp : []).slice(0, 6).map((topUpItem) => {
              const amt = topUpItem.numberOfCoins;
              return (
                <button
                  key={topUpItem.id}
                  onClick={() => setCustomAmount(String(amt))}
                  className={`${
                    customAmount === String(amt)
                      ? "bg-primary text-primary-foreground border border-primary shadow-md shadow-primary/20"
                      : "bg-card hover:bg-muted text-foreground border border-border hover:border-primary/50"
                  } font-medium text-sm py-2.5 px-3 rounded-md transition-all duration-300 flex items-center justify-center gap-1.5`}
                >
                  {amt}
                  <Image
                    src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                    alt="Coin"
                    width={18}
                    height={18}
                    className="inline-block"
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Divider */}
        <div className="relative flex items-center">
          <div className="flex-grow border-t border-border"></div>
          <span className="flex-shrink mx-4 text-muted-foreground text-sm font-medium">OR</span>
          <div className="flex-grow border-t border-border"></div>
        </div>

        {/* Custom Coin Input */}
        <div>
          <label
            htmlFor="custom-amount"
            className="block text-sm font-medium text-foreground mb-3"
          >
            Enter Custom Amount
          </label>
          <div className="relative">
            <input
              id="custom-amount"
              type="number"
              value={customAmount}
              onChange={(e) => {
                const value = e.target.value;
                if (/^\d*$/.test(value) && value.length <= 7) {
                  setCustomAmount(value);
                }
              }}
              onKeyPress={(e) => {
                if ([".", "-", "e"].includes(e.key)) e.preventDefault();
              }}
              placeholder="Enter amount"
              className="w-full bg-card border-2 border-border rounded-lg py-3.5 px-4 text-foreground placeholder-muted-foreground focus:ring-2 focus:ring-primary focus:border-primary transition-all duration-300"
            />
          </div>
          {customAmount.length > 7 && (
            <p className="text-destructive text-sm mt-1">
              Maximum 7 digits allowed.
            </p>
          )}
        </div>

        {/* Coin Preview */}
        {customAmount && !isNaN(parseInt(customAmount, 10)) && (
          <div className="bg-muted/30 border border-border p-4 rounded-lg text-center">
            <p className="text-muted-foreground text-sm mb-1">You will get</p>
            <p className="text-2xl font-bold text-foreground flex items-center justify-center gap-2">
              {formatIndianNumber(customAmount)}
              <Image
                src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                alt="Coin"
                width={30}
                height={31}
                className="mt-[2px]"
              />
            </p>
          </div>
        )}

        {/* Pay Now → Dollars + Rupees */}
        <button
          onClick={handlePay}
          disabled={!customAmount || isNaN(parseInt(customAmount, 10)) || parseInt(customAmount, 10) < 10}
          className="w-full bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-primary-foreground font-bold py-4 px-4 rounded-lg transition-all duration-300 text-lg flex items-center justify-center shadow-lg shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
        >
          Pay Now&nbsp;
          <span className="font-bold">
            $
            {customAmount
              ? (parseInt(customAmount, 10) * conversionRate).toFixed(2)
              : "0.00"}
          </span>
          <span className="mx-1 font-bold">/</span>
          <span className="font-bold">
            ₹{formatIndianNumber(customAmount || "0")}
          </span>
        </button>
        {customAmount && parseInt(customAmount, 10) < 10 && (
          <p className="text-destructive text-sm text-center -mt-2">
            Minimum recharge amount is 10 coins
          </p>
        )}
      </div>
    </div>
  </div>
)}


      </div>
    </Container>
  </>
);


};

export default Pricing;
