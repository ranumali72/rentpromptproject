"use client";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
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
  const [customAmount, setCustomAmount] = useState("");
  const conversionRate = 1 / 85;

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
      // Redirect to login with return URL
      router.push(`/sign-in?redirect=/pricing`);
      return;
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


  const generateId = () => {
    return (
      Math.random().toString(36).substring(2, 15) +
      Math.random().toString(36).substring(2, 15)
    );
  };
  const handlePay = () => {
    if (!user) {
      // Redirect to login with return URL
      router.push(`/sign-in?redirect=/pricing`);
      return;
    }
    
    const amountInINR = parseInt(customAmount, 10) || 0; // Default to 0 if blank
    
    // Validate minimum amount
    if (amountInINR < 10) {
      toast.error("Minimum recharge amount is 10 Joules");
      return;
    }
    
    const amountInDollars = amountInINR * conversionRate; // Convert INR to USD
    const id = generateId(); // Generate a unique ID

    const updatedPackage = {
      id, // Include the unique ID
      discount: 0,
      tax: 0,
      packageName: `Top-up (${customAmount} Rs)`,
      numberOfCoins: amountInINR, // Update number of Joules with entered amount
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
      {/* Hero Section - Compact */}
      <div className="flex flex-col items-center pt-24 sm:pt-20 mt-4 mb-8 mx-4 md:mx-8 text-center">
        <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
          Recharge Your Account
        </h1>
        <p className="text-sm md:text-base text-muted-foreground max-w-2xl">
          Top up Joules and unlock premium AI features
        </p>
      </div>

      <div className="w-full max-w-7xl mx-auto px-4 md:px-8 pb-6">
        {/* Coin Packages Grid */}
        <div className="mb-6">
          <h2 className="text-lg md:text-xl font-bold text-foreground mb-3 text-center">
            Choose Your Package
          </h2>
          
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-card border border-border rounded-lg p-3 animate-pulse">
                  <div className="h-10 bg-muted rounded mb-2"></div>
                  <div className="h-7 bg-muted rounded"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {topUp.map((pkg) => {
                const isFeatured = pkg.numberOfCoins === 499;
                const totalCoins = Math.round(
                  pkg.numberOfCoins + (pkg.numberOfCoins * pkg.discount) / 100
                );
                
                return (
                  <div
                    key={pkg.id}
                    className={`group relative bg-card border rounded-lg p-4 transition-all duration-200 hover:shadow-lg ${
                      isFeatured
                        ? "border-primary shadow-md shadow-primary/10"
                        : "border-border hover:border-primary/40"
                    }`}
                  >
                    {/* Coin Amount - Only show coins */}
                    <div className="relative flex flex-col items-center justify-center mb-3 mt-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-3xl md:text-4xl font-bold text-foreground">
                          {totalCoins}
                        </span>
                        <Image
                          src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                          width={28}
                          height={28}
                          alt="Joule"
                          className="-rotate-12"
                        />
                      </div>
                      
                      {/* Discount Badge */}
                      {pkg.discount > 0 && (
                        <div className="mt-2">
                          <span className="inline-block bg-green-500/15 text-green-600 dark:text-green-400 text-[10px] font-semibold px-2 py-0.5 rounded-md">
                            +{pkg.discount}%
                          </span>
                        </div>
                      )}
                    </div>
                    
                    {/* Buy Button */}
                    <button
                      onClick={() => handlePayClick(pkg)}
                      disabled={userLoading}
                      className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-2 px-3 rounded-md text-xs transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {userLoading ? "Loading..." : "Buy Now"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Divider */}
        <div className="relative flex items-center my-5">
          <div className="flex-grow border-t border-border"></div>
          <span className="flex-shrink mx-3 text-muted-foreground text-xs font-semibold">OR</span>
          <div className="flex-grow border-t border-border"></div>
        </div>

        {/* Custom Amount Section - Coins Input */}
        <div>
          <h2 className="text-lg md:text-xl font-bold text-foreground mb-3 text-center">
            Custom Amount
          </h2>
          
          <div className="bg-card border border-border rounded-lg p-6 md:p-8 shadow-md hover:shadow-lg transition-shadow duration-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left Column - Input */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-3">
                  Enter Joules (Minimum 10)
                </label>
                
                <div className="relative mb-4">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-1">
                    <Image
                      src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                      alt="Coin"
                      width={24}
                      height={24}
                      className="-rotate-12"
                    />
                  </div>
                  <input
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
                    className="w-full bg-background border-2 border-border rounded-lg py-4 pl-14 pr-4 text-lg font-semibold text-foreground placeholder-muted-foreground focus:ring-2 focus:ring-primary focus:border-primary transition-all duration-300"
                  />
                </div>
                
                {customAmount && parseInt(customAmount, 10) < 10 && (
                  <p className="text-destructive text-xs mt-2">
                    Minimum recharge amount is 10 Joules ($0.12)
                  </p>
                )}
              </div>
              
              {/* Right Column - Preview */}
              <div className="flex flex-col justify-center">
                {customAmount && !isNaN(parseInt(customAmount, 10)) && parseInt(customAmount, 10) >= 10 ? (
                  <div className="bg-muted/40 border border-border p-5 rounded-lg">
                    <p className="text-xs font-medium text-muted-foreground mb-4">Summary</p>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Joules</span>
                        <div className="flex items-center gap-1.5">
                          <span className="text-2xl font-bold text-foreground">
                            {formatIndianNumber(customAmount)}
                          </span>
                          <Image
                            src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                            alt="Joule"
                            width={24}
                            height={24}
                            className="-rotate-12"
                          />
                        </div>
                      </div>
                      <div className="border-t border-border pt-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-foreground">Total Price</span>
                          <span className="text-xl font-bold text-foreground">
                            ${(parseInt(customAmount, 10) * conversionRate).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-muted/30 border border-dashed border-border p-5 rounded-lg text-center">
                    <p className="text-sm text-muted-foreground">
                      Enter amount to see preview
                    </p>
                  </div>
                )}
              </div>
            </div>
            
            {/* Buy Button - Full Width */}
            <button
              onClick={handlePay}
              disabled={!customAmount || isNaN(parseInt(customAmount, 10)) || parseInt(customAmount, 10) < 10 || userLoading}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-3 px-4 rounded-md text-sm transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed mt-6"
            >
              {userLoading ? "Loading..." : "Buy Now"}
            </button>
          </div>
        </div>
      </div>
    </Container>
  </>
);


};

export default Pricing;
