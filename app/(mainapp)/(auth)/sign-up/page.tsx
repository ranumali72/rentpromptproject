"use client";

import { Icons } from "@/components/Icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Loader2, Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import {
  AuthCredentialsValidator,
  TAuthCredentialsValidator,
} from "@/lib/validators/account-credentials-validator.ts";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import axios from "axios";
import { useEffect, useState } from "react";
import Container from "@/components/ui/container";
import { signIn } from "next-auth/react";
import { FcGoogle } from "react-icons/fc";
import { FaGithub } from "react-icons/fa";
import { motion } from "framer-motion";
import Image from "next/image";

const Page = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TAuthCredentialsValidator>({
    resolver: zodResolver(AuthCredentialsValidator),
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isTermsAccepted, setIsTermsAccepted] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const checkSession = async () => {
    try {
      const response = await fetch("/api/auth/session");
      const sessionData = await response.json();
    } catch (error) {
      console.error("Failed to fetch session:", error);
    }
  };

  const onSubmit = async ({ email, password }: TAuthCredentialsValidator) => {
    setLoading(true);
    if (!email.includes("@")) {
      toast.error("Invalid email format");
      return;
    }
    const nameFromEmail = `${email.split("@")[0]}-${Date.now()}`; // Ensure uniqueness
    try {
      const { data }: { data: CustomEndPointResponse } = await axios.post(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users`,
        {
          email,
          password,
          user_name: nameFromEmail,
          role: "user",
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      if (data.success === false) {
        setLoading(false);
        toast.error(data.message);
        return;
      }

      toast.success(`Verification email sent to ${email}.`);
      router.push("/verify-email?to=" + email);
      setLoading(false);
    } catch (e: any) {
      setLoading(false);
      console.error("Error creating user:", e.response?.data || e.message);
      toast.error(
        e.response?.data.errors[0].data.errors[0].message ||
          "Something went wrong. Please try again."
      );
    }
  };

  const BottomGradient = () => {
    return (
      <>
        <span className="group-hover/btn:opacity-100 block transition duration-500 opacity-0 absolute h-px w-full -bottom-px inset-x-0 bg-gradient-to-r from-transparent via-cyan-500 to-transparent" />
        <span className="group-hover/btn:opacity-100 blur-sm block transition duration-500 opacity-0 absolute h-px w-1/2 mx-auto -bottom-px inset-x-10 bg-gradient-to-r from-transparent via-indigo-500 to-transparent" />
      </>
    );
  };
  useEffect(() => {
    setTimeout(() => setIsVisible(true), 500);
  }, []);

  const itemVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: "spring", stiffness: 100 },
    },
  };

  return (
    <>
      <Container>
        <div className="container md:w-10/12 mx-auto relative mt-[100px] md:mt-16 flex flex-col gap-5 lg:flex-row pt-10 items-center justify-between lg:px-0">
          {/* Left Side: Animation and Logo */}

          <motion.div className="flex md:mt-[-30px] flex-col items-center md:items-center md:justify-start space-y-2 text-center">
            <motion.div
              className="h-20 md:h-32 w-20 md:w-32"
              initial={{ scale: 0 }}
              animate={{ scale: 1, transition: { duration: 0.5 } }}
            >
              <Icons.logo className="fill-muted-foreground" />
            </motion.div>
            <motion.h1
              className="text-2xl md:text-5xl font-semibold tracking-tight pt-8 pb-5 text-secondary-foreground"
              variants={itemVariants}
            >
              Create an account
            </motion.h1>
            <motion.div
              variants={itemVariants}
              className="text-muted-foreground flex flex-wrap items-center gap-2"
            >
              <span>Already have an account?</span>
              <ArrowRight className="h-4 w-4" />
              <Link prefetch={true} href="/sign-in">
                <Button variant="default">Sign In</Button>
              </Link>
            </motion.div>
          </motion.div>

          {/* Right Side: Form */}
          <div className="w-full sm:w-[350px] md:w-1/2">
            <p className="text-xl md:text-2xl font-bold mb-5">
              ✨Sign up now and get 25
              <Image
                src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                alt="Coin"
                width={25}
                height={26}
                className="inline mb-1"
              />{" "}
              credit!
            </p>

            <Button
              type="button"
              onClick={(e) => {
                e.preventDefault(); // Prevent default action if needed
                signIn("google"); // Call sign-in function
              }}
              variant="secondary"
              className=" mb-4  w-full rounded-md font-semibold flex items-center justify-center space-x-2"
            >
              <FcGoogle className="w-6 h-6 " />
              <span>Continue with Google</span>
            </Button>

            <Button
              type="button"
              onClick={(e) => {
                e.preventDefault(); // Prevent default action if needed
                signIn("github"); // Call sign-in function
              }}
              variant="secondary"
              className=" mb-4 w-full rounded-md font-semibold flex items-center justify-center space-x-2"
            >
              <FaGithub className="w-6 h-6 text-black" />
              <span>Continue with Github</span>
            </Button>

            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">
                or SignUp with
              </span>
            </div>
            <div className="grid gap-6 text-secondary-foreground">
              <form onSubmit={handleSubmit(onSubmit)}>
                <div className="grid gap-2">
                  <div className="grid gap-1 py-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      {...register("email")}
                      className={cn(
                        "placeholder:text-muted-foreground text-foreground", // default
                        {
                          "focus-visible:ring-destructive": errors?.email,
                        }
                      )}
                      placeholder="you@example.com"
                    />
                    {errors?.email && (
                      <p className="text-sm text-destructive">
                        {errors.email.message}
                      </p>
                    )}
                  </div>

                  <div className="grid gap-1 py-2 relative">
                    <Label htmlFor="password">Password</Label>
                    <div className="relative">
                      <Input
                        {...register("password")}
                        type={showPassword ? "text" : "password"}
                        className={cn(
                          "placeholder:text-muted-foreground text-foreground", // default
                          {
                            "focus-visible:ring-destructive": errors?.password,
                          }
                        )}
                        placeholder="Password"
                      />
                      <button
                        type="button"
                        className="absolute inset-y-0 right-0 px-3 flex items-center text-sm leading-5"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? (
                          <EyeOff className="h-5 w-5 text-secondary-foreground" />
                        ) : (
                          <Eye className="h-5 w-5 text-secondary-foreground" />
                        )}
                      </button>
                    </div>
                    {errors?.password && (
                      <p className="text-sm text-destructive">
                        {errors.password.message}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center space-x-2 mt-1">
                    <input
                      type="checkbox"
                      id="terms"
                      onChange={(e) => setIsTermsAccepted(e.target.checked)}
                      className="mt-[3px]"
                    />
                    <Link href={`/termsandconditions`}>
                      <Label
                        htmlFor="terms"
                        className="text-sm font-medium  leading-none cursor-pointer text-muted-foreground underline"
                      >
                        Accept Terms and Conditions
                      </Label>
                    </Link>
                  </div>

                  <Button
                    className="bg-gradient-to-br relative group/btn block w-full rounded-md h-10 font-medium"
                    disabled={!isTermsAccepted}
                    variant="default"
                  >
                    <span className="flex items-center justify-center gap-2">
                      {!loading && "Sign up"}
                      {loading && (
                        <>
                          <span>Sign up</span>
                          <Loader2 className="h-4 w-4 spin-animation" />
                        </>
                      )}
                    </span>
                    <BottomGradient />
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </Container>
    </>
  );
};

export default Page;
