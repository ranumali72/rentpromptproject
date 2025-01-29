"use client";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import coinImage from "../../../public/img/coin-png.png";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useRouter } from "next/navigation";
import { Icons } from "@/components/Icons";
import Container from "@/components/ui/container";
import TiltCard from "@/components/TiltCard";
import { User } from "@/server/payload-types";
import Inception from "../../public/png/Inception.png";
import AILetters from "../../public/png/AILetters.png";
import Winner from "../../../public/png/Winner.png";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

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
    Razorpay: any; // Or a more specific type if available
  }
}

const Pricing: React.FC = () => {
  const [user, setUser] = useState<any>();
  const [loading, setLoading] = useState<boolean>(true);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [topUp, setTopUp] = useState<TopUp[]>([]);
  const router = useRouter();
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [customAmount, setCustomAmount] = useState("");
  const conversionRate = 0.012;

  // ------------------- Fetching the plans and top-up details --------------
  useEffect(() => {
    const fetchPrices = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_SERVER_URL}/api/prices?limit=20`
        );
        const data = await response.json();

        if (!data) {
          setLoading(false);
        }

        const isPlans = data.docs.filter((card: any) => card.isTopUp === false);
        setPlans(isPlans);

        const isTopUp = data.docs.filter((card: any) => card.isTopUp === true);
        console.log("isTopUp", isTopUp);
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
        "Unlimited access to free content",
        "No hidden charges",
        "Ad-free experience",
        "Basic customer support",
        "Free updates for life",
        "Easy-to-use interface",
        "Secure and private access",
        // "No credit card required",
        "Available on all devices",
        // "Access to community forums",
      ],
    },
    {
      id: "7678698abc8edf123fc1fcd5",
      packageName: "Professionals",
      numberOfCoins: 0,
      priceInDollars: "0",
      isTopUp: false,
      rate: 0,
      tax: 0,
      discount: 0,
      active: true,
      button: "Choose Plan",
      benefits: [
        "Free recharge credits",
        "No additional charges",
        "Access to basic recharge tools",
        "Support for essential services",
        "Easy to redeem",
        "Instant activation of the plan",
        "No expiry date for the plan",
        "Supports multiple platforms and devices",
        "Simple and hassle-free setup process",
        "24/7 access to recharge services",
      ],
    },
    {
      id: "6672b7713e006fe4c6411256",
      packageName: "Enterprises",
      numberOfCoins: 0,
      isTopUp: false,
      active: true,
      button: "Contact Sales",
      benefits: [
        "Advanced security features",
        "Granular access control with Resource groups",
        "Dataset Viewer for private datasets",
        "Managed billing with yearly commits",
        "Priority support",
        "Customizable reporting and analytics",
        "Access to exclusive enterprise-only features",
        "Dedicated account manager for premium users",
        "Integration with third-party tools",
        "Regular updates and new features",
        "Comprehensive training and onboarding support",
      ],
      priceInDollars: "0",
    },
  ];

  //----------------- Fetching Logged inUser with custom endpoint -----------------
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_SERVER_URL}/api/users/meapi`,
          {
            method: "GET",
          }
        );
        if (!response.ok) {
          throw new Error("Network response was not ok");
        }
        const data = await response.json();
        setUser(data.data);
      } catch (error) {
        console.error("Error fetching user data:", error);
      }
    };
    fetchUserData();
  }, []);

  if (loading)
    return (
      <div className="fixed flex inset-0 items-center justify-center bg-black/[0.2] p-2 backdrop-blur-md z-50 ">
        <Icons.logo className="w-[15%] md:w-[10%] lg:w-[5%] fill-white animate-pulse" />
      </div>
    );

  const handlePayClick = (topUp) => {
    console.log("handlePayClick topUp", topUp);
    if (!user) {
      toast.error("Please login to make a payment");
    } else {
      const totalCoins = Math.round(
        topUp.numberOfCoins + (topUp.numberOfCoins * topUp.discount) / 100
      );
      const totalBasePrice = topUp.numberOfCoins;
      const totalTax = ((topUp?.tax ? topUp?.tax : 18) / 100) * totalBasePrice; // configure tax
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
        userName: user.user_name,
        userEmail: user.email,
      });
      console.log("params", params);
      router.push(`/checkout?${params.toString()}`);
    }
  };

  const handleButtonClick = (plan: any) => {
    if (!user) {
      toast.error("Please login to continue.");
      router.push("/sign-in");
      return;
    }

    // Handle button actions based on the plan's button type
    if (plan.button === "Catch Now") {
      router.push("/");
    } else if (plan.button === "Choose Plan") {
      setIsPopupOpen(true);
    } else if (plan.button === "Contact Sales") {
      router.push("/services#write-to-us");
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
    const amountInDollars = amountInINR * conversionRate; // Convert INR to USD
    const id = generateId(); // Generate a unique ID

    const updatedPackage = {
      id, // Include the unique ID
      discount: 0,
      tax: 18,
      packageName: `Top-up (${customAmount} Rs)`,
      numberOfCoins: amountInINR, // Update number of coins with entered amount
      amountInDollars: amountInDollars.toFixed(2), // Add converted amount
    };

    handlePayClick(updatedPackage); // Pass the updated package to the handler
  };

  const handleCustomPrice = (e: React.ChangeEvent<HTMLInputElement>) => {
    let {id, value } = e.target;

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

  return (
    <>
      <Container>
        <div className="flex flex-col  lg:flex-row gap-4 items-center mt-20 mx-4 md:mx-8">
          <div className="flex lg:w-[40%] gap-4 w-full items-center lg:text-left lg:justify-end justify-center">
            <div className="flex justify-center relative h-fit">
              <div className="absolute w-10 h-10 rounded-full bg-gradient-to-r from-blue-400 to-purple-400 blur-3xl opacity-90"></div>
              <Image
                src={Winner.src}
                alt="pricing logo"
                width={100}
                height={50}
                className="relative z-10"
              />
            </div>
            <h1 className="md:text-4xl h-fit text-3xl font-bold ">
              {/* Pay-as-you go */}
              Use-and-Pay
              <br /> Pricing
            </h1>
          </div>
          <p className="lg:ml-10 lg:w-[60%] w-full md:text-lg mx-auto text-center lg:text-left lg:pt-3">
            Pay only for the AI models you use, directly at vendor rates. No
            contracts,
            <br className="max-lg:hidden" /> no extra charges, no
            complexity—just straightforward pricing.
          </p>
        </div>

        <div defaultValue="account" className="w-11/12 mx-auto md:w-full ">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 w-full md:w-11/12 mx-auto place-items-center bg-gradient-to-br px-0 md:px-4 py-6 text-slate-900">
            {plansDummyData.map((plan, index) => (
              <div
                key={plan.id}
                className={`p-6 rounded-xl shadow-lg ${
                  index === Math.floor(plansDummyData.length / 2)
                    ? "bg-gradient-to-r from-black/[0.3] via-black/[0.1] to-black/[0.4] text-white border-2 border-white"
                    : "bg-white text-black border-2 border-black"
                } w-full max-w-sm  transform hover:scale-105 transition-transform duration-300`}
              >
                <h2 className={`text-3xl font-bold mb-4 `}>
                  {plan.packageName}
                </h2>
                {plan.numberOfCoins !== 0 ? (
                  <>
                    {/* <p className="text-2xl flex text-center align-middle gap-2 font-bold mb-2">
                      <span className={`font-bold flex gap-[2px] items-center`}>
                        {plan.priceInDollars === '0' ? (
    <span>Free</span>
  ) : (
    <span>${plan.priceInDollars}</span>
  )}
                        <div className="flex -rotate-45">
                                      <div className=" motion-preset-stretch motion-duration-2000">
                                      <Image
                                      src="./img/coin-png.png"
                                      width={48}
                                      height={48}
                                      alt="Coin"
                                      />
                                      </div>
                        </div>
                      </span>
                    </p> */}

                    <p
                      className={`text-lg font-bold mb-4 ${
                        index === Math.floor(plansDummyData.length / 2)
                          ? "text-white"
                          : "text-gray-800"
                      }`}
                    >
                      {/* Get {plan.numberOfCoins} Joules */}
                      {/* "Sign up today and claim your {plan.numberOfCoins}  */}
                      <span className={`flex font-bold gap-[2px] items-center`}>
                        {/* ₹{plan.priceInDollars} */} Sign up today and claim
                        your {plan.numberOfCoins}
                        <div className=" -rotate-45">
                          <div className=" motion-preset-stretch motion-duration-2000">
                            <Image
                              src="./img/coin-png.png"
                              width={30}
                              height={30}
                              alt="Coin"
                            />
                          </div>
                        </div>
                      </span>
                      credits absolutely free!
                    </p>
                  </>
                ) : null}

                {Array.isArray(plan.benefits) ? (
                  <ul
                    className={`text-sm  mb-6 ${
                      index === Math.floor(plansDummyData.length / 2)
                        ? "  text-white "
                        : " text-gray-800"
                    }`}
                  >
                    {plan.benefits.map((benefit, index) => (
                      <li key={index} className="flex items-center mb-1">
                        <span className="text-green-500 mr-2 text-xl">✔</span>{" "}
                        {benefit}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p
                    className={`text-sm  mb-6 ${
                      index === Math.floor(plansDummyData.length / 2)
                        ? "  text-white "
                        : " text-gray-800"
                    }`}
                  >
                    {plan.benefits}
                  </p>
                )}
                <button
                  onClick={() => handleButtonClick(plan)} // Function to open the popup
                  className="bg-gradient-to-r from-amber-500 to-pink-500 hover:bg-gradient-to-4 hover:from-amber-600 hover:to-pink-600 hover:bg-purple-700 text-white text-sm font-medium py-2 px-4 rounded-md w-full"
                >
                  {plan.button}
                </button>
              </div>
            ))}
          </div>

          <div>
            {isPopupOpen && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
                <div className="bg-indigo-800 p-4 rounded-lg max-w-4xl w-[350px] md:w-[500px] relative">
                  <h3 className="text-lg font-bold">Recharge:</h3>
                  <button
                    onClick={handleClosePopup} // Close the popup
                    className="absolute top-0 right-2 text-4xl font-bold text-white"
                  >
                    ×
                  </button>

                  <div className=" h-[450px] md:h-[500px] lg:h-[550px] mt-3 overflow-y-auto max-md:no-scrollbar md:pr-4 md:w-full mx-auto border-white flex flex-col gap-4">
                    {topUp.map((topUpItem, index) => (
                      <div
                        className="relative flex justify-between p-4 rounded-lg bg-dash-foreground text-white overflow-clip w-full"
                        key={index}
                      >
                        <div
                          className={`flex gap-12 md:gap-16 justify-between items-center`}
                        >
                          <div className="absolute -left-24 md:-left-16 -top-20 md:-top-20 z-0 w-1/2 md:w-1/3 -rotate-[65deg] bg-indigo-600 h-48 items-center"></div>
                          <p className="z-10 ">
                            <span className="text-lg md:text-4xl font-extrabold ">
                              ₹{topUpItem.numberOfCoins}
                            </span>
                          </p>
                          <p className="flex absolute right-0 left-0 justify-self-center gap-3 items-center text-xl md:text-4xl z-10 ">
                            Get{" "}
                            <span className="font-bold flex gap-[2px] text-xl md:text-4xl items-center">
                              {" "}
                              {topUpItem.numberOfCoins}{" "}
                              <div className="flex -rotate-45">
                                <div className="motion-preset-stretch motion-duration-2000">
                                  <Image
                                    src="/img/coin-png.png"
                                    width={50}
                                    height={50}
                                    alt="Coin"
                                  />
                                </div>
                              </div>
                            </span>
                          </p>
                        </div>

                        <div className="flex gap-2 items-center">
                          <Button
                            onClick={() => handlePayClick(topUpItem)}
                            className="border bg-white hover:bg-gray-300 text-black py-1 px-4 rounded-md font-bold w-full md:w-auto"
                          >
                            Pay
                          </Button>
                        </div>
                      </div>
                    ))}
                    <div className="relative p-4 rounded-lg bg-dash-foreground text-white overflow-clip w-full">
                      <label
                        htmlFor="rechargeAmount"
                        className="block text-white font-bold"
                      >
                        Enter Amount (INR):
                      </label>
                      <div className="flex text-align w-full items-center gap-2">
                        {/* <Input placeholder="Enter amount" /> */}

                        <div className="w-full">
                          <Input
                            type="number"
                            id="rechargeAmount"
                            value={customAmount}
                            onChange={handleCustomPrice} // Keep the input value as a string
                            placeholder="Enter amount"
                            className="flex-1 w-full"
                          />
                        </div>
                        <button
                          onClick={handlePay} // Call handlePay when the button is clicked
                          disabled={
                            !customAmount || isNaN(parseInt(customAmount, 10))
                          }
                          className="border bg-white hover:bg-gray-300 text-black py-2 px-4 rounded-md font-bold w-full md:w-auto"
                        >
                          Pay
                        </button>
                      </div>
                      {customAmount && !isNaN(parseInt(customAmount, 10)) && (
                        <div className="mt-2 text-white font-semibold flex mt-2">
                          You will get:{" "}
                          <div className="ms-2">{customAmount}</div>
                          <div className="motion-preset-stretch motion-duration-2000 -rotate-45 ms-1">
                            <Image
                              src="/img/coin-png.png"
                              width={28}
                              height={28}
                              alt="Coin"
                            />
                          </div>
                        </div>
                      )}

                      {customAmount && !isNaN(parseInt(customAmount, 10)) && (
                        <p className="mt-2 text-white font-semibold">
                          Amount in USD:{" "}
                          <span className="text-yellow-400">
                            $
                            {(
                              parseInt(customAmount, 10) * conversionRate
                            ).toFixed(2)}
                          </span>
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </Container>
    </>
  );
};

export default Pricing;
