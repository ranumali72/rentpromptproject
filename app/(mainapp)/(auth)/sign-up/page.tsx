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
// import { FcGoogle } from "react-icons/fc";
// import { FaGithub } from "react-icons/fa";
import { motion } from "framer-motion";
import Image from "next/image";

const GoogleIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
    />
  </svg>
);

const GithubIcon = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
  </svg>
);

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

  // Referral State
  const [referralCode, setReferralCode] = useState("");
  const [referralStatus, setReferralStatus] = useState<
    "idle" | "valid" | "invalid" | "checking"
  >("idle");
  const [referrerName, setReferrerName] = useState("");
  const [referrerId, setReferrerId] = useState("");

  const router = useRouter();

  // Parse URL for ref code
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get("ref");
    if (ref) {
      setReferralCode(ref);
      validateReferral(ref);
      // Set cookie for OAuth flow
      document.cookie = `referralCode=${ref}; path=/; max-age=604800`; // 7 days
    }
  }, []);

  const validateReferral = async (code: string) => {
    if (!code) {
      setReferralStatus("idle");
      setReferrerName("");
      setReferrerId("");
      return;
    }
    setReferralStatus("checking");
    try {
      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/check-referral-code?code=${code}`,
      );
      if (res.data.isValid) {
        setReferralStatus("valid");
        setReferrerName(res.data.referrerName);
        setReferrerId(res.data.referrerId);
        document.cookie = `referralCode=${code}; path=/; max-age=604800`; // Set cookie for OAuth
        // toast.success(`Referral applied: ${res.data.referrerName}`);
      } else {
        setReferralStatus("invalid");
        setReferrerName("");
        setReferrerId("");
        document.cookie = `referralCode=; path=/; max-age=0`; // Clear cookie
        // toast.error("Invalid referral code");
      }
    } catch (e) {
      console.error(e);
      setReferralStatus("invalid");
      document.cookie = `referralCode=; path=/; max-age=0`; // Clear cookie
    }
  };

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
    const alphanumeric = "abcdefghijklmnopqrstuvwxyz0123456789";
    const suffix = Array.from(
      { length: 4 },
      () => alphanumeric[Math.floor(Math.random() * alphanumeric.length)],
    ).join("");
    const nameFromEmail = `${email.split("@")[0]}-${suffix}`; // Ensure uniqueness with short alphanumeric suffix
    try {
      const { data }: { data: CustomEndPointResponse } = await axios.post(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users`,
        {
          email,
          password,
          user_name: nameFromEmail,
          role: "user",
          referredBy: referrerId || undefined, // Send if valid
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      );
      if (data.success === false) {
        setLoading(false);
        toast.error(data.message);
        return;
      }

      // 2. Create admin user in Dify using the /setup API
      try {
        const difySetupReq = await fetch(
          `${process.env.NEXT_PUBLIC_API_PREFIX}/setup`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              name: nameFromEmail,
              email: email,
              password: password,
            }),
          },
        );

        const difyData = await difySetupReq.json();

        if (!difySetupReq.ok) {
          console.error("Dify setup failed:", difyData);
          // Continue with normal flow even if Dify setup fails
        }
      } catch (difyErr) {
        console.error("Error setting up Dify:", difyErr);
        // Continue with normal flow even if Dify setup fails
      }

      // 3. Auto-login the user
      const loginResponse = await axios.post("/api/auth/login", {
        email,
        password,
      });

      if (loginResponse.data.success) {
        toast.success(
          "Account created! Verify your email to receive 25 credits.",
          {
            duration: 5000,
          },
        );

        // Redirect to onboarding
        window.location.replace("/onboarding/welcome");
      } else {
        // Fallback if auto-login fails
        toast.success(`Verification email sent to ${email}.`);
        router.push("/sign-in");
      }

      setLoading(false);
    } catch (e: any) {
      setLoading(false);
      console.error("Error creating user:", e.response?.data || e.message);
      toast.error(
        e.response?.data.errors[0].data.errors[0].message ||
          "Something went wrong. Please try again.",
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
            <p className="text-md md:text-2xl font-bold mb-5">
              ✨Sign up now! Verify email to get 25
              <Image
                src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                alt="Coin"
                width={25}
                height={26}
                className="inline mb-1"
              />{" "}
              credits!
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
              <GoogleIcon />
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
              <GithubIcon />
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
                        },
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
                          },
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

                  {/* Referral Code Logic */}
                  <div className="space-y-2">
                    {/* 1. Header / Toggle Link */}
                    <div className="flex items-center justify-start gap-1">
                      <Label>Referral Code</Label>
                      {referralStatus === "idle" && !referralCode && (
                        <span
                          onClick={() => setReferralStatus("idle")} // keeps it idle, just focus intention
                          className="text-xs text-muted-foreground cursor-pointer hover:underline"
                        >
                          (Optional)
                        </span>
                      )}
                    </div>

                    {/* 2. Success State (Smart Field) */}
                    {referralStatus === "valid" ? (
                      <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-3 flex items-center justify-between group">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0">
                            <span className="text-emerald-500 font-bold">
                              ✓
                            </span>
                          </div>
                          <div className="text-sm">
                            <p className="text-emerald-500 font-semibold">
                              Referral Applied
                            </p>
                            <p className="text-muted-foreground text-xs">
                              Code{" "}
                              <span className="font-mono text-foreground font-bold">
                                {referralCode}
                              </span>
                            </p>
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="text-muted-foreground hover:text-destructive h-8 px-2"
                          onClick={() => {
                            setReferralStatus("idle");
                            setReferralCode("");
                            setReferrerId("");
                            setReferrerName("");
                            document.cookie = `referralCode=; path=/; max-age=0`;
                          }}
                        >
                          Change
                        </Button>
                      </div>
                    ) : (
                      /* 3. Input State (Idle / Invalid / Checking) */
                      <div className="flex gap-2">
                        <Input
                          placeholder="Enter code"
                          value={referralCode}
                          onChange={(e) => setReferralCode(e.target.value)}
                          disabled={referralStatus === "checking"}
                          className={cn(
                            referralStatus === "invalid" &&
                              "border-destructive focus-visible:ring-destructive",
                          )}
                        />
                        <Button
                          type="button"
                          variant="secondary"
                          disabled={
                            !referralCode || referralStatus === "checking"
                          }
                          onClick={() => validateReferral(referralCode)}
                        >
                          {referralStatus === "checking" ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            "Apply"
                          )}
                        </Button>
                      </div>
                    )}

                    {/* 4. Feedback Messages */}
                    {referralStatus === "invalid" && (
                      <p className="text-xs text-destructive mt-1">
                        Invalid referral code. Please check and try again.
                      </p>
                    )}
                    {referralStatus === "valid" && referrerName && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Referred by:{" "}
                        <span className="font-semibold text-foreground">
                          {referrerName}
                        </span>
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
