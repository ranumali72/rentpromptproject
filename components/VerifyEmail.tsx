"use client";

import { Loader2, XCircle } from "lucide-react";
import Image from "next/image";
import { Button, buttonVariants } from "./ui/button";
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { useUser } from "@/app/context/UserContext";
import { useFetchCoinBalance } from "@/lib/userStore";

interface VerifyEmailProps {
  token: string;
  user: any; // Using any to avoid complex type strictness here, similar to existing pattern if needed, or import User type.
}

const VerifyEmail = ({ token, user }: VerifyEmailProps) => {
  const router = useRouter();
  // const { data: session } = useSession(); // Removed dependency on useSession
  const { refreshUser } = useUser();
  const fetchCoinBalance = useFetchCoinBalance();

  const [loading, setLoading] = useState(true);
  const [errorState, setError] = useState(false);
  const [data, setData] = useState<any>();

  const hasFetched = useRef(false);

  useEffect(() => {
    if (hasFetched.current) {
      return;
    }
    hasFetched.current = true;

    const fetchData = async () => {
      setLoading(true);

      try {
        const data = await axios.post(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/verify-email/${token}`,
        );
        setData(data.data);

        if (data.data.success) {
          if (data.data.message === "Email is already verified") {
            toast.info("Email is already verified");
          } else {
             toast.success("Verification Successful! 10 Joules added to your account.");
          }
          // The backend already credited coinBalance/isVerified in the DB, but
          // this page's cached user (React Query "me" cache + the header's
          // Zustand coin store) was seeded before verification and won't pick
          // that up on its own for up to 5 minutes — refetch both now so the
          // header balance and verified state update immediately.
          fetchCoinBalance();
          refreshUser();
          // router.push('/sign-in')
        }
      } catch (error: any) {
        setError(true);
        // If the error message indicates "already verified", we might want to treat it gently
        // But for now keeping original error handling or matching user request if specific error handling was changed before.
        // User didn't ask to change error handling, just buttons.
        toast.error("Verification Failed, Please try again");
        console.error(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token]);

  const handleSignIn = async () => {
    const currentPath = window.location.pathname + window.location.search; // Include the search parameters
    // await signOut();
    router.push(`/sign-in?from=${encodeURIComponent(currentPath)}`);
  };

  const handleGoHome = () => router.push('/');
  const handleDashboard = () => router.push('/dashboard');
  const handleMarketplace = () => router.push('/marketplace');

  if (loading) {
    return (
      <div className="flex flex-col items-center gap-2">
        <Loader2 className="spin-animation h-8 w-8 text-zinc-300" />
        <h3 className="font-semibold text-xl">Verifying...</h3>
        <p className="text-muted-foreground text-sm">
          This won&apos;t take long.
        </p>
      </div>
    );
  }
  
  if (errorState) {
    return (
      <div className="flex flex-col items-center gap-2 text-center px-3">
        <XCircle className="h-8 w-8 text-red-600" />
        <h3 className="font-semibold text-xl">Verification Link Expired</h3>
        <p className="text-muted-foreground text-sm max-w-sm mx-auto">
           This link is invalid or may have expired. If you haven't verified yet, please request a new link from your profile.
        </p>
        <p className="text-muted-foreground text-sm">
           Please check your status.
        </p>
         {user ? (
             <div className="flex flex-col gap-2 px-3 mt-4 w-auto">
                <Button className={buttonVariants()} onClick={handleGoHome}>
                    Go to Home
                </Button>
                <Button variant="outline" onClick={handleDashboard}>
                    Go to Dashboard
                </Button>
                 <Button variant="secondary" onClick={handleMarketplace}>
                    Explore Marketplace
                </Button>
             </div>
         ) : (
            <Button className={buttonVariants({ className: "mt-4" })} onClick={handleSignIn}>
                Go to Sign In
            </Button>
         )}
      </div>
    );
  }

  if (data?.success) {
    const isAlreadyVerified = data.message === "Email is already verified";
    return (
      <div className="flex h-full flex-col items-center justify-center">
        <div className="relative mb-4 h-60 w-60 text-muted-foreground">
          <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/mailly.png`} fill alt="the email was sent" />
        </div>

        <h3 className="font-semibold text-2xl">
          {isAlreadyVerified ? "Email Already Verified" : "Email Verified & Rewarded!"}
        </h3>
        <p className="text-muted-foreground text-center mt-2 max-w-sm px-4">
          {isAlreadyVerified 
            ? "Your email was already verified. You can continue using the platform."
            : (
              <span>
                Congratulations! You've successfully verified your email and earned 10<Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} width={20} height={20} alt="Joule" className="inline-block mx-1 -mt-1" />credit. You can now start creating amazing AI assets.
              </span>
            )}
        </p>
        {user ? (
            <div className="flex flex-col gap-2 px-3 mt-6 w-auto min-w-[200px]">
                <Button className={buttonVariants({ className: "w-full" })} onClick={handleGoHome}>
                    Go to Home
                </Button>
                <Button variant="outline" className="w-full" onClick={handleDashboard}>
                    Go to Dashboard
                </Button>
                <Button variant="secondary" className="w-full" onClick={handleMarketplace}>
                    Explore Marketplace
                </Button>
            </div>
        ) : (
            <Button className={buttonVariants({ className: "mt-4" })} onClick={handleSignIn}>
                Sign in
            </Button>
        )}
      </div>
    );
  }
};

export default VerifyEmail;
