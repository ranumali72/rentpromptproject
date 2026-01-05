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
import { useRouter, useSearchParams } from "next/navigation";
import axios from "axios";
import React, { useEffect, useRef, useState, Suspense } from "react";
import Container from "@/components/ui/container";
import { User } from "@/server/payload-types";
import { signIn } from "next-auth/react";
import { motion } from "framer-motion";


const GoogleIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
  </svg>
);

const GithubIcon = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
  </svg>
);

// Cutoff date for onboarding - users created on/after this date will see onboarding
const ONBOARDING_CUTOFF_DATE = new Date('2025-12-19T00:00:00');

const shouldShowOnboarding = (user: User): boolean => {
  return !(user.onboardingCompleted === true);
};

const SignInContent = () => {
  const searchParams = useSearchParams();
  const isSeller = searchParams.get("as") === "seller";
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const redirectTo = searchParams.get("from") || "/";
  const encodedCredentials = searchParams.get("credentials");
  const authError = searchParams.get("error");
  const errorEmail = searchParams.get("email");
  const hasRun = useRef(false);

  // Check Session on mount
  useEffect(() => {
    const checkUser = async () => {
      try {
        const { data } = await axios.get(
            `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/me`,
            { withCredentials: true }
        );
        if (data?.user) {
             toast.success("You are already signed in");
             const destination = (!redirectTo || redirectTo.includes('/sign-in')) ? '/' : redirectTo;
             window.location.replace(destination);
        }
      } catch (error) {
        // Not logged in, stay here
      }
    };
    checkUser();
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors, touchedFields },
    setValue,
  } = useForm<TAuthCredentialsValidator>({
    resolver: zodResolver(AuthCredentialsValidator),
  });

  // Handle Auth Errors
  useEffect(() => {
    if (errorEmail) {
      setValue("email", errorEmail);
    }
    
    // Add small timeout to ensure UI is ready
    const timer = setTimeout(() => {
      if (authError === 'email_account') {
        toast.error(
          `This email is registered with password. Please enter your password to login.`,
          { duration: 5000 }
        );
      } else if (authError === 'use_google') {
        toast.error(
          `This email is registered with Google. Please login with google.`,
          { duration: 5000 }
        );
      } else if (authError && authError.startsWith('use_')) {
        const provider = authError.replace('use_', '');
        toast.error(
          `This email is registered with ${provider}. Please login with ${provider}.`,
          { duration: 5000 }
        );
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [authError, errorEmail, setValue]);

  // Handle OAuth callback with migration logic
  useEffect(() => {
    if (encodedCredentials && !hasRun.current) {
      const credentials = JSON.parse(decodeURIComponent(encodedCredentials));
      
      const email = credentials?.email;
      const providerId = credentials?.providerId;
      const provider = credentials?.provider;
      const userId = credentials?.id;
      const isNewUser = credentials?.newUser;

      if (email && providerId) {
        handleOAuthSubmit(email, providerId, userId, provider, isNewUser);
        hasRun.current = true;
      }
    }
  }, [encodedCredentials]);

  const handleOAuthSubmit = async (
    email: string,
    providerId: string,
    userId: string,
    provider: string,
    isNewUser: boolean
  ) => {
    setIsLoading(true);

    try {
      // Try login with providerId first
      let res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          email, 
          password: providerId
        }),
      });

      let data = await res.json();

      // If providerId fails, try legacy password (for migration)
      if (!res.ok) {
        console.log('⚠️  ProviderId failed, trying legacy password...');
        
        const LEGACY_PASSWORD = 'R8f$2nZx&9pQ@6jT!mD';
        
        res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ 
            email, 
            password: LEGACY_PASSWORD
          }),
        });

        data = await res.json();

        if (res.ok) {
          console.log('✅ Legacy password worked - migrating user...');
          
          // Migrate user to new password system
          try {
            const token = data.token;
            
            // Update Payload CMS password
            const updateRes = await fetch(
              `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/${data.data.id}`,
              {
                method: 'PATCH',
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({
                  password: providerId,
                }),
              }
            );

            // Update Dify password
            const resetPass = await fetch(
              `${process.env.NEXT_PUBLIC_API_PREFIX}/account/password`,
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  email: email,
                  new_password: providerId,
                  repeat_new_password: providerId,
                }),
              }
            );

            if (updateRes.ok) {
              console.log(`✅ Successfully migrated ${email} to new password system`);
            } else {
              console.error('⚠️  Migration failed, but login successful');
            }
          } catch (migrationError) {
            console.error('Migration error:', migrationError);
          }
        } else {
          toast.error("Email or password is incorrect");
          setIsLoading(false);
          return;
        }
      } else {
        console.log('✅ Login successful with providerId (already migrated)');
      }

      if (!res.ok) {
        toast.error(data?.message || "Authentication failed");
        setIsLoading(false);
        return;
      }


      const userData = data.user || data.data;
      setUser(userData);

      // Check if user should see onboarding based on creation date
      if (shouldShowOnboarding(userData)) {
        toast.success('Welcome! Let\'s set up your profile.');
        setTimeout(() => {
          window.location.replace('/onboarding/welcome');
        }, 500);
      } else {
        toast.success('Signed in Successfully');
        setTimeout(() => {
          window.location.replace(redirectTo);
        }, 500);
      }

    } catch (err) {
      console.error("OAuth login error:", err);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = async ({ email, password }: TAuthCredentialsValidator) => {
    setIsLoading(true);
    try {
      const { data }: { data: CustomEndPointResponse } = await axios.post(
        `/api/auth/login`,
        { email, password }
      );
      if (data.success === false) {
        setIsLoading(false);
        toast.error(data.message);
        return;
      }
      const userData = data?.data;
      setUser(userData);

      // Check if user should see onboarding based on creation date
      if (shouldShowOnboarding(userData)) {
        setIsLoading(false);
        toast.success('Welcome! Let\'s set up your profile.');
        window.location.replace('/onboarding/welcome');
      } else {
        setIsLoading(false);
        toast.success("Signed in Successfully");
        window.location.replace(redirectTo);
      }
    } catch (e: any) {
      setIsLoading(false);
      toast.error(e.response?.data?.errors?.[0]?.message || "Invalid email or password");
      setValue("email", "");
      setValue("password", "");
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

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.3,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: "spring", stiffness: 100 },
    },
  };

  return (
    <React.Fragment>
      <Container>
        <motion.div
          className="container md:w-11/12 mx-auto relative flex pt-20 md:mt-10 flex-col gap-10 md:gap-2  md:flex-row items-center justify-start lg:px-0"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Left section: Logo and Heading */}
          <motion.div
            className="mx-auto w-full md:w-1/2 flex flex-col justify-start space-y-6 sm:w-[350px] md:text-left md:items-start"
            variants={itemVariants}
          >
            <motion.div className="flex flex-col items-center md:items-center md:justify-start space-y-2 text-center">
              <motion.div
                className="h-20 md:h-32 w-20 md:w-32"
                initial={{ scale: 0 }}
                animate={{ scale: 1, transition: { duration: 0.5 } }}
              >
                <Icons.logo className="fill-muted-foreground" />
              </motion.div>
              <motion.h1 className="text-2xl md:text-5xl font-semibold tracking-tight pt-8 pb-5 text-secondary-foreground" variants={itemVariants}>
                Sign in to your {isSeller ? "seller" : ""} account
              </motion.h1>
              <motion.div variants={itemVariants} className="text-muted-foreground">
                Don&apos;t have an account?
                <ArrowRight className="h-4 w-4 inline" />
                <Link prefetch={true} href="/sign-up" >
                  <Button variant="default" className="ml-2">
                    Sign Up
                  </Button>
                </Link>
              </motion.div>
            </motion.div>
          </motion.div>

          {/* Right section: Form */}
          <motion.div className="mx-auto md:w-1/2 flex flex-col justify-center space-y-6 w-full sm:w-[350px]" variants={itemVariants}>
            <motion.div variants={itemVariants}>
              <Button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  signIn("google");
                }}
                variant="secondary"
                className=" w-full font-semibold flex items-center justify-center space-x-2"
              >
                <GoogleIcon />
                <span>Continue with Google</span>
              </Button>
            </motion.div>

            <motion.div variants={itemVariants}>
              <Button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  signIn("github");
                }}
                variant="secondary"
                className=" w-full  font-semibold flex items-center justify-center space-x-2"
              >
                <GithubIcon  />
                <span className="">Continue with Github</span>
              </Button>
            </motion.div>

            <motion.div className="relative flex justify-center text-xs uppercase" variants={itemVariants}>
              <span className="bg-background px-2 text-muted-foreground">or Login with</span>
            </motion.div>

            <motion.div className="grid gap-6" variants={itemVariants}>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSubmit(onSubmit)();
                }}
              >
                <motion.div className="grid gap-2" variants={itemVariants}>
                  <motion.div className="grid gap-1 pb-2" variants={itemVariants}>
                    <Label htmlFor="email" className="text-secondary-foreground">Email</Label>
                    <Input
                      {...register("email")}
                      className={cn(
                        "placeholder:text-muted-foreground text-foreground",
                        { "focus-visible:ring-destructive ": errors?.email }
                      )}
                      placeholder="you@example.com"
                    />
                    {errors?.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
                  </motion.div>

                  <motion.div className="grid gap-1 py-2 relative" variants={itemVariants}>
                    <Label htmlFor="password" className="text-secondary-foreground">Password</Label>
                    <div className="relative">
                      <Input
                        {...register("password")}
                        type={showPassword ? "text" : "password"}
                        className={cn(
                          "placeholder:text-muted-foreground text-foreground",
                          { "focus-visible:ring-destructive": errors?.password })}
                        placeholder="Password"
                      />
                      <button
                        type="button"
                        className="absolute inset-y-0 right-0 px-3 flex items-center text-sm leading-5"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <EyeOff className="h-5 w-5 text-secondary-foreground" /> : <Eye className="h-5 w-5 text-secondary-foreground" />}
                      </button>
                    </div>
                    {touchedFields.password && errors?.password && <p className="text-sm text-red-500">{errors.password.message}</p>}
                  </motion.div>
                  <div className="text-right">
                    <Link prefetch={true} href="/forgot-password" className="text-sm text-muted-foreground hover:underline">
                      Forgot Password?
                    </Link>
                  </div>
                </motion.div>

                <Button
                  className={cn("flex bg-gradient-to-br relative group/btn w-full  h-10 font-medium")}
                  disabled={isLoading}
                  variant="default"
                >
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 spin-animation" />}
                  Sign in
                  <BottomGradient />
                </Button>
              </form>
            </motion.div>
          </motion.div>
        </motion.div>

      </Container>
    </React.Fragment>
  );
};
const Page = () => (
  <Suspense fallback={<div className="flex h-screen w-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}>
    <SignInContent />
  </Suspense>
);

export default Page;
