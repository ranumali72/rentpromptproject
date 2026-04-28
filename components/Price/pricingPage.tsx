"use client";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Container from "@/components/ui/container";
import Image from "next/image";
import { Check, Info, ArrowRight } from "lucide-react";
import { PricingContactModal } from "@/components/PricingContactModal";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/Icons";
import Link from "next/link";
import ReferralBanner from "../ui/dashboard/ReferralBanner";
import { useAuthModal } from "@/components/Auth/AuthModal";

interface Plan {
  id: string;
  packageName: string;
  numberOfCoins: number;
  discount: number;
  benefits: string;
  priceInDollars?: string | null;
  tax: number;
  rate?: number;
}

interface TopUp {
  id: string;
  packageName: string;
  numberOfCoins: number;
  discount: number;
  benefits: string;
  priceInDollars?: string | null;
  tax: number;
  rate?: number;
}

declare global {
  interface Window {
    Razorpay: any;
  }
}

const PricingPage: React.FC = () => {
  const router = useRouter();
  const { openModal } = useAuthModal();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [topUp, setTopUp] = useState<TopUp[]>([]);
  const [loading, setLoading] = useState(true);
  const [userLoading, setUserLoading] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);

  // Tier Benefits Data
  const tierBenefits = {
    starter: [
      "List Unlimited Prompts/Assets",
      "List Unlimited AI Apps (Rapps)",
      "Create Unlimited Private AI Apps",
      "Create and Apply Unlimited Bounties",
      "Access Unlimited Models",
      "Community Support",
    ],
    creator: [
      "Everything in Starter Tier",
      "Priority Listing & Featured Spots",
      "Advanced Analytics Dashboard",
      "API Access for Integrations",
      "Early Access to New Features",
      "Priority Community Support",
      "Custom Branding Options",
      "Bulk Operations & Automation",
    ],
    enterprise: [
      "AI Consulting Services",
      "Branding Assets Creation",
      "Lead Generations",
      "Create Unlimited Bounties",
      "AI App APIs and UI Integrations",
      "Unlimited Private AI Apps",
      "Custom AI Models and Apps",
      "Fine Tune Your Models",
      "Business Process Automation",
      "Dedicated Support",
    ],
  };

  // Conversion rates:
  // 1 rupee = 1 Joule
  // 85 rupees = 85 Joules = 1 USD
  // So: 1 USD = 85 INR = 85 Joules
  // To convert rupees (joules) to dollars: dollars = rupees / 85
  const rupeesToDollarsRate = 85; // 1 dollar = 85 rupees (85 joules)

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
          return;
        }

        const isPlans = data.docs.filter((card: any) => card.isTopUp === false);
        // Sort plans to ensure proper order: Free, Starter, Creator, Enterprise
        const sortedPlans = isPlans.sort((a: any, b: any) => {
          const order: { [key: string]: number } = {
            free: 0,
            starter: 1,
            creator: 2,
            enterprise: 3,
          };
          const aOrder = order[a.packageName?.toLowerCase()] ?? 99;
          const bOrder = order[b.packageName?.toLowerCase()] ?? 99;
          return aOrder - bOrder;
        });
        setPlans(sortedPlans);

        const isTopUp = data.docs.filter((card: any) => card.isTopUp === true);
        // Sort top-up packages by numberOfCoins (ascending)
        const sortedTopUp = isTopUp.sort(
          (a: any, b: any) => a.numberOfCoins - b.numberOfCoins
        );
        setTopUp(sortedTopUp);

        setLoading(false);
      } catch (error) {
        console.error("Error fetching prices:", error);
        setLoading(false);
      }
    };

    fetchPrices();
  }, []);

  //----------------- Fetching Logged in User -----------------
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setUserLoading(true);
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`,
          {
            method: "GET",
            credentials: "include",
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

  const handlePayClick = (plan: Plan | TopUp) => {
    if (!user) {
      openModal("signin");
      return;
    }

    // Calculate discount: discount reduces the price paid, not increases joule amount
    // Example: 20% discount on 1000 joule means price is 800 rupees (not 1200 joule)
    const basePriceInRupees = plan.numberOfCoins;
    const discountAmount = (basePriceInRupees * plan.discount) / 100;
    const finalPriceInRupees = basePriceInRupees - discountAmount;
    const totalTax = ((plan?.tax ? plan?.tax : 0) / 100) * finalPriceInRupees;
    const total = finalPriceInRupees + totalTax;

    // Joules received is the numberOfCoins (no bonus, discount only affects price)
    const receivedCoins = plan.numberOfCoins;

    const params = new URLSearchParams({
      packageId: plan.id,
      packageName: plan.packageName,
      packageAmount: finalPriceInRupees.toFixed(2),
      packageTax: totalTax.toFixed(2),
      totalPaidAmount: total.toFixed(2),
      receivedCoins: receivedCoins.toString(),
      userName: user.name || user.user_name || "",
      userEmail: user.email || "",
      originalAmount: basePriceInRupees.toFixed(2),
      discountPercentage: plan.discount.toString(),
      discountAmount: discountAmount.toFixed(2),
    });
    router.push(`/checkout?${params.toString()}`);
  };

  // Get specific tier plans
  const freeTier = {
    packageName: "Free",
    numberOfCoins: 25,
    priceInDollars: 0,
    benefits: [
      "25 FREE Joules on signup",
      "Unlimited access to all features",
      "List prompts and assets",
      "List public AI apps",
      "Apply unlimited bounties",
      "Ad-free experience",
      "Community support on discord",
    ],
  };

  const starterTier = plans.find(
    (p) => p.packageName.toLowerCase() === "starter"
  );
  const creatorTier = plans.find(
    (p) => p.packageName.toLowerCase() === "creator"
  );
  const enterpriseTier = plans.find(
    (p) => p.packageName.toLowerCase() === "enterprise"
  );

  // Helper function to calculate final price with discount
  // Discount reduces the price paid, not increases the joule amount
  // numberOfCoins = price in rupees = joule amount (1 rupee = 1 joule)
  const calculateFinalPrice = (plan: Plan | TopUp) => {
    // If priceInDollars is already set, use it after applying discount
    if (plan.priceInDollars) {
      const basePriceInDollars = parseFloat(plan.priceInDollars);
      const discountInDollars = (basePriceInDollars * plan.discount) / 100;
      return basePriceInDollars - discountInDollars;
    }

    // numberOfCoins represents both the joule amount and base price in rupees
    const basePriceInRupees = plan.numberOfCoins;

    // Calculate discount: reduces price, not increases joule
    const discountAmount = (basePriceInRupees * plan.discount) / 100;
    const finalPriceInRupees = basePriceInRupees - discountAmount;

    // Convert rupees to dollars: 1 USD = 85 INR (85 Joules)
    // Use rate from backend if available, otherwise use default rate
    const rate = plan.rate || rupeesToDollarsRate;
    const priceInDollars = finalPriceInRupees / rate;

    return priceInDollars;
  };

  // Helper function to format benefits
  const formatBenefits = (benefits: string) => {
    if (!benefits) return [];
    return benefits.split('",').filter((b) => b.trim() !== "");
  };

  if (loading) {
    return (
      <div className="fixed flex inset-0 items-center justify-center bg-black/[0.2] p-2 backdrop-blur-md z-50">
        <Icons.logo className="w-[15%] md:w-[10%] lg:w-[5%] fill-white animate-pulse" />
      </div>
    );
  }

  return (
    <>
      <Container>
        {/* Hero Section */}
        <div className="flex flex-col items-center pt-24 sm:pt-20 mb-10 mx-4 md:mx-8 text-center">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-3">
            Start Free Today
          </h1>
          <p className="text-sm md:text-base text-muted-foreground max-w-2xl">
            Pay as you go later
          </p>
        </div>

        {/* Referral Promo Banner */}
        <div className="w-full max-w-5xl mx-auto px-4 md:px-6 mb-10">
          <ReferralBanner
            ctaText={user ? "Start Referring" : "Sign In to Refer"}
            onCtaClick={() => {
              if (user) {
                router.push("/dashboard/refer-and-earn");
              } else {
                openModal("signin");
              }
            }}
          />
        </div>

        {/* Free Tier Section - Landscape Layout */}
        <div className="w-full max-w-5xl mx-auto px-4 md:px-6 mb-10">
          <div className="bg-card/50 backdrop-blur-sm border border-border rounded-2xl p-5 md:p-6 shadow-xl relative overflow-hidden">
            {/* Decorative background elements */}
            <div className="absolute top-0 right-0 w-40 h-40 bg-primary/5 rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-violet-500/5 rounded-full blur-2xl"></div>

            <div className="relative z-10 flex flex-col md:grid md:grid-cols-2 gap-4 md:gap-6">
              {/* Left Side - Title & Joules Info */}
              <div className="flex flex-col justify-center text-center md:text-left">
                <h3 className="text-xl md:text-2xl font-bold text-foreground mb-3">
                  Free Plan
                </h3>

                {/* Joules Display */}
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                  <Image
                    src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                    alt="Joules"
                    width={24}
                    height={24}
                    className="-rotate-12"
                  />
                  <span className="text-base md:text-lg text-foreground font-medium">
                    Get
                  </span>
                  <span className="inline-flex items-center bg-primary text-primary-foreground px-2.5 py-1 rounded-lg font-bold text-sm md:text-base whitespace-nowrap">
                    25 FREE JOULES
                  </span>
                  <span className="text-base md:text-lg text-foreground font-medium">
                    on signup
                  </span>
                </div>
              </div>

              {/* Right Side - Benefits & Button */}
              <div className="flex flex-col justify-between">
                {/* Benefits List */}
                <div className="space-y-2 mb-4">
                  {freeTier.benefits.map((benefit, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <div className="bg-primary p-1 rounded-full flex-shrink-0">
                        <Check className="w-3 h-3 text-white" />
                      </div>
                      <span className="text-xs md:text-sm text-foreground leading-snug">
                        {benefit}
                      </span>
                    </div>
                  ))}
                </div>

                {/* CTA Button */}
                <Button
                  onClick={() => {
                    if (!user) {
                      openModal("signin");
                    } else {
                      router.push("/marketplace");
                    }
                  }}
                  disabled={userLoading}
                  className="w-full bg-gradient-to-r from-primary to-violet-500 hover:from-primary/90 hover:to-violet-500/90 text-white font-semibold py-2.5 px-6 rounded-lg text-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
                >
                  {userLoading ? "Loading..." : "Try it for Free"}
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Credit Pack Section */}
        <div className="w-full max-w-7xl mx-auto px-4 md:px-8 pb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-8 text-center">
            Credit Pack
          </h2>

          {loading ? (
            <div className="space-y-8 mb-12">
              {[...Array(3)].map((_, rowIndex) => (
                <div key={rowIndex}>
                  <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                    {[...Array(4)].map((_, i) => (
                      <div
                        key={i}
                        className="bg-card/50 backdrop-blur-sm border border-border rounded-xl p-6 animate-pulse"
                      >
                        <div className="h-12 bg-muted rounded mb-3"></div>
                        <div className="h-8 bg-muted rounded mb-4"></div>
                        <div className="h-10 bg-muted rounded"></div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-8 mb-12">
              {/* Starter Tier Row */}
              <div>
                <div className="flex items-center gap-2 mb-3 md:mb-4 px-2">
                  <h3 className="text-base md:text-lg font-semibold text-foreground">
                    Starter Tier
                  </h3>
                  <div className="group relative">
                    <button className="p-1 rounded-full hover:bg-primary/10 transition-colors">
                      <Info className="w-4 h-4 text-muted-foreground group-hover:text-primary" />
                    </button>
                    {/* Tooltip */}
                    <div className="absolute left-0 top-full mt-2 w-64 p-3 bg-card border border-border rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-20">
                      <div className="text-sm space-y-1">
                        {tierBenefits.starter.map((benefit, index) => (
                          <div key={index} className="flex items-start gap-2">
                            <Check className="w-3 h-3 text-green-500 mt-0.5 flex-shrink-0" />
                            <span className="text-xs text-foreground">
                              {benefit}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-3 md:gap-6">
                  {topUp.slice(0, 4).map((pkg) => {
                    const joules = pkg.numberOfCoins;
                    const originalPrice =
                      Number(pkg.priceInDollars) ||
                      pkg.numberOfCoins / rupeesToDollarsRate;
                    const discountedPrice =
                      originalPrice - (originalPrice * pkg.discount) / 100;

                    return (
                      <div
                        key={pkg.id}
                        className="group relative bg-card/50 backdrop-blur-sm border border-border rounded-xl p-4 md:p-6 transition-all duration-300 hover:shadow-xl hover:scale-105 hover:border-primary/50 flex flex-col"
                      >
                        {/* Coin Icon with integrated discount badge */}
                        <div className="relative flex flex-col items-center mb-2 md:mb-3">
                          <div className="flex items-center gap-1.5 md:gap-2">
                            <Image
                              src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                              width={28}
                              height={28}
                              alt="Joule"
                              className="-rotate-12"
                            />
                            <span className="text-2xl md:text-4xl font-bold text-foreground">
                              {joules}
                            </span>
                          </div>
                          {/* Discount Badge - Below coins on all devices */}
                          {pkg.discount > 0 && (
                            <div className="mt-1">
                              <span className="inline-block bg-gradient-to-r from-green-500 to-emerald-500 text-white text-[10px] md:text-xs font-bold px-1.5 md:px-2 py-0.5 rounded-full shadow-md">
                                {pkg.discount}% OFF
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Dollar Price */}
                        <div className="text-center mb-3 md:mb-4 flex-grow">
                          {pkg.discount > 0 ? (
                            <div className="flex flex-col items-center gap-0.5 md:gap-1">
                              <span className="text-sm md:text-lg line-through text-muted-foreground">
                                ${originalPrice.toFixed(2)}
                              </span>
                              <span className="text-xl md:text-3xl font-bold text-secondary-foreground">
                                ${discountedPrice.toFixed(2)}
                              </span>
                            </div>
                          ) : (
                            <span className="text-xl md:text-3xl font-bold text-secondary-foreground">
                              ${originalPrice.toFixed(2)}
                            </span>
                          )}
                        </div>

                        {/* Purchase Button */}
                        <button
                          onClick={() => handlePayClick(pkg)}
                          disabled={userLoading}
                          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-2 md:py-3 px-4 md:px-6 rounded-lg text-xs md:text-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg mt-auto"
                        >
                          {userLoading ? "Loading..." : "Purchase"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Creator Tier Row */}
              <div>
                <div className="flex items-center gap-2 mb-3 md:mb-4 px-2">
                  <h3 className="text-base md:text-lg font-semibold text-foreground">
                    Creator Tier
                  </h3>
                  <div className="group relative">
                    <button className="p-1 rounded-full hover:bg-primary/10 transition-colors">
                      <Info className="w-4 h-4 text-muted-foreground group-hover:text-primary" />
                    </button>
                    {/* Tooltip */}
                    <div className="absolute left-0 top-full mt-2 w-64 p-3 bg-card border border-border rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-20">
                      <div className="text-sm space-y-1">
                        {tierBenefits.creator.map((benefit, index) => (
                          <div key={index} className="flex items-start gap-2">
                            <Check className="w-3 h-3 text-green-500 mt-0.5 flex-shrink-0" />
                            <span className="text-xs text-foreground">
                              {benefit}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-3 md:gap-6">
                  {topUp.slice(4, 8).map((pkg) => {
                    const joules = pkg.numberOfCoins;
                    const originalPrice =
                      Number(pkg.priceInDollars) ||
                      pkg.numberOfCoins / rupeesToDollarsRate;
                    const discountedPrice =
                      originalPrice - (originalPrice * pkg.discount) / 100;

                    return (
                      <div
                        key={pkg.id}
                        className="group relative bg-card/50 backdrop-blur-sm border border-border rounded-xl p-4 md:p-6 transition-all duration-300 hover:shadow-xl hover:scale-105 hover:border-primary/50 flex flex-col"
                      >
                        {/* Coin Icon with integrated discount badge */}
                        <div className="relative flex flex-col items-center mb-2 md:mb-3">
                          <div className="flex items-center gap-1.5 md:gap-2">
                            <Image
                              src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                              width={28}
                              height={28}
                              alt="Joule"
                              className="-rotate-12"
                            />
                            <span className="text-2xl md:text-4xl font-bold text-foreground">
                              {joules}
                            </span>
                          </div>
                          {/* Discount Badge - Below coins on all devices */}
                          {pkg.discount > 0 && (
                            <div className="mt-1">
                              <span className="inline-block bg-gradient-to-r from-green-500 to-emerald-500 text-white text-[10px] md:text-xs font-bold px-1.5 md:px-2 py-0.5 rounded-full shadow-md">
                                {pkg.discount}% OFF
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Dollar Price */}
                        <div className="text-center mb-3 md:mb-4 flex-grow">
                          {pkg.discount > 0 ? (
                            <div className="flex flex-col items-center gap-0.5 md:gap-1">
                              <span className="text-sm md:text-lg line-through text-muted-foreground">
                                ${originalPrice.toFixed(2)}
                              </span>
                              <span className="text-xl md:text-3xl font-bold text-secondary-foreground">
                                ${discountedPrice.toFixed(2)}
                              </span>
                            </div>
                          ) : (
                            <span className="text-xl md:text-3xl font-bold text-secondary-foreground">
                              ${originalPrice.toFixed(2)}
                            </span>
                          )}
                        </div>

                        {/* Purchase Button */}
                        <button
                          onClick={() => handlePayClick(pkg)}
                          disabled={userLoading}
                          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-2 md:py-3 px-4 md:px-6 rounded-lg text-xs md:text-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg mt-auto"
                        >
                          {userLoading ? "Loading..." : "Purchase"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Enterprise Tier Row */}
              <div>
                <div className="flex items-center gap-2 mb-3 md:mb-4 px-2">
                  <h3 className="text-base md:text-lg font-semibold text-foreground">
                    Enterprise Tier
                  </h3>
                  <div className="group relative">
                    <button className="p-1 rounded-full hover:bg-primary/10 transition-colors">
                      <Info className="w-4 h-4 text-muted-foreground group-hover:text-primary" />
                    </button>
                    {/* Tooltip */}
                    <div className="absolute left-0 top-full mt-2 w-72 p-3 bg-card border border-border rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-20">
                      <div className="text-sm space-y-1">
                        {tierBenefits.enterprise.map((benefit, index) => (
                          <div key={index} className="flex items-start gap-2">
                            <Check className="w-3 h-3 text-green-500 mt-0.5 flex-shrink-0" />
                            <span className="text-xs text-foreground">
                              {benefit}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-3 md:gap-6">
                  {topUp.slice(8, 12).map((pkg) => {
                    const joules = pkg.numberOfCoins;
                    const originalPrice =
                      Number(pkg.priceInDollars) ||
                      pkg.numberOfCoins / rupeesToDollarsRate;
                    const discountedPrice =
                      originalPrice - (originalPrice * pkg.discount) / 100;

                    return (
                      <div
                        key={pkg.id}
                        className="group relative bg-card/50 backdrop-blur-sm border border-border rounded-xl p-4 md:p-6 transition-all duration-300 hover:shadow-xl hover:scale-105 hover:border-primary/50 flex flex-col"
                      >
                        {/* Coin Icon with integrated discount badge */}
                        <div className="relative flex flex-col items-center mb-2 md:mb-3">
                          <div className="flex items-center gap-1.5 md:gap-2">
                            <Image
                              src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                              width={28}
                              height={28}
                              alt="Joule"
                              className="-rotate-12"
                            />
                            <span className="text-2xl md:text-4xl font-bold text-foreground">
                              {joules}
                            </span>
                          </div>
                          {/* Discount Badge - Below coins on all devices */}
                          {pkg.discount > 0 && (
                            <div className="mt-1">
                              <span className="inline-block bg-gradient-to-r from-green-500 to-emerald-500 text-white text-[10px] md:text-xs font-bold px-1.5 md:px-2 py-0.5 rounded-full shadow-md">
                                {pkg.discount}% OFF
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Dollar Price */}
                        <div className="text-center mb-3 md:mb-4 flex-grow">
                          {pkg.discount > 0 ? (
                            <div className="flex flex-col items-center gap-0.5 md:gap-1">
                              <span className="text-sm md:text-lg line-through text-muted-foreground">
                                ${originalPrice.toFixed(2)}
                              </span>
                              <span className="text-xl md:text-3xl font-bold text-secondary-foreground">
                                ${discountedPrice.toFixed(2)}
                              </span>
                            </div>
                          ) : (
                            <span className="text-xl md:text-3xl font-bold text-secondary-foreground">
                              ${originalPrice.toFixed(2)}
                            </span>
                          )}
                        </div>

                        {/* Purchase Button */}
                        <button
                          onClick={() => handlePayClick(pkg)}
                          disabled={userLoading}
                          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-2 md:py-3 px-4 md:px-6 rounded-lg text-xs md:text-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg mt-auto"
                        >
                          {userLoading ? "Loading..." : "Purchase"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Subscription Tiers Section */}
        <div className="w-full max-w-7xl mx-auto px-4 md:px-8 pb-0">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Starter Tier - First Card */}
            {starterTier && (
              <div className="bg-card/50 backdrop-blur-sm border border-border rounded-xl p-6 md:p-8 shadow-lg flex flex-col hover:shadow-xl transition-shadow relative">
                <div className="text-center mb-4">
                  <h3 className="text-2xl md:text-3xl font-bold text-foreground mb-3">
                    {starterTier.packageName}
                  </h3>
                  {/* Joules Display */}
                  <div className="flex items-center justify-center gap-2 mb-4">
                    <Image
                      src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                      alt="Joules"
                      width={32}
                      height={32}
                      className="-rotate-12"
                    />
                    <span className="text-3xl md:text-4xl font-bold text-foreground">
                      {starterTier.numberOfCoins}
                    </span>
                  </div>

                  {/* Price with Discount */}
                  <div className="flex flex-col items-center gap-2 mb-4">
                    {starterTier.discount > 0 ? (
                      <>
                        <span className="text-lg line-through text-muted-foreground">
                          $
                          {(
                            Number(starterTier.priceInDollars) ||
                            starterTier.numberOfCoins /
                            (starterTier.rate || rupeesToDollarsRate)
                          ).toFixed(2)}
                        </span>
                        <span className="text-2xl md:text-3xl font-bold text-secondary-foreground">
                          ${calculateFinalPrice(starterTier).toFixed(2)}
                        </span>
                        <span className="inline-block bg-gradient-to-r from-green-500 to-emerald-500 text-white text-sm font-bold px-3 py-1 rounded-full">
                          {starterTier.discount}% OFF
                        </span>
                      </>
                    ) : (
                      <span className="text-2xl md:text-3xl font-bold text-secondary-foreground">
                        $
                        {(
                          Number(starterTier.priceInDollars) ||
                          starterTier.numberOfCoins /
                          (starterTier.rate || rupeesToDollarsRate)
                        ).toFixed(2)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-3 mb-6 flex-grow mt-4">
                  {formatBenefits(starterTier.benefits).map(
                    (benefit, index) => (
                      <div key={index} className="flex items-start gap-3">
                        <div className="bg-primary p-1.5 rounded-full mt-0.5 flex-shrink-0">
                          <Check className="w-4 h-4 text-white" />
                        </div>
                        <span className="text-sm text-foreground leading-relaxed">
                          {benefit.replace(/"/g, "")}
                        </span>
                      </div>
                    )
                  )}
                </div>

                <Button
                  onClick={() => handlePayClick(starterTier)}
                  disabled={userLoading}
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-4 px-6 rounded-lg text-base transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg mt-auto"
                >
                  {userLoading ? "Loading..." : "Purchase"}
                </Button>
              </div>
            )}

            {/* Creator Tier - Second Card */}
            {creatorTier && (
              <div className="bg-gradient-to-br from-primary/5 to-violet-500/5 dark:from-primary/10 dark:to-violet-500/10 backdrop-blur-sm border-2 border-primary rounded-xl p-6 md:p-8 shadow-lg flex flex-col hover:shadow-xl transition-shadow relative overflow-hidden">
                {/* Decorative background elements */}
                <div className="absolute top-0 right-0 w-24 h-24 bg-primary/10 rounded-full blur-2xl"></div>
                <div className="absolute bottom-0 left-0 w-20 h-20 bg-violet-500/10 rounded-full blur-xl"></div>

                <div className="absolute top-4 right-4 z-10">
                  <span className="bg-gradient-to-r from-green-500 to-emerald-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                    🔥 Best
                  </span>
                </div>
                <div className="text-center mb-4 relative z-10">
                  <h3 className="text-2xl md:text-3xl font-bold text-foreground mb-3">
                    {creatorTier.packageName}
                  </h3>

                  {/* Joules Display */}
                  <div className="flex items-center justify-center gap-2 mb-4">
                    <Image
                      src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                      alt="Joules"
                      width={32}
                      height={32}
                      className="-rotate-12"
                    />
                    <span className="text-3xl md:text-4xl font-bold text-foreground">
                      {creatorTier.numberOfCoins}
                    </span>
                  </div>

                  {/* Price with Discount */}
                  <div className="flex flex-col items-center gap-2 mb-4">
                    {creatorTier.discount > 0 ? (
                      <>
                        <span className="text-lg line-through text-muted-foreground">
                          $
                          {(
                            Number(creatorTier.priceInDollars) ||
                            creatorTier.numberOfCoins /
                            (creatorTier.rate || rupeesToDollarsRate)
                          ).toFixed(2)}
                        </span>
                        <span className="text-2xl md:text-3xl font-bold text-secondary-foreground">
                          ${calculateFinalPrice(creatorTier).toFixed(2)}
                        </span>
                        <span className="inline-block bg-gradient-to-r from-green-500 to-emerald-500 text-white text-sm font-bold px-3 py-1 rounded-full">
                          {creatorTier.discount}% OFF
                        </span>
                      </>
                    ) : (
                      <span className="text-2xl md:text-3xl font-bold text-secondary-foreground">
                        $
                        {(
                          Number(creatorTier.priceInDollars) ||
                          creatorTier.numberOfCoins /
                          (creatorTier.rate || rupeesToDollarsRate)
                        ).toFixed(2)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-3 mb-6 flex-grow relative z-10 mt-4">
                  {formatBenefits(creatorTier.benefits).map(
                    (benefit, index) => (
                      <div key={index} className="flex items-start gap-3">
                        <div className="bg-primary p-1.5 rounded-full mt-0.5 flex-shrink-0">
                          <Check className="w-4 h-4 text-white" />
                        </div>
                        <span className="text-sm text-foreground leading-relaxed">
                          {benefit.replace(/"/g, "")}
                        </span>
                      </div>
                    )
                  )}
                </div>

                <Button
                  onClick={() => handlePayClick(creatorTier)}
                  disabled={userLoading}
                  className="w-full bg-gradient-to-r from-primary to-violet-500 hover:from-primary/90 hover:to-violet-500/90 text-white font-bold py-4 px-6 rounded-lg text-base transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl mt-auto relative z-10"
                >
                  {userLoading ? "Loading..." : "Purchase"}
                </Button>
              </div>
            )}

            {/* Enterprise Tier - Third Card */}
            {enterpriseTier && (
              <div className="bg-card/50 backdrop-blur-sm border border-border rounded-xl p-6 md:p-8 shadow-lg flex flex-col hover:shadow-xl transition-shadow">
                <div className="text-center mb-4">
                  <h3 className="text-2xl md:text-3xl font-bold text-foreground mb-3">
                    {enterpriseTier.packageName}
                  </h3>

                  {/* Joules Display */}
                  <div className="flex items-center justify-center gap-2 mb-4">
                    <Image
                      src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                      alt="Joules"
                      width={32}
                      height={32}
                      className="-rotate-12"
                    />
                    <span className="text-3xl md:text-4xl font-bold text-foreground">
                      {enterpriseTier.numberOfCoins}
                    </span>
                  </div>

                  {/* Price with Discount */}
                  <div className="flex flex-col items-center gap-2 mb-4">
                    {enterpriseTier.discount > 0 ? (
                      <>
                        <span className="text-lg line-through text-muted-foreground">
                          $
                          {(
                            Number(enterpriseTier.priceInDollars) ||
                            enterpriseTier.numberOfCoins /
                            (enterpriseTier.rate || rupeesToDollarsRate)
                          ).toFixed(2)}
                        </span>
                        <span className="text-2xl md:text-3xl font-bold text-secondary-foreground">
                          ${calculateFinalPrice(enterpriseTier).toFixed(2)}
                        </span>
                        <span className="inline-block bg-gradient-to-r from-green-500 to-emerald-500 text-white text-sm font-bold px-3 py-1 rounded-full">
                          {enterpriseTier.discount}% OFF
                        </span>
                      </>
                    ) : (
                      <span className="text-2xl md:text-3xl font-bold text-secondary-foreground">
                        $
                        {(
                          Number(enterpriseTier.priceInDollars) ||
                          enterpriseTier.numberOfCoins /
                          (enterpriseTier.rate || rupeesToDollarsRate)
                        ).toFixed(2)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-3 mb-6 flex-grow mt-4">
                  {formatBenefits(enterpriseTier.benefits).map(
                    (benefit, index) => (
                      <div key={index} className="flex items-start gap-3">
                        <div className="bg-primary p-1.5 rounded-full mt-0.5 flex-shrink-0">
                          <Check className="w-4 h-4 text-white" />
                        </div>
                        <span className="text-sm text-foreground leading-relaxed">
                          {benefit.replace(/"/g, "")}
                        </span>
                      </div>
                    )
                  )}
                </div>

                <Button
                  onClick={() => handlePayClick(enterpriseTier)}
                  disabled={userLoading}
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-4 px-6 rounded-lg text-base transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg mt-auto"
                >
                  {userLoading ? "Loading..." : "Purchase"}
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Business Contact Widget */}
        <div className="w-full max-w-5xl mx-auto px-4 md:px-6 pt-8 pb-16">
          <div className="relative bg-white dark:bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-8 md:p-12 shadow-2xl overflow-hidden">
            {/* Decorative elements */}
            <div className="absolute top-0 right-0 w-40 h-40 bg-primary/10 rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-violet-500/10 rounded-full blur-2xl"></div>

            <div className="relative z-10 text-center">
              <h2 className="text-3xl md:text-4xl font-extrabold text-foreground mb-4">
                For Business Inquiries
              </h2>
              <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto mb-8 font-medium">
                Need a custom solution? Contact our team to discuss enterprise
                plans and special pricing.
              </p>

              <Button
                onClick={() => setIsContactModalOpen(true)}
                className="bg-gradient-to-r from-primary to-violet-500 hover:from-primary/90 hover:to-violet-500/90 text-white font-bold py-4 px-10 rounded-lg text-base md:text-lg transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-105"
              >
                Write to us
              </Button>
            </div>
          </div>
        </div>
      </Container>

      {/* Contact Form Modal */}
      <PricingContactModal
        isOpen={isContactModalOpen}
        onClose={() => setIsContactModalOpen(false)}
      />
    </>
  );
};

export default PricingPage;
