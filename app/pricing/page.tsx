
"use client";
import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from "framer-motion";
import { Check } from "lucide-react";

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"

const planDetails = [
  {
    id: 1,
    plan: "Free",
    priceInRupees: 0,
    priceInDollar: 0,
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

   //----------------- Fetching Logged in User -----------------
 useEffect(() => {
  fetch(
    "https://3000-idx-rent-prompts-app-mohit-1717785869881.cluster-qpa6grkipzc64wfjrbr3hsdma2.cloudworkstations.dev/api/users/me"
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
      <TabsContent value="account">
        
      <div className="flex flex-col md:flex-row gap-10 w-full justify-center items-center bg-gradient-to-br px-4 py-12 text-slate-900">
        {planDetails.map((plan) => (
          <TiltCard key={plan.id} plan={plan} user={user}/>
        ))}
      </div>
         
      </TabsContent>
      <TabsContent value="password">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 w-[80%] mx-auto my-12 border-white">

            <div className="flex justify-between items-center p-3 px-4 rounded-lg bg-white text-black">
              <p><span className="text-4xl font-extrabold ">₹10</span>
                $0.12
              </p>
              <p >Get <span className="font-bold">10 coins</span></p>
              <button className="bg-indigo-700 text-white px-3 py-2 rounded-md">Buy Coins</button>
            </div>
            <div className="flex justify-between items-center p-3 px-4 rounded-lg bg-white text-black">
              <p><span className="text-4xl font-extrabold ">₹15</span>
                $0.18
              </p>
              <p >Get <span className="font-bold">15 coins</span></p>
              <button className="bg-indigo-700 text-white px-3 py-2 rounded-md">Buy Coins</button>
            </div>
            <div className="flex justify-between items-center p-3 px-4 rounded-lg bg-white text-black">
              <p><span className="text-4xl font-extrabold ">₹19</span>
                $0.23
              </p>
              <p >Get <span className="font-bold">19 coins</span></p>
              <button className="bg-indigo-700 text-white px-3 py-2 rounded-md">Buy Coins</button>
            </div>
            <div className="flex justify-between items-center p-3 px-4 rounded-lg bg-white text-black">
              <p><span className="text-4xl font-extrabold ">₹25</span>
                $0.30
              </p>
              <p >Get <span className="font-bold">25 coins</span></p>
              <button className="bg-indigo-700 text-white px-3 py-2 rounded-md">Buy Coins</button>
            </div>
            <div className="flex justify-between items-center p-3 px-4 rounded-lg bg-white text-black">
              <p><span className="text-4xl font-extrabold">₹39</span>
                $0.47
              </p>
              <p >Get <span className="font-bold">39 coins</span></p>
              <button className="bg-indigo-700 text-white px-3 py-2 rounded-md">Buy Coins</button>
            </div>
            <div className="flex justify-between items-center p-3 px-4 rounded-lg bg-white text-black">
              <p><span className="text-4xl font-extrabold">₹49</span>
                $0.59
              </p>
              <p >Get <span className="font-bold">49 coins</span></p>
              <button className="bg-indigo-700 text-white px-3 py-2 rounded-md">Buy Coins</button>
            </div>
          </div>
      </TabsContent>
    </Tabs>






      
     </>
  );
};


const ROTATION_RANGE = 32.5;
const HALF_ROTATION_RANGE = 32.5 / 2;

const TiltCard = ({ plan, user}: { plan: any , user: any}) => {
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
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transformStyle: "preserve-3d",
        transform,
      }}
      className="relative h-[450px] w-96 rounded-xl bg-gradient-to-br from-indigo-300 to-violet-300"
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
          <p className="text-2xl font-bold mb-4">{plan.plan}</p>
          <div className="flex justify-between items-center">
            <h2 className="text-gray-700">
              <span className="text-5xl font-extrabold text-black">
              ₹{plan.priceInRupees}
              </span>
              ${plan.priceInDollar}
            </h2>
            {
              plan.discount == '0' ? (<div></div>) : (<div className="bg-indigo-500 text-white p-2 rounded-full text-center text-sm">
              <p>{plan.discount}% Extra</p>
              
            </div>)
            }
            
          </div>
          

           <div className="mt-10">
             <div className="flex flex-col gap-1">
             {plan.benefits.map((benefit: any, index: any) => (
              <div
                key={index}
                className="flex items-start gap-3"
              >
                <Check size={20} className="text-green-500 w-5 h-5" />
                <p className="text-left">{benefit}</p>
              </div>
            ))}
            </div>
          </div>
          <button className="border absolute bottom-0 bg-indigo-500 text-uration-200 hover:bg-indigo-700 w-full py-2 rounded-md text-white font-bold">
            Buy
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default Pricing;


