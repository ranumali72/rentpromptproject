

"use client";
import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from "framer-motion";
import { Check } from "lucide-react";
import Script from 'next/script'

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"

const planDetails = [
  {
    id: 1,
    plan: "Standard",
    priceInRupees: 100,
    priceInDollar: 1.20,
    discount: 0,
    benefits: [
      "Host unlimited models, datasets, and Spaces",
      "Create unlimited orgs and private repos",
      "Access the latest ML tools and open source",
      "Community support",
    ],
  },
  {
    id: 2,
    plan: "Pro",
    priceInRupees: 300,
    priceInDollar: 3.59,
    discount: 5,
    benefits: [
      "Get 315 Coins",
      "ZeroGPU and Dev Mode for Spaces",
      "Higher rate limits for inference",
      "Get early access to upcoming features",
      "Show your support with a Pro badge",
    ],
  },
  {
    id: 3,
    plan: "Enterprise",
    priceInRupees: 500,
    priceInDollar: 5.98,
    discount: 10,
    benefits: [
      "Get 550 Coins",
      "Advanced security features",
      "Granular access control with Resource groups",
      "Dataset Viewer for private datasets",
      "Managed billing with yearly commits",
      "Priority support",
    ],
  },
];

const Pricing = () => {

  const [user, setUser] = useState("");
  const [loading, setLoading] = useState<boolean>(true);
  const [plans, setPlans] = useState([]);
  const [topUp, setTopUp] = useState([]);

  // ------------------- Fetching the plans and top-up details --------------

  useEffect(() => {
    fetch(
      "http://localhost:3000/api/prices"
    )
      .then((res) => res.json())
      .then((data) => {
        if (!data) {
          setLoading(false);
        } else {
          console.log("prices: ", data)
          const isPlans = data.docs.filter(
            (card: any) => card.isTopUp === false
          );
          setPlans(isPlans)
          console.log("plans:", isPlans)

          const isTopUp = data.docs.filter(
            (card: any) => card.isTopUp === true
          );
          setTopUp(isTopUp)
          console.log("topup:", isTopUp)
        }
      });
  }, []);

   //----------------- Fetching Logged in User -----------------
 useEffect(() => {
  fetch(
    "http://localhost:3000/api/users/me"
  )
    .then((res) => res.json())
    .then((data) => {
      if (!data) {
        setLoading(false);
      } else {
        console.log(data)
        setUser(data?.user?.id)
      }
    });
}, []);


  return (
    <>
      <div>
        <h2 className="text-5xl font-bold text-center my-12">Pricing</h2>
      </div>

      <Tabs defaultValue="account" className="w-full ">
      <TabsList className="grid w-[50%] mx-auto grid-cols-2 bg-indigo-500 text-white">
        <TabsTrigger value="account" className="font-bold">Plans</TabsTrigger>
        <TabsTrigger value="password">Top-ups</TabsTrigger>
      </TabsList>

      {/* // ---------------------- plan details ----------------- */}
      <TabsContent value="account">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 w-11/12 mx-auto place-items-center bg-gradient-to-br px-4 py-12 text-slate-900">
          {plans.map((plan) => (
            <TiltCard key={plan.id} plan={plan} user={user}/>
          ))}
        </div>
      </TabsContent>


      {/* // ---------------------- Top-up details ----------------- */}
      <TabsContent value="password">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 w-[80%] mx-auto my-12 border-white">

            {
              topUp.map((topUp, index) => (
                <div className="flex  flex-col p-3 gap-2 px-4 rounded-lg bg-white text-black" key={index}>
                  <div className="flex justify-between items-center">
                    <p><span className="text-4xl font-extrabold ">₹{topUp.numberOfCoins}</span>
                      $0.12
                    </p>
                    <p>Get <span className="font-bold">{topUp.numberOfCoins} coins</span></p>
                  </div>
                  <div className="flex gap-2">
                  <button className="border bg-indigo-500 text-uration-200 hover:bg-indigo-700  py-1 px-3 rounded-md text-white font-bold">
                    Pay with Razorpay
                  </button>
                  <button className="border bg-indigo-500 text-uration-200 hover:bg-indigo-700  py-1 px-3 rounded-md text-white font-bold">
                    Pay with PhonePe
                  </button>
                  </div>
                  
                </div>
              ))
            }
          </div>
      </TabsContent>
    </Tabs>


     </>
  );
};


const ROTATION_RANGE = 32.5;
const HALF_ROTATION_RANGE = 32.5 / 2;

const TiltCard = ({ plan, user}: { plan: any , user: any}) => {

 
  
  
  
  
  const displayRazorpay = () => {
    const script = document.createElement('script');
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    
    script.onload = () => {
      // Initiate the Razorpay payment process here
      
      console.log("clicked button")
    };
    script.onerror = () => {
      alert("Failed to load Razorpay SDK. Are you online?");
    };
    document.body.appendChild(script);
  };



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

  return (<>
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
              <span className="text-5xl font-extrabold text-black">
              ₹{plan.numberOfCoins}
              </span>
              ${plan.numberOfCoins}
            </h2>
            {
              plan.discount == '0' ? (<div></div>) : (<div className="bg-indigo-500 text-white p-2 rounded-full text-center text-sm">
              <p>{plan.discount}% Extra</p>
              
            </div>)
            }
            
          </div>
          

           <div className="mt-10">
             <div className="flex flex-col gap-1">
              {
                plan.benefits.split('",').map((benefit,index) => {
                  
                  {
                    return benefit && 
                    (
                      <div
                      key={index}
                      className="flex items-start gap-3"
                      >
                        <Check size={20} className="text-green-500 w-5 h-5" />
                        <p className="text-left">{benefit}</p>
                      </div>
                    )
                  }
                
                })
              }
            </div>
          </div>
          <button onClick={displayRazorpay}
          className="border absolute bottom-11 bg-indigo-500 text-uration-200 hover:bg-indigo-700 w-full py-2 rounded-md text-white font-bold">
            Pay with Razorpay
          </button>
          <button className="border absolute bottom-0 bg-indigo-500 text-uration-200 hover:bg-indigo-700 w-full py-2 rounded-md text-white font-bold">
          Pay with PhonePe
          </button>
        </div>
      </div>
    </motion.div>
    </>
  );
  
};



export default Pricing;



