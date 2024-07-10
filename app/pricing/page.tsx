

"use client";
import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from "framer-motion";
import { Check } from "lucide-react";
import Script from 'next/script';
import { toast } from 'sonner'
import { SpaceModal } from "@/components/SpaceModal";
import { Button } from "@/components/ui/button";
import coinImage from '../../public/img/coin-png.png';


import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { redirect } from "next/dist/server/api-utils";

// Define TypeScript interfaces for Plan and TopUp
interface Plan {
  id: string;
  packageName: string;
  numberOfCoins: number;
  discount: number;
  benefits: string;
  priceInDollars: number;
}
declare global {
  interface Window {
    Razorpay: any; // Or a more specific type if available
  }
}
interface TopUp {
  id: string;
  numberOfCoins: number;
}

interface Response {
  OrderId: string;
  paymentMethod:string;
  PurchasedCoins: number;
  status: string;
  coinBalance: number
}

const Pricing: React.FC = () => {
  const [user, setUser] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [topUp, setTopUp] = useState<TopUp[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [response, setResponse] = useState<Response>();

  // ------------------- Fetching the plans and top-up details --------------
  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/api/prices`)
      .then((res) => res.json())
      .then((data) => {
        if (!data) {
          setLoading(false);
        } else {
          console.log("prices: ", data);
          const isPlans = data.docs.filter((card: any) => card.isTopUp === false);
          setPlans(isPlans);
          console.log("plans:", isPlans);

          const isTopUp = data.docs.filter((card: any) => card.isTopUp === true);
          setTopUp(isTopUp);
          console.log("topup:", isTopUp);
        }
      });
  }, []);

  //----------------- Fetching Logged in User -----------------
  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/api/users/me`)
      .then((res) => res.json())
      .then((data) => {
        if (!data) {
          setLoading(false);
        } else {
          console.log(data);
          setUser(data?.user?.id);
        }
      });
  }, []);


  // -------------------------- Razorpay Handler ----------------------------------
  const displayRazorpay = async ({ totalCoins, pricePackageId }: { totalCoins: number; pricePackageId: string }) => {
    try {
      const result = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/api/orders/buy-coins`, {
        method: "POST",
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        },
        credentials: 'include',
        body: JSON.stringify({
          paymentMethod: "RAZORPAY",
          totalCoins: totalCoins,
          pricePackageId: pricePackageId
        })
      });

      if (!result) {
        console.log("Server error. Are you online?");
        return;
      }
      const body = await result.json();
      console.log(body);
      console.log(process.env.RAZORPAY_KEY);

      if (body.success) {
        const { id, receipt, amount, currency, status } = body.data;
        const options = {
          key: process.env.RAZORPAY_KEY || 'rzp_test_1RMP8s6Ky24n7i', // Enter the Key ID generated from the Dashboard
          amount: new String(amount),
          currency: currency ? currency : "INR",
          name: "CREX RentPrompts Pvt. Ltd.",
          description: "Test Transaction",
          image: "",
          order_id: id ? id : body.data.id,
          handler: async function (response:any) {
            const data = {
              orderCreationId: receipt,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpayOrderId: response.razorpay_order_id,
              razorpaySignature: response.razorpay_signature,
            };
            console.log('data sent to razor pay ::', JSON.stringify(data));
            toast.loading("Verifying Your Payment...");

            const result = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/api/verify-razorpay`, {
              method: "POST",
              headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                "x-razorpay-signature": data.razorpaySignature
              },
              credentials: 'include',
              body: JSON.stringify(data)
            });
            
            if (!result) {
              toast.dismiss();
              alert("Server error. Are you online?");
              return;
            }
            const body = await result.json();
            console.log("final response: ",body);

            toast.dismiss();
            
            if (body.data.status === "completed" && body.data.isPaid === true) {
              
              setResponse(body.data);
              setIsModalOpen(true);

            }
            if(body.data.status === "pending"){
              toast.loading("Your Payment is Pending...")
            }
            if(body.data.status === "rejected"){
              toast.error("Your Payment has Failed")
            }
          },
          prefill: {
            "name": "Vishal Patidar",
            "email": "vishal@example.com",
            "contact": "9131233767"
          },
          notes: {
            "address": "Razorpay Corporate Office"
          },
          theme: {
            "color": "#3399cc"
          }
        };

        const paymentObject = new window.Razorpay(options);
        paymentObject.open();
      } else {
        console.log('some error loading razor pay');
      }

    } catch (err: any) {
      console.log(err);
    } finally {
      console.log("inside final");
    }
  };

  // -------------------------- PhonePe Handler ----------------------------------
  const handlePhonePe = async ({ totalCoins, pricePackageId }: { totalCoins: number; pricePackageId: string }) => {
    const result = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/api/orders/buy-coins`, {
      method: "POST",
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      },
      credentials: 'include',
      body: JSON.stringify({
        paymentMethod: "PHONEPE",
        totalCoins: totalCoins,
        pricePackageId: pricePackageId
      })
    });

    if (!result) {
      console.log("Server error. Are you online?");
      return;
    }
    const body = await result.json();
    
    console.log(body);

    if(body.success){
      const {OrderId, Url} = body.data;

      // return redirect(Url) // redirect to this url
      return window.location.assign(Url)
    }
  };

  return (
    <>
      <div>
        <h2 className="text-5xl font-bold text-center my-12">Pricing</h2>
      </div>

      <Tabs defaultValue="account" className="w-full ">
        <TabsList className="grid w-[50%] mx-auto grid-cols-2 bg-indigo-500 text-white">
          <TabsTrigger value="account" className="font-bold">Plans</TabsTrigger>
          <TabsTrigger value="password">Top-ups (Rupees)</TabsTrigger>
        </TabsList>

        {/* // ---------------------- plan details ----------------- */}
        <TabsContent value="account">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 w-11/12 mx-auto place-items-center bg-gradient-to-br px-4 py-12 text-slate-900">
            {plans.map((plan) => (
              <TiltCard
                key={plan.id}
                plan={plan}
                user={user}
                displayRazorpay={displayRazorpay}
                handlePhonePe={handlePhonePe}
              />
            ))}
          </div>
        </TabsContent>

        {/* // ---------------------- Top-up details ----------------- */}
        <TabsContent value="password">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 w-[80%] mx-auto my-12 border-white">
            {topUp.map((topUp, index) => (
              <div className="flex flex-col p-3 gap-2 px-4 rounded-lg bg-white text-black" key={index}>
                <div className="flex justify-between items-center">
                  <p><span className="text-4xl font-extrabold ">₹{topUp.numberOfCoins}</span></p>
                  <p className="flex gap-1">Get <span className="font-bold flex gap-[2px] items-center"> {topUp.numberOfCoins} <img src={coinImage.src} alt="Coin" style={{ width: '20px', height: '20px' }} /></span></p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => 
                      {
                        user ? (displayRazorpay({ totalCoins: topUp.numberOfCoins, pricePackageId: topUp.id }))
                        : toast.error("Please login to make a payment")
                      }
                      
                    }
                    className="border bg-indigo-500 text-uration-200 hover:bg-indigo-700 py-1 px-3 rounded-md text-white font-bold">
                    Pay with Razorpay
                  </button>
                  <button
                    onClick={() => 
                      {
                        user ? ( handlePhonePe({ totalCoins: topUp.numberOfCoins, pricePackageId: topUp.id }))
                        : toast.error("Please login to make a payment")
                      }
                    }
                    className="border bg-indigo-500 text-uration-200 hover:bg-indigo-700 py-1 px-3 rounded-md text-white font-bold">
                    Pay with PhonePe
                  </button>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>


      {/* --------------------- Modal After payment is Successfull ----------------------- */}

      <SpaceModal
        title="Payment is Successful"
        description="Thank You"
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      >
        <div className="space-y-3 py-2 pb-2">
          <p>Payment of ₹{response?.PurchasedCoins} to Rent Prompts Successful</p>
          <p>Order Id : {response?.OrderId}</p>
          <p>Payment Status : {response?.status}</p>
          <p>Payment Method : {response?.paymentMethod}</p>
          <div className="pt-6 space-x-2 flex items-center justify-between">
            <p>COIN BALANCE : {response?.coinBalance} 
            </p>
              <Button
                variant="outline"
                onClick={() => setIsModalOpen(false)}
              >
                Close
              </Button>
            </div>
        </div>
      </SpaceModal>
    </>
  );
};

const ROTATION_RANGE = 32.5;
const HALF_ROTATION_RANGE = 32.5 / 2;

const TiltCard = ({ plan, user, displayRazorpay, handlePhonePe }: { plan: Plan, user: string, displayRazorpay: any, handlePhonePe: any }) => {
  const ref = useRef<HTMLDivElement>(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const xSpring = useSpring(x);
  const ySpring = useSpring(y);

  const transform = useMotionTemplate`rotateX(${xSpring}deg) rotateY(${ySpring}deg)`;

  const handleMouseMove = (e: any) => {
    if (!ref.current) return [0, 0];

    const rect = ref.current.getBoundingClientRect();

    const width = rect.width;
    const height = rect.height;

    const mouseX = (e.clientX - rect.left) * ROTATION_RANGE;
    const mouseY = (e.clientY - rect.top) * ROTATION_RANGE;

    const rX = (mouseY / height - HALF_ROTATION_RANGE) * -1;
    const rY = mouseX / width - HALF_ROTATION_RANGE;

    x.set(rX);
    y.set(rY);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <>
      <Script
        id="razorpay-checkout-js"
        src="https://checkout.razorpay.com/v1/checkout.js"
      />
      <motion.div
        ref={ref}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transformStyle: "preserve-3d",
          transform,
        }}
        className="relative h-[470px] w-96 rounded-xl bg-gradient-to-br from-indigo-300 to-violet-300"
      >
        <div
          style={{
            transform: "translateZ(75px)",
            transformStyle: "preserve-3d",
          }}
          className="absolute inset-4 grid p-6 rounded-xl bg-white shadow-lg"
        >
          <div
            style={{
              transform: "translateZ(50px)",
            }}
            className="relative"
          >
            <p className="text-2xl font-bold mb-4">{plan.packageName}</p>
            <div className="flex justify-between items-center">
              <h2 className="text-gray-700">
                <span className="text-5xl font-extrabold text-black">₹{plan.numberOfCoins}</span> ${plan.priceInDollars}
              </h2>
              {plan.discount === 0 ? ( <div></div> ) : (
                <div className="bg-indigo-500 text-white p-2 rounded-full text-center text-sm">
                  <p>{plan.discount}% Extra</p>
                </div>
              )}
            </div>
            <div className="mt-10">
              <div className="flex flex-col gap-1">
                {plan.benefits
                  .split('",')
                  .map((benefit, index) => benefit && (
                    <div key={index} className="flex items-start gap-3">
                      <Check size={20} className="text-green-500 w-5 h-5" />
                      <p className="text-left">{benefit}</p>
                    </div>
                  ))}
              </div>
            </div>
            <button
              onClick={() => 
                {
                  user ? (displayRazorpay({ totalCoins: plan.numberOfCoins, pricePackageId: plan.id }))
                  : toast.error("Please login to make a payment")
                }
              }
              className="border absolute bottom-11 bg-indigo-500 text-uration-200 hover:bg-indigo-700 w-full py-2 rounded-md text-white font-bold"
            >
              Pay with Razorpay
            </button>
            <button
              onClick={() => 
                {
                  user ? (handlePhonePe({ totalCoins: plan.numberOfCoins, pricePackageId: plan.id }))
                  : toast.error("Please login to make a payment")
                }
              }
              className="border absolute bottom-0 bg-indigo-500 text-uration-200 hover:bg-indigo-700 w-full py-2 rounded-md text-white font-bold"
            >
              Pay with PhonePe
            </button>
          </div>
        </div>
      </motion.div>

    </>
  );
};

export default Pricing;
