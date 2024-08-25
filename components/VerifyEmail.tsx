"use client";

import { Loader2, XCircle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { buttonVariants } from "./ui/button";
import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";

interface VerifyEmailProps {
  token: string;
}

const VerifyEmail = ({ token }: VerifyEmailProps) => {
  // const { data, isLoading, isError } =
  //   trpc.auth.verifyEmail.useQuery({
  //     token,
  //   })

  const [loading, setLoading] = useState(true);
  const [errorState, setError] = useState(false);
  const [data, setData] = useState<any>();

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // const data = await axios.post(
        //   `${process.env.NEXT_PUBLIC_SERVER_URL}/api2/user/verify-email`,
        //   token
        // );
        const data = await axios.post(
          `${process.env.NEXT_PUBLIC_SERVER_URL}/api2/user/verify-email/${token}`,
        );
        setData(data.data);
        console.log("data:", data)
      } catch (error: any) {
        setError(true);
        toast.error("Verification Failed, Please try again")
        console.error(error.message);
      }

      // if(data?.data?.status){
      //   console.log("yaha ander aaya?")
      //   const req = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/api/users/${data.data.user.docs.id}`, {
      //     method: "PATCH",
      //     credentials: "include",
      //     headers: {
      //       "Content-Type": "application/json", // Specify JSON content type
      //     },
      //     body: JSON.stringify({ // Convert the body to JSON format
      //       coinBalance: 50,
      //     }),
      //   });

      //   console.log("request print:",req)
      // }
      setLoading(false);
    };

    fetchData();
    
  }, [token]);


  if (loading) {
    return (
      <div className="flex flex-col items-center gap-2">
        <Loader2 className="animate-spin h-8 w-8 text-zinc-300" />
        <h3 className="font-semibold text-xl">Verifying...</h3>
        <p className="text-muted-foreground text-sm">
          This won&apos;t take long.
        </p>
      </div>
    );
  }
  if (errorState) {
    return (
      <div className="flex flex-col items-center gap-2">
        <XCircle className="h-8 w-8 text-red-600" />
        <h3 className="font-semibold text-xl">There was a problem</h3>
        <p className="text-muted-foreground text-sm">
          This token is not valid or might be expired. Please try again.
        </p>
      </div>
    );
  }

  if (data?.success) {
    return (
      <div className="flex h-full flex-col items-center justify-center">
        <div className="relative mb-4 h-60 w-60 text-muted-foreground">
          <Image src="/mailly.png" fill alt="the email was sent" />
        </div>

        <h3 className="font-semibold text-2xl">You&apos;re all set!</h3>
        <p className="text-muted-foreground text-center mt-1">
          Thank you for verifying your email.
        </p>
        <Link className={buttonVariants({ className: "mt-4" })} href="/sign-in">
          Sign in
        </Link>
      </div>
    );
  }
};

export default VerifyEmail;
