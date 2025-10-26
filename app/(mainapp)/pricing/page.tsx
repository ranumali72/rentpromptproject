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
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [showFeatures, setShowFeatures] = useState(false);
  const [showPlanOptions, setShowPlanOptions] = useState(false);
  const [showCustomAmount, setShowCustomAmount] = useState(false);
  
  // Set default selected plan to $20 (1700 Joules) after plans are loaded
  useEffect(() => {
    if (plans.length > 0 && !selectedPlan && !customAmount) {
      // Find the plan with 1700 coins (after discount) or closest to it
      const defaultPlan = plans.find(plan => {
        const totalCoins = Math.round(plan.numberOfCoins + (plan.numberOfCoins * plan.discount) / 100);
        return totalCoins === 1700 || plan.numberOfCoins === 1700;
      }) || plans[0];
      
      if (defaultPlan) {
        setSelectedPlan(defaultPlan);
      }
    }
  }, [plans, selectedPlan, customAmount]);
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
      router.push(`/sign-in?from=/pricing`);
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
      router.push(`/sign-in?from=/pricing`);
      return;
    }
    
    const numberOfJoules = parseInt(customAmount) || 0; // Joules amount entered
    
    // Validate minimum amount
    if (numberOfJoules < 10) {
      toast.error("Minimum recharge amount is 10 Joules");
      return;
    }
    
    const amountInUSD = numberOfJoules * conversionRate; // Calculate USD from Joules
    const id = generateId(); // Generate a unique ID

    const updatedPackage = {
      id, // Include the unique ID
      discount: 0,
      tax: 0,
      packageName: `Top-up (${numberOfJoules} Joules)`,
      numberOfCoins: numberOfJoules, // Joules entered
      priceInDollars: amountInUSD, // Calculated USD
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
      {/* Hero Section */}
      <div className="flex flex-col items-center pt-24 sm:pt-20 mt-4 mb-12 mx-4 md:mx-8 text-center">
        <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-3">
          Recharge Your Account
        </h1>
        <p className="text-base md:text-lg text-muted-foreground max-w-2xl">
          Top up Joules and unlock premium AI features
        </p>
      </div>

      <div className="w-full max-w-7xl mx-auto px-4 md:px-8 pb-12">
        {/* Credit Pack Section */}
        <div className="mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-8 text-center">
            Credit Pack
          </h2>
          
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="bg-card/50 backdrop-blur-sm border border-border rounded-xl p-6 animate-pulse">
                  <div className="h-12 bg-muted rounded mb-3"></div>
                  <div className="h-8 bg-muted rounded mb-4"></div>
                  <div className="h-10 bg-muted rounded"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {topUp.map((pkg) => {
                const totalCoins = Math.round(
                  pkg.numberOfCoins + (pkg.numberOfCoins * pkg.discount) / 100
                );
                const priceInDollars = pkg.priceInDollars || (pkg.numberOfCoins * conversionRate);
                
                return (
                  <div
                    key={pkg.id}
                    className="group relative bg-card/50 backdrop-blur-sm border border-border rounded-xl p-6 transition-all duration-300 hover:shadow-xl hover:scale-105 hover:border-primary/50"
                  >
                    {/* Coin Icon */}
                    <div className="flex items-center justify-center mb-3">
                      <div className="flex items-center gap-2">
                        <Image
                          src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                          width={32}
                          height={32}
                          alt="Joule"
                          className="-rotate-12"
                        />
                        <span className="text-3xl md:text-4xl font-bold text-foreground">
                          {totalCoins}
                        </span>
                      </div>
                    </div>
                    
                    {/* Dollar Price */}
                    <div className="text-center mb-4">
                      <span className="text-2xl md:text-3xl font-bold text-secondary-foreground">
                        ${priceInDollars.toFixed(2)}
                      </span>
                    </div>
                    
                    {/* Discount Percentage */}
                    {pkg.discount > 0 && (
                      <div className="text-center mb-4">
                        <span className="inline-block bg-gradient-to-r from-green-500 to-emerald-500 text-white text-sm font-bold px-3 py-1 rounded-full">
                          +{pkg.discount}%
                        </span>
                      </div>
                    )}
                    
                    {/* Purchase Button */}
                    <button
                      onClick={() => handlePayClick(pkg)}
                      disabled={userLoading}
                      className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-3 px-6 rounded-lg text-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
                    >
                      {userLoading ? "Loading..." : "Purchase"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Two Cards Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8 lg:items-start">
          {/* Left Card - Pay-As-You-Go */}
          <div className="bg-card/50 backdrop-blur-sm border border-border rounded-xl p-6 md:p-8 shadow-lg flex flex-col lg:min-h-[450px]">
            <h3 className="text-2xl font-bold text-foreground mb-2 text-center">
              Pay-As-You-Go
            </h3>
            
            {/* Selected Package Display */}
            {(selectedPlan || (customAmount && parseInt(customAmount) >= 10)) && (
              <div className="text-center mb-3">
                <div className="text-5xl font-bold text-secondary-foreground mb-2">
                  ${selectedPlan 
                    ? Number(selectedPlan.priceInDollars).toFixed(2)
                    : (parseInt(customAmount) * conversionRate).toFixed(2)
                  }
                </div>
                <div className="flex items-center justify-center gap-2 text-base text-muted-foreground mb-2">
                  <span>You'll receive</span>
                  <span className="font-bold text-foreground">
                    {selectedPlan 
                      ? Math.round(selectedPlan.numberOfCoins + (selectedPlan.numberOfCoins * selectedPlan.discount) / 100)
                      : parseInt(customAmount)
                    }
                  </span>
                  <Image
                    src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                    alt="Joules"
                    width={20}
                    height={20}
                    className="-rotate-12"
                  />
                  <span>Joules</span>
                </div>
                {selectedPlan && (
                  <button
                    onClick={() => setShowFeatures(!showFeatures)}
                    className="text-xs text-white hover:underline flex items-center justify-center gap-1 mx-auto"
                  >
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                    Full feature list
                  </button>
                )}
              </div>
            )}
            
            {/* Features List */}
            {showFeatures && selectedPlan && (
              <div className="mb-3 p-3 bg-muted/30 rounded-lg border border-border">
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-sm">
                    <div className="bg-primary p-1.5 rounded-full">
                      <svg className="w-3.5 h-3.5 text-white flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <span className="text-foreground">{selectedPlan.packageName} Package</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <div className="bg-primary p-1.5 rounded-full">
                      <svg className="w-3.5 h-3.5 text-white flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <span className="text-foreground">Access to all AI models</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <div className="bg-primary p-1.5 rounded-full">
                      <svg className="w-3.5 h-3.5 text-white flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <span className="text-foreground">Unlimited generations</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <div className="bg-primary p-1.5 rounded-full">
                      <svg className="w-3.5 h-3.5 text-white flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <span className="text-foreground">Premium support</span>
                  </div>
                  {selectedPlan.discount > 0 && (
                    <div className="flex items-center gap-3 text-sm">
                      <div className="bg-primary p-1.5 rounded-full">
                        <svg className="w-3.5 h-3.5 text-white flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <span className="text-foreground">+{selectedPlan.discount}% bonus Joules</span>
                    </div>
                  )}
                </div>
              </div>
            )}
            
            {/* Pay-As-You-Go Options */}
            <div className="mb-4">
              <label className="block text-sm font-semibold text-foreground mb-3">
                Pay-As-You-Go Options
              </label>
              
              {loading ? (
                <div className="text-sm text-muted-foreground">Loading options...</div>
              ) : (
                <div className="space-y-2">
                  {/* Selected Option Display */}
                  <button
                    onClick={() => setShowPlanOptions(!showPlanOptions)}
                    className="w-full flex items-center justify-between p-3 rounded-lg border-2 border-primary bg-primary/5 cursor-pointer transition-all duration-200"
                  >
                    <div className="flex items-center gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-foreground">
                            ${selectedPlan ? Number(selectedPlan.priceInDollars).toFixed(2) : plans[0] ? Number(plans[0].priceInDollars).toFixed(2) : '0.00'}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            - {selectedPlan ? Math.round(selectedPlan.numberOfCoins + (selectedPlan.numberOfCoins * selectedPlan.discount) / 100) : plans[0] ? Math.round(plans[0].numberOfCoins + (plans[0].numberOfCoins * plans[0].discount) / 100) : 0}
                          </span>
                          <Image
                            src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                            alt="Joules"
                            width={14}
                            height={14}
                            className="-rotate-12"
                          />
                          {((selectedPlan && (Math.round(selectedPlan.numberOfCoins + (selectedPlan.numberOfCoins * selectedPlan.discount) / 100) === 1700 || selectedPlan.numberOfCoins === 1700)) || (!selectedPlan && plans[0] && (Math.round(plans[0].numberOfCoins + (plans[0].numberOfCoins * plans[0].discount) / 100) === 1700 || plans[0].numberOfCoins === 1700))) && (
                            <span className="text-[10px] bg-primary text-primary-foreground px-2 py-0.5 rounded-full font-semibold">
                              Most Popular
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <svg 
                      className={`w-5 h-5 text-foreground transition-transform duration-200 ${showPlanOptions ? 'rotate-180' : ''}`}
                      fill="none" 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  
                  {/* Dropdown Options */}
                  {showPlanOptions && (
                    <div className="space-y-2 border border-border rounded-lg p-2 bg-background">
                      {plans.map((plan) => {
                        const totalCoins = Math.round(
                          plan.numberOfCoins + (plan.numberOfCoins * plan.discount) / 100
                        );
                        const priceInDollars = Number(plan.priceInDollars) || (plan.numberOfCoins * conversionRate);
                        const isSelected = selectedPlan?.id === plan.id;
                        // Most Popular is $20 (1700 Joules)
                    const isMostPopular = totalCoins === 1700 || plan.numberOfCoins === 1700;
                        
                        return (
                          <label
                            key={plan.id}
                            className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all duration-200 ${
                              isSelected
                                ? 'border-primary bg-primary/5'
                                : 'border-border hover:border-primary/50'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <input
                                type="radio"
                                name="payAsYouGo"
                                value={totalCoins}
                                checked={isSelected}
                                onChange={() => {
                                  setSelectedPlan(plan);
                                  setShowPlanOptions(false);
                                }}
                                className="w-4 h-4 text-primary focus:ring-primary"
                              />
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-semibold text-foreground">
                                    ${priceInDollars.toFixed(2)}
                                  </span>
                                  <span className="text-xs text-muted-foreground">
                                    - {totalCoins}
                                  </span>
                                  <Image
                                    src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                                    alt="Joules"
                                    width={14}
                                    height={14}
                                    className="-rotate-12"
                                  />
                                  {isMostPopular && (
                                    <span className="text-[10px] bg-primary text-primary-foreground px-2 py-0.5 rounded-full font-semibold">
                                      Most Popular
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
            
            {/* Or Enter Your Amount */}
            <div className="mb-4">
              <label className="block text-sm font-semibold text-white mb-3">
                Or Enter Your Amount (Joules)
              </label>
              
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-1">
                  <Image
                    src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                    alt="Joules"
                    width={20}
                    height={20}
                    className="-rotate-12"
                  />
                </div>
                <input
                  type="number"
                  value={customAmount}
                  onFocus={() => {
                    setSelectedPlan(null);
                    setShowPlanOptions(false);
                  }}
                  onChange={(e) => {
                    const value = e.target.value;
                    // Prevent leading zeros (e.g., 0333)
                    if (value === '' || (!/^0/.test(value) && /^\d+$/.test(value))) {
                      const numValue = parseInt(value);
                      if (value === '' || (numValue > 0 && numValue <= 1000000)) {
                        setCustomAmount(value);
                        if (value !== '') {
                          setSelectedPlan(null);
                        }
                      }
                    }
                  }}
                  onKeyDown={(e) => {
                    // Prevent 0 as first character
                    if (e.key === "0" && customAmount === "") {
                      e.preventDefault();
                    }
                    // Prevent other invalid characters
                    if (["-", "e", "E", "+", "."].includes(e.key)) {
                      e.preventDefault();
                    }
                  }}
                  placeholder="Enter Joules amount"
                  min="10"
                  className="w-full bg-background border-2 border-border rounded-lg py-3 pl-12 pr-4 text-base font-semibold text-foreground placeholder-muted-foreground focus:ring-2 focus:ring-primary focus:border-primary transition-all duration-300"
                />
              </div>
              
              {customAmount && parseInt(customAmount) >= 10 && (
                <div className="mt-2 text-xs text-muted-foreground">
                  Price: ${(parseInt(customAmount) * conversionRate).toFixed(2)}
                </div>
              )}
              
              {customAmount && parseInt(customAmount) < 10 && parseInt(customAmount) > 0 && (
                <p className="text-destructive text-xs mt-2">
                  * Minimum amount is 10 Joules
                </p>
              )}
            </div>
            
            {/* Login/Pay Button */}
            <div className="mt-auto">
              <button
                onClick={() => {
                  if (!user) {
                    router.push('/sign-in?from=/pricing');
                  } else {
                    if (selectedPlan) {
                      handlePayClick(selectedPlan);
                    } else if (customAmount && parseInt(customAmount) >= 10) {
                      handlePay();
                    }
                  }
                }}
                disabled={(!selectedPlan && (!customAmount || parseInt(customAmount) < 10)) || userLoading}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-3 px-6 rounded-lg text-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
              >
                {userLoading ? "Loading..." : "Purchase"}
              </button>
            </div>
          </div>
          
          {/* Right Card - Free Credits */}
          <div className="bg-card/50 backdrop-blur-sm border border-border rounded-xl p-6 md:p-8 shadow-lg lg:sticky lg:top-20 flex flex-col lg:min-h-[450px]">
            {/* Price Display */}
            <div className="text-center mb-3">
              <h3 className="text-2xl font-bold text-foreground mb-2 text-center">
                Free Plan
              </h3>
              <div className="flex items-center justify-center gap-1.5 sm:gap-2 w-full flex-wrap">
                <Image
                  src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                  alt="Joules"
                  width={24}
                  height={24}
                  className="-rotate-12"
                />
                <span className="text-base sm:text-xl md:text-2xl lg:text-3xl font-bold text-secondary-foreground">
                  Get <span className="inline-flex items-center bg-primary text-primary-foreground px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md font-bold text-sm sm:text-base md:text-lg lg:text-xl">25 FREE JOULES</span> on signup
                </span>
              </div>
            </div>
            
            {/* Divider */}
            <div className="border-t border-border my-4"></div>
            
            {/* Features List */}
            <div className="space-y-2.5 mb-4 flex-grow">
                <div className="flex items-start gap-3">
                  <div className="bg-primary p-1.5 rounded-full mt-0.5">
                    <svg className="w-3.5 h-3.5 text-white flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="text-sm text-foreground">Unlimited access to all features</span>
                </div>
                
                <div className="flex items-start gap-3">
                  <div className="bg-primary p-1.5 rounded-full mt-0.5">
                    <svg className="w-3.5 h-3.5 text-white flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="text-sm text-foreground">List prompts and assets</span>
                </div>
                
                <div className="flex items-start gap-3">
                  <div className="bg-primary p-1.5 rounded-full mt-0.5">
                    <svg className="w-3.5 h-3.5 text-white flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="text-sm text-foreground">List public AI apps</span>
                </div>
                
                <div className="flex items-start gap-3">
                  <div className="bg-primary p-1.5 rounded-full mt-0.5">
                    <svg className="w-3.5 h-3.5 text-white flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="text-sm text-foreground">Apply unlimited bounties</span>
                </div>
                
                <div className="flex items-start gap-3">
                  <div className="bg-primary p-1.5 rounded-full mt-0.5">
                    <svg className="w-3.5 h-3.5 text-white flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="text-sm text-foreground">Ad-free experience</span>
                </div>
                
                <div className="flex items-start gap-3">
                  <div className="bg-primary p-1.5 rounded-full mt-0.5">
                    <svg className="w-3.5 h-3.5 text-white flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="text-sm text-foreground">Community support on discord</span>
                </div>
            </div>
            
            <div className="mt-auto">
              <button
                onClick={() => {
                  if (!user) {
                    router.push('/sign-in?from=/pricing');
                  } else {
                    router.push('/marketplace');
                  }
                }}
                disabled={userLoading}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-3 px-6 rounded-lg text-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
              >
                {userLoading ? "Loading..." : "Try it for Free"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Container>
  </>
);


};

export default Pricing;
