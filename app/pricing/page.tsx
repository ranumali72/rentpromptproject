"use client";
import React, { useEffect, useState } from "react";
import { toast } from 'sonner'
import coinImage from '../../public/img/coin-png.png'
import {Tabs, TabsContent, TabsList, TabsTrigger} from "@/components/ui/tabs";
import { useRouter } from "next/navigation";
import { Icons } from "@/components/Icons";
import Container from "@/components/ui/container";
import TiltCard from "@/components/TiltCard";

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
  const router = useRouter();

  // ------------------- Fetching the plans and top-up details --------------
  useEffect(() => {
    const fetchPrices = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/api/prices`);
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
        setLoading(false); // Ensure loading is turned off regardless of success or failure
      }
    };
  
    fetchPrices();
  }, []);
  
  //----------------- Fetching Logged in User -----------------
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/api/users/me`);
        const data = await response.json();
  
        if (!data) {
          setLoading(false);
        }
        setUser(data?.user?.id);
      } catch (error) {
        console.error("Error fetching user data:", error);
      } finally {
        setLoading(false);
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

  return (
    <>
      <Container>
      <div>
        <h2 className="text-5xl font-bold text-center my-12 md:mt-24">Pricing</h2>
      </div>

      <Tabs defaultValue="account" className="w-11/12 mx-auto md:w-full">
        <TabsList className="grid w-full md:w-[50%] mx-auto grid-cols-2 bg-indigo-500 text-white">
          <TabsTrigger value="account" className="font-bold">Plans</TabsTrigger>
          <TabsTrigger value="password">Top-ups (Rupees)</TabsTrigger>
        </TabsList>

        {/* // ---------------------- plan details ----------------- */}
        <TabsContent value="account">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 w-full md:w-11/12 mx-auto place-items-center bg-gradient-to-br px-0 md:px-4 py-12 text-slate-900">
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 w-full md:w-[80%] mx-auto my-12 border-white">
            {topUp.map((topUp, index) => (
              <div className="flex flex-col p-3 gap-2 px-4 rounded-lg bg-white text-black" key={index}>
                <div className={`flex justify-between items-center`}>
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
                    className="border bg-indigo-500 text-uration-200 hover:bg-indigo-700 py-1 px-3 rounded-md text-white font-bold w-full md:w-auto">
                    Pay with Razorpay
                  </button>
                  <button
                    onClick={() => 
                      {
                        user ? ( handlePhonePe({ totalCoins: topUp.numberOfCoins, pricePackageId: topUp.id }))
                        : toast.error("Please login to make a payment")
                      }
                    }
                    className="border bg-indigo-500 text-uration-200 hover:bg-indigo-700 py-1 px-3 rounded-md text-white font-bold w-full md:w-auto">
                    Pay with PhonePe
                  </button>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
      </Container>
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
        className="relative h-[520px] md:h-[490px] w-full md:w-96 rounded-xl bg-gradient-to-br from-indigo-300 to-violet-300"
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
            <p className="text-2xl font-bold mb-3">{plan.packageName}</p>
            <div className={`flex justify-between items-center ${plan.packageName === 'Enterprise' ? 'hidden' : ''}`}>
              <h2 className={`text-gray-700`}>
                <span className={`text-5xl font-extrabold text-black`}>₹{plan.numberOfCoins}</span> 
                {/* ${plan.priceInDollars} */}
              </h2>
              {plan.discount === 0 ? ( <div></div> ) : (
                <div className="bg-indigo-500 text-white p-2 rounded-full text-center text-sm">
                  <p>{plan.discount}% Extra</p>
                </div>
              )}
            </div>
            <div className={`flex gap-1 items-center ${plan.packageName === 'Enterprise' ? 'hidden' : ''}`}>
              <p>Get {Math.round(plan.numberOfCoins + (plan.numberOfCoins * plan.discount)/100)}</p>
              <img src={coinImage.src} alt="Coin" style={{ width: '20px', height: '20px' }} />
            </div>
            <div className={`md:mt-8 ${plan.packageName === 'Enterprise' ? 'mt-12' : 'mt-4'}`}>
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
                  user ? (displayRazorpay({ pricePackageId: plan.id }))
                  : toast.error("Please login to make a payment")
                }
              }
              className={`border absolute bottom-11 bg-indigo-500 text-uration-200 hover:bg-indigo-700 w-full py-2 rounded-md text-white font-bold ${plan.packageName === 'Enterprise' ? 'hidden' : ''}`}
            >
              Pay with Razorpay
            </button>
            <button
              onClick={() => 
                {
                  user ? (handlePhonePe({ pricePackageId: plan.id }))
                  : toast.error("Please login to make a payment")
                }
              }
              className="border absolute bottom-0 bg-indigo-500 text-uration-200 hover:bg-indigo-700 w-full py-2 rounded-md text-white font-bold"
            >
              {plan.packageName === 'Enterprise' ? "Contact sales" : "Pay with PhonePe"}
            </button>
          </div>
        </div>
      </motion.div>

    </>
  );
};

export default Pricing;