"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import { Icons } from "@/components/Icons";
import { toast } from "sonner";
import { Loader2, Eye, EyeOff, ArrowLeft, Mail, X, CheckCircle2 } from "lucide-react";
import { signIn } from "next-auth/react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useUser } from "@/app/context/UserContext";
import { useAuth } from "@/app/context/AuthContext";
import axios from "axios";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AuthCredentialsValidator,
  TAuthCredentialsValidator,
} from "@/lib/validators/account-credentials-validator.ts";
import { ForgotPasswordValidator, TForgotPasswordValidator } from "@/lib/validators/forgot-password-validator";
import { persistAuthFormSnapshot } from "@/lib/authFormPersistence";

// ─────────────────────────────────────────────
// Slide data (shared with AuthSplitShell)
// ─────────────────────────────────────────────
const MODAL_SLIDES = [
  {
    id: 0,
    label: "Community",
    title: "Community",
    subtitle: "Collab and Earn Rewards",
    image: "https://assets.rentprompts.com/Celestial%20Laptop%20Mockup-344f611a4b7c.webp",
    badge: "✦ Community",
  },
  {
    id: 1,
    label: "Marketplace",
    title: "Marketplace",
    subtitle: "Discover premium AI apps, agents and assets at one place",
    image: "https://assets.rentprompts.com/Celestial%20Laptop%20Mockup%20(1)-3d1e79a9d92e.webp",
    badge: "⊞ Marketplace",
  },
  {
    id: 2,
    label: "Generate",
    title: "Generate",
    subtitle: "Unlimited access to all AI models without any subscriptions",
    image: "https://assets.rentprompts.com/Celestial%20Laptop%20Mockup%20(2)-4b4618ed24f1.webp",
    badge: "◈ AI Engine",
  },
  {
    id: 3,
    label: "Latest Release",
    title: "Latest Release",
    subtitle: "GPT Image 2 is now available!",
    image: "https://assets.rentprompts.com/ChatGPT%20Image%20Apr%2029%202026%20from%20macOS%20tips-53c8aefef937.webp",
    badge: "▲ New Feature",
  },
];
const SLIDE_DURATION = 5000;

// ─────────────────────────────────────────────
// Context
// ─────────────────────────────────────────────
type AuthModalView = "welcome" | "signin-email" | "signup-email" | "forgot-password";

interface AuthModalContextType {
  isOpen: boolean;
  openModal: (defaultView?: "signin" | "signup", onLoginSuccess?: () => void) => void;
  closeModal: () => void;
}

const AuthModalContext = createContext<AuthModalContextType>({
  isOpen: false,
  openModal: () => {},
  closeModal: () => {},
});

export const useAuthModal = () => useContext(AuthModalContext);

// ─────────────────────────────────────────────
// Inline icons
// ─────────────────────────────────────────────
const GoogleIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
  </svg>
);

const GithubIcon = () => (
  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
  </svg>
);

// ─────────────────────────────────────────────
// Modal inner content
// ─────────────────────────────────────────────
function AuthModalContent({
  initialSignup,
  onClose,
  onLoginSuccess,
}: {
  initialSignup: boolean;
  onClose: () => void;
  onLoginSuccess?: () => void;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  
  // Determine current URL to return to after auth
  const isAuthPage = pathname === "/sign-in" || pathname === "/sign-up";
  const currentUrl = isAuthPage 
    ? "/" 
    : pathname + (searchParams?.toString() ? `?${searchParams.toString()}` : "");

  const { refreshUser, setUser } = useUser();
  const { setToken } = useAuth();
  const [view, setView] = useState<AuthModalView>("welcome");
  const [isSignup, setIsSignup] = useState(initialSignup);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingOAuth, setIsLoadingOAuth] = useState<"google" | "github" | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [forgotEmailSent, setForgotEmailSent] = useState(false);
  const [lockoutError, setLockoutError] = useState<{ type: string; email: string } | null>(null);
  const [isTermsAccepted, setIsTermsAccepted] = useState(false);
  const [referralCode, setReferralCode] = useState("");
  const [referralStatus, setReferralStatus] = useState<"idle" | "valid" | "invalid" | "checking">("idle");
  const [referrerName, setReferrerName] = useState("");
  const [referrerId, setReferrerId] = useState("");

  // Slideshow
  const [activeSlide, setActiveSlide] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const goToSlide = useCallback(
    (index: number) => {
      if (index === activeSlide) return;
      setIsTransitioning(true);
      setTimeout(() => {
        setActiveSlide(index);
        setIsTransitioning(false);
      }, 350);
    },
    [activeSlide]
  );

  useEffect(() => {
    const timer = setInterval(() => {
      goToSlide((activeSlide + 1) % MODAL_SLIDES.length);
    }, SLIDE_DURATION);
    return () => clearInterval(timer);
  }, [activeSlide, goToSlide]);

  useEffect(() => {
    if (view === "signup-email") {
      router.prefetch(`/onboarding/welcome?from=${encodeURIComponent(currentUrl)}`);
    }
  }, [view, router, currentUrl]);


  const slide = MODAL_SLIDES[activeSlide];

  // Sign in form
  const {
    register: registerSignIn,
    handleSubmit: handleSignIn,
    formState: { errors: signInErrors },
    setValue: setSignInValue,
  } = useForm<TAuthCredentialsValidator>({
    resolver: zodResolver(AuthCredentialsValidator),
  });

  // Sign up form
  const {
    register: registerSignUp,
    handleSubmit: handleSignUp,
    formState: { errors: signUpErrors },
  } = useForm<TAuthCredentialsValidator>({
    resolver: zodResolver(AuthCredentialsValidator),
  });

  const {
    register: registerForgot,
    handleSubmit: handleForgot,
    formState: { errors: forgotErrors },
  } = useForm<TForgotPasswordValidator>({
    resolver: zodResolver(ForgotPasswordValidator),
  });

  // Handle OAuth lockout errors
  useEffect(() => {
    const error = searchParams?.get("error");
    const email = searchParams?.get("email");
    if (error && email) {
      setLockoutError({ type: error, email });
      if (error === "email_account") {
        setView("signin-email");
        setSignInValue("email", email);
      }
    }
  }, [searchParams, setSignInValue]);

  // Auto-apply referral code from URL ?ref= param
  useEffect(() => {
    const ref = searchParams?.get("ref");
    if (ref) {
      setReferralCode(ref);
      validateReferral(ref);
      document.cookie = `referralCode=${ref}; path=/; max-age=604800`;
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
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
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/check-referral-code?code=${code}`
      );
      if (res.data.isValid) {
        setReferralStatus("valid");
        setReferrerName(res.data.referrerName);
        setReferrerId(res.data.referrerId);
        document.cookie = `referralCode=${code}; path=/; max-age=604800`;
      } else {
        setReferralStatus("invalid");
        setReferrerName("");
        setReferrerId("");
        document.cookie = `referralCode=; path=/; max-age=0`;
      }
    } catch {
      setReferralStatus("invalid");
      document.cookie = `referralCode=; path=/; max-age=0`;
    }
  };

  const onSignIn = async ({ email, password }: TAuthCredentialsValidator) => {
    setIsLoading(true);
    try {
      const response = await axios.post(`/api/auth/login`, { email, password });
      const data = response.data;
      if (data.success === false) {
        toast.error(data.message);
        setIsLoading(false);
        return;
      }
      // Update token directly to mark user as authenticated
      if (data.token) {
        setToken(data.token);
        localStorage.setItem("token", data.token);
      }
      
      // Update user directly to populate the UI (fallback to refresh)
      if (data.data) {
        setUser(data.data);
      } else {
        await refreshUser();
      }

      // Close modal first so user sees their page immediately
      onClose();
      toast.success("Signed in successfully");
      
      // Execute post-login action if provided
      if (onLoginSuccess) {
        onLoginSuccess();
      }

    } catch (e: any) {
      toast.error(e.response?.data?.errors?.[0]?.message || "Invalid email or password");
      setSignInValue("password", "");
    } finally {
      setIsLoading(false);
    }
  };

  const onSignUp = async ({ email, password }: TAuthCredentialsValidator) => {
    setIsLoading(true);
    const nameFromEmail = `${email.split("@")[0]}-${Date.now()}`;
    try {
      const signupRes = await axios.post(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users`,
        { email, password, user_name: nameFromEmail, role: "user", referredBy: referrerId || undefined },
        { headers: { "Content-Type": "application/json" } }
      );
      const signupData = signupRes.data;

      // Payload v3 returns { errors: [...] } on failure (not success: false)
      if (signupData?.errors?.length > 0) {
        toast.error(signupData.errors[0]?.message || "Sign up failed.");
        setIsLoading(false);
        return;
      }

      try {
        await fetch(`${process.env.NEXT_PUBLIC_API_PREFIX}/setup`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: nameFromEmail, email, password }),
        });
      } catch (difyErr) {
        console.error("Error setting up Dify:", difyErr);
      }

      // Log the user in via the Next.js proxy (sets the HttpOnly cookie)
      const loginResponse = await axios.post('/api/auth/login', { email, password });
      const loginData = loginResponse.data;

      if (loginData.success) {
        // Persist token in localStorage (for non-cookie paths)
        if (loginData.token) {
          setToken(loginData.token);
          localStorage.setItem("token", loginData.token);
        }
        // Immediately hydrate UserContext so the profile box shows up
        if (loginData.data) {
          setUser(loginData.data);
        } else {
          await refreshUser();
        }

        toast.success("Account created! Verify your email to receive 10 credits.", { duration: 5000 });
        onClose();

        // Execute post-login action if provided
        if (onLoginSuccess) {
          onLoginSuccess();
        }

        router.push(`/onboarding/welcome?from=${encodeURIComponent(currentUrl)}`);
      } else {
        toast.error(loginData.message || "Account created but sign-in failed. Please sign in.");
      }
    } catch (e: any) {
      const errMsg =
        e.response?.data?.errors?.[0]?.message ||
        e.response?.data?.message ||
        "Something went wrong. Please try again.";
      toast.error(errMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const onForgotPassword = async ({ email }: TForgotPasswordValidator) => {
    setIsLoading(true);
    try {
      const { data } = await axios.post(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/forgot-password?depth=0`,
        { email }
      );
      if (data?.message === "Success") {
        setForgotEmailSent(true);
      } else {
        toast.error("Failed to send reset email. Please try again.");
      }
    } catch {
      toast.error("Email is incorrect. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // Helper: which title/subtitle to show
  const headingMap: Record<AuthModalView, { title: string; subtitle: string }> = {
    welcome: {
      title: isSignup ? "Create an account" : "Welcome back",
      subtitle: isSignup
        ? "Sign up and generate for free"
        : "Sign in and continue creating",
    },
    "signin-email": { title: "Sign in", subtitle: "Enter your credentials below" },
    "signup-email": { title: "Create an account", subtitle: "Fill in your details to get started" },
    "forgot-password": { title: "Forgot password?", subtitle: "We'll send you reset instructions" },
  };

  const { title, subtitle } = headingMap[view];

  return (
    <div className="relative flex h-full min-h-[520px]">
      {/* Close button — bare X on mobile, styled circle on desktop */}
      <button
        type="button"
        onClick={onClose}
        className="absolute right-4 top-4 z-50 p-1 text-muted-foreground transition-colors hover:text-foreground sm:right-3 sm:top-3"
        aria-label="Close"
      >
        <X className="h-6 w-6" />
      </button>
      {/* ── LEFT ── */}
      <div className="flex w-full flex-col justify-between p-6 sm:flex-[1] sm:shrink-0">
        {/* Logo + Heading */}
        <div>
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="mb-4 flex items-center justify-center">
              <Icons.logo className="h-10 w-10 text-foreground fill-current drop-shadow-[0_0_12px_rgba(255,255,255,0.2)]" />
            </div>
            <h2 className="text-[22px] font-semibold leading-tight tracking-[-0.01em] text-foreground">
              {title}
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>
          </div>

          {/* Lockout Alert */}
          {lockoutError && (
            <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/10 p-4 text-amber-200/90 shadow-sm animate-in fade-in slide-in-from-top-2 duration-300">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
              <div className="flex-1 text-xs leading-relaxed">
                <p className="font-semibold text-amber-500 mb-0.5">Authentication Conflict</p>
                {lockoutError.type === 'email_account' ? (
                  <p>The email <span className="font-medium text-foreground">{lockoutError.email}</span> is registered with a password. Please sign in using your credentials.</p>
                ) : (
                  <p>This account is linked with <span className="font-medium capitalize text-foreground">{lockoutError.type.replace('use_', '')}</span>. Please use that to continue.</p>
                )}
              </div>
              <button 
                onClick={() => setLockoutError(null)}
                className="hover:text-amber-400 transition-colors"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* ── WELCOME view ── */}
          {view === "welcome" && (
            <div className="space-y-2.5">
              {isSignup && (
                <p className="text-center text-sm font-medium leading-6 text-muted-foreground flex items-center justify-center gap-1">
                  Sign up now. Verify email to get 10{" "}
                  <Image
                    src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                    alt="Credits"
                    width={16}
                    height={16}
                    className="inline -mt-0.5"
                  />{" "}
                  credits.
                </p>
              )}
              <Button
                type="button"
                onClick={() => {
                  persistAuthFormSnapshot();
                  setIsLoadingOAuth("google");
                  signIn("google", { callbackUrl: currentUrl });
                }}
                disabled={isLoading || isLoadingOAuth !== null}
                variant="secondary"
                className="h-10 w-full rounded-lg border border-border/70 bg-card/40 font-medium text-sm text-foreground hover:bg-accent/60 flex items-center justify-center gap-2.5"
              >
                {isLoadingOAuth === "google" ? <Loader2 className="w-4 h-4 animate-spin" /> : <GoogleIcon />}
                Continue with Google
              </Button>

              <Button
                type="button"
                onClick={() => {
                  persistAuthFormSnapshot();
                  setIsLoadingOAuth("github");
                  signIn("github", { callbackUrl: currentUrl });
                }}
                disabled={isLoading || isLoadingOAuth !== null}
                variant="secondary"
                className="h-10 w-full rounded-lg border border-border/70 bg-card/40 font-medium text-sm text-foreground hover:bg-accent/60 flex items-center justify-center gap-2.5"
              >
                {isLoadingOAuth === "github" ? <Loader2 className="w-4 h-4 animate-spin" /> : <GithubIcon />}
                Continue with GitHub
              </Button>

              <div className="relative flex items-center py-1">
                <span className="absolute inset-x-0 top-1/2 h-px bg-border" />
                <span className="relative mx-auto bg-background px-3 text-[11px] text-muted-foreground uppercase tracking-wide">or</span>
              </div>

              <Button
                type="button"
                onClick={() => setView(isSignup ? "signup-email" : "signin-email")}
                variant="secondary"
                className="h-10 w-full rounded-lg border border-border/70 bg-card/40 font-medium text-sm text-foreground hover:bg-accent/60 flex items-center justify-center gap-2.5"
              >
                <Mail className="w-4 h-4" />
                Continue with Email
              </Button>

              {/* Switch mode */}
              <p className="pt-1 text-center text-[13px] text-muted-foreground">
                {isSignup ? "Already have an account? " : "Don't have an account? "}
                <button
                  type="button"
                  onClick={() => { setIsSignup(!isSignup); setView("welcome"); }}
                  className="font-semibold text-foreground hover:text-foreground/80 transition-colors"
                >
                  {isSignup ? "Sign in" : "Sign up"}
                </button>
              </p>
            </div>
          )}

          {/* ── SIGN IN EMAIL view ── */}
          {view === "signin-email" && (
            <form onSubmit={handleSignIn(onSignIn)} className="space-y-3">
              <div className="grid gap-1">
                <Label htmlFor="modal-signin-email" className="text-sm">Email</Label>
                <Input
                  id="modal-signin-email"
                  {...registerSignIn("email")}
                  type="email"
                  placeholder="you@example.com"
                  autoFocus
                  disabled={isLoading}
                  className={cn("h-10 border-border/70 bg-background/90 text-foreground placeholder:text-muted-foreground text-sm", { "focus-visible:ring-destructive": signInErrors?.email })}
                />
                {signInErrors?.email && <p className="text-xs text-destructive">{signInErrors.email.message}</p>}
              </div>

              <div className="grid gap-1">
                <div className="flex items-center justify-between">
                  <Label htmlFor="modal-signin-password" className="text-sm">Password</Label>
                  <button type="button" onClick={() => setView("forgot-password")} className="text-xs text-muted-foreground hover:text-primary transition-colors">
                    Forgot?
                  </button>
                </div>
                <div className="relative">
                  <Input
                    id="modal-signin-password"
                    {...registerSignIn("password")}
                    type={showPassword ? "text" : "password"}
                    placeholder="Password"
                    disabled={isLoading}
                    className={cn("h-10 border-border/70 bg-background/90 pr-10 text-foreground placeholder:text-muted-foreground text-sm", { "focus-visible:ring-destructive": signInErrors?.password })}
                  />
                  <button type="button" className="absolute inset-y-0 right-0 px-3 flex items-center text-muted-foreground hover:text-foreground" onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <Button disabled={isLoading} className="h-10 w-full rounded-lg border border-primary/40 !bg-primary font-semibold !text-primary-foreground hover:!bg-primary/90">
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Sign in
              </Button>

              <div className="flex items-center justify-between pt-1">
                <button type="button" onClick={() => setView("welcome")} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
                  <ArrowLeft className="h-3.5 w-3.5" /> Back
                </button>
                <p className="text-[13px] text-muted-foreground">
                  Don&apos;t have an account?{" "}
                  <button
                    type="button"
                    onClick={() => { setIsSignup(true); setView("signup-email"); }}
                    className="font-semibold text-foreground hover:text-foreground/80 transition-colors"
                  >
                    Sign up
                  </button>
                </p>
              </div>
            </form>
          )}

          {/* ── SIGN UP EMAIL view ── */}
          {view === "signup-email" && (
            <form onSubmit={handleSignUp(onSignUp)} className="space-y-3">
              <div className="grid gap-1">
                <Label htmlFor="modal-signup-email" className="text-sm">Email</Label>
                <Input
                  id="modal-signup-email"
                  {...registerSignUp("email")}
                  type="email"
                  placeholder="you@example.com"
                  autoFocus
                  disabled={isLoading}
                  className={cn("h-10 border-border/70 bg-background/90 text-foreground placeholder:text-muted-foreground text-sm", { "focus-visible:ring-destructive": signUpErrors?.email })}
                />
                {signUpErrors?.email && <p className="text-xs text-destructive">{signUpErrors.email.message}</p>}
              </div>

              <div className="grid gap-1">
                <Label htmlFor="modal-signup-password" className="text-sm">Password</Label>
                <div className="relative">
                  <Input
                    id="modal-signup-password"
                    {...registerSignUp("password")}
                    type={showPassword ? "text" : "password"}
                    placeholder="Password"
                    disabled={isLoading}
                    className={cn("h-10 border-border/70 bg-background/90 pr-10 text-foreground placeholder:text-muted-foreground text-sm", { "focus-visible:ring-destructive": signUpErrors?.password })}
                  />
                  <button type="button" className="absolute inset-y-0 right-0 px-3 flex items-center text-muted-foreground hover:text-foreground" onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {signUpErrors?.password && <p className="text-xs text-destructive">{signUpErrors.password.message}</p>}
              </div>

              {/* Referral Code */}
              <div className="space-y-1.5">
                <div className="flex items-center gap-1">
                  <Label className="text-sm">Referral Code</Label>
                  {referralStatus === "idle" && !referralCode && (
                    <span className="text-xs text-muted-foreground">(Optional)</span>
                  )}
                </div>
                {referralStatus === "valid" ? (
                  <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-7 w-7 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0">
                        <span className="text-emerald-500 font-bold text-sm">✓</span>
                      </div>
                      <div className="text-sm">
                        <p className="text-emerald-500 font-semibold text-xs">Referral Applied</p>
                        <p className="text-muted-foreground text-xs">
                          Code <span className="font-mono text-foreground font-bold">{referralCode}</span>
                        </p>
                      </div>
                    </div>
                    <Button
                      type="button" variant="ghost" size="sm"
                      className="text-muted-foreground hover:text-destructive h-7 px-2 text-xs"
                      onClick={() => { setReferralStatus("idle"); setReferralCode(""); setReferrerId(""); setReferrerName(""); document.cookie = `referralCode=; path=/; max-age=0`; }}
                    >
                      Change
                    </Button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <Input
                      placeholder="Enter code"
                      value={referralCode}
                      onChange={(e) => setReferralCode(e.target.value)}
                      disabled={referralStatus === "checking"}
                      className={cn(
                        "h-10 border-border/70 bg-background/90 text-foreground placeholder:text-muted-foreground text-sm",
                        referralStatus === "invalid" && "border-destructive focus-visible:ring-destructive"
                      )}
                    />
                    <Button
                      type="button" variant="secondary"
                      className="h-10 rounded-lg border border-border/70 bg-secondary text-secondary-foreground hover:bg-accent/80 shrink-0"
                      disabled={!referralCode || referralStatus === "checking"}
                      onClick={() => validateReferral(referralCode)}
                    >
                      {referralStatus === "checking" ? <Loader2 className="h-4 w-4 animate-spin" /> : "Apply"}
                    </Button>
                  </div>
                )}
                {referralStatus === "invalid" && (
                  <p className="text-xs text-destructive">Invalid referral code. Please check and try again.</p>
                )}
                {referralStatus === "valid" && referrerName && (
                  <p className="text-xs text-muted-foreground">Referred by: <span className="font-semibold text-foreground">{referrerName}</span></p>
                )}
              </div>

              {/* Terms */}
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="modal-terms-signup"
                  onChange={(e) => setIsTermsAccepted(e.target.checked)}
                  className="mt-px rounded"
                />
                <Link href="/termsandconditions" onClick={onClose}>
                  <Label htmlFor="modal-terms-signup" className="cursor-pointer text-sm font-medium text-muted-foreground underline underline-offset-4 transition-colors hover:text-primary">
                    Accept Terms and Conditions
                  </Label>
                </Link>
              </div>

              <Button disabled={!isTermsAccepted || isLoading} className="h-10 w-full rounded-lg border border-primary/40 !bg-primary font-semibold !text-primary-foreground hover:!bg-primary/90">
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Create account
              </Button>

              <div className="flex items-center justify-between pt-1">
                <button type="button" onClick={() => setView("welcome")} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
                  <ArrowLeft className="h-3.5 w-3.5" /> Back
                </button>
                <p className="text-[13px] text-muted-foreground">
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={() => { setIsSignup(false); setView("signin-email"); }}
                    className="font-semibold text-foreground hover:text-foreground/80 transition-colors"
                  >
                    Sign in
                  </button>
                </p>
              </div>
            </form>
          )}

          {/* ── FORGOT PASSWORD view ── */}
          {view === "forgot-password" && (
            <div className="space-y-3">
              {forgotEmailSent ? (
                <div className="flex flex-col items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-center">
                  <CheckCircle2 className="h-8 w-8 text-emerald-500" />
                  <div>
                    <p className="font-semibold text-sm text-foreground">Check your inbox</p>
                    <p className="mt-1 text-xs text-muted-foreground">Reset link has been sent.</p>
                  </div>
                  <button type="button" onClick={() => setView("signin-email")} className="text-xs text-primary underline underline-offset-4 hover:text-primary/80">
                    Back to sign in
                  </button>
                </div>
              ) : (
                <form onSubmit={handleForgot(onForgotPassword)} className="space-y-3">
                  <div className="grid gap-1">
                    <Label htmlFor="modal-forgot-email" className="text-sm">Email</Label>
                    <Input
                      id="modal-forgot-email"
                      {...registerForgot("email")}
                      type="email"
                      placeholder="you@example.com"
                      autoFocus
                      disabled={isLoading}
                      className={cn("h-10 border-border/70 bg-background/90 text-foreground placeholder:text-muted-foreground text-sm", { "focus-visible:ring-destructive": forgotErrors?.email })}
                    />
                    {forgotErrors?.email && <p className="text-xs text-destructive">{forgotErrors.email.message}</p>}
                  </div>
                  <Button disabled={isLoading} className="h-10 w-full rounded-lg border border-primary/40 !bg-primary font-semibold !text-primary-foreground hover:!bg-primary/90">
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Send reset link
                  </Button>
                </form>
              )}

              {!forgotEmailSent && (
                <button type="button" onClick={() => setView("signin-email")} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
                  <ArrowLeft className="h-3.5 w-3.5" /> Back
                </button>
              )}
            </div>
          )}
        </div>

        {/* Legal */}
        <p className="pt-4 text-center text-[11px] leading-5 text-muted-foreground/60">
          By continuing, you agree to the{" "}
          <Link href="/termsandconditions" className="underline underline-offset-4 hover:text-primary transition-colors" onClick={onClose}>Terms of Use</Link>
          {" "}and{" "}
          <Link href="/privacypolicy" className="underline underline-offset-4 hover:text-primary transition-colors" onClick={onClose}>Privacy Policy</Link>.
        </p>
      </div>

      {/* ── RIGHT — Animated slideshow ── */}
      <div className="relative hidden overflow-hidden sm:block sm:flex-[2]">
        {MODAL_SLIDES.map((s, i) => (
          <div
            key={s.id}
            className={cn(
              "absolute inset-0 transition-opacity duration-700 ease-in-out",
              activeSlide === i ? "opacity-100" : "opacity-0"
            )}
          >
            <Image
              src={s.image}
              alt={s.label}
              fill
              sizes="(min-width: 640px) 40vw, 0vw"
              priority={i === 0}
              fetchPriority={i === 0 ? "high" : "low"}
              className="object-cover object-center"
            />
          </div>
        ))}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

        {/* Bottom overlay */}
        <div className={cn("absolute bottom-0 left-0 right-0 p-6 transition-all duration-500", isTransitioning ? "opacity-0 translate-y-2" : "opacity-100 translate-y-0")}>
          {/* Badge */}
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10px] font-medium text-white/80 backdrop-blur-md">
            <span className="text-[9px]">{slide.badge.split(" ")[0]}</span>
            <span>{slide.badge.split(" ").slice(1).join(" ")}</span>
          </div>
          <h3 className="text-[20px] font-bold leading-tight text-white">{slide.title}</h3>
          <p className="mt-1.5 text-xs leading-5 text-white/60">{slide.subtitle}</p>

          {/* Tab indicators */}
          <div className="mt-5 flex items-center gap-1.5">
            {MODAL_SLIDES.map((s, i) => (
              <button
                key={s.id}
                onClick={() => goToSlide(i)}
                className="group flex flex-1 flex-col gap-1.5 outline-none"
              >
                <div className="relative h-[3px] w-full overflow-hidden rounded-full bg-white/15">
                  {activeSlide === i && (
                    <div
                      key={`progress-${activeSlide}`}
                      className="absolute inset-0 h-full w-full rounded-full bg-white shadow-[0_0_6px_rgba(255,255,255,0.8)]"
                      style={{
                        animation: `slideProgressRTL ${SLIDE_DURATION}ms linear forwards`,
                        transformOrigin: 'right center',
                      }}
                    />
                  )}
                  {activeSlide > i && (
                    <div className="absolute inset-0 h-full w-full rounded-full bg-white/50" />
                  )}
                </div>
                <span className={cn("text-[9px] font-medium tracking-wide", activeSlide === i ? "text-white" : "text-white/30 group-hover:text-white/50")}>
                  {s.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <style jsx global>{`
        @keyframes slideProgressRTL {
          from { transform: scaleX(1); }
          to   { transform: scaleX(0); }
        }
      `}</style>
    </div>
  );
}

// ─────────────────────────────────────────────
// Provider
// ─────────────────────────────────────────────
export function AuthModalProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [initialSignup, setInitialSignup] = useState(false);
  const [onLoginSuccess, setOnLoginSuccess] = useState<(() => void) | undefined>(undefined);
  const pathname = usePathname();


  const openModal = useCallback((defaultView: "signin" | "signup" = "signin", callback?: () => void) => {
    // Prevent modal from opening if we're already on a dedicated auth page
    if (pathname === "/sign-in" || pathname === "/sign-up") {
      return;
    }
    setInitialSignup(defaultView === "signup");
    setOnLoginSuccess(() => callback); // Wrapped in a function because it's a function state
    setIsOpen(true);
  }, [pathname]);

  const closeModal = useCallback(() => {
    setIsOpen(false);
    setOnLoginSuccess(undefined);
  }, []);

  // Auto-close modal if user navigates to dedicated auth pages while it's open
  useEffect(() => {
    if (isOpen && (pathname === "/sign-in" || pathname === "/sign-up")) {
      closeModal();
    }
  }, [pathname, isOpen, closeModal]);

  useEffect(() => {
    if (isOpen) return;
    const t = setTimeout(() => {
      if (document.body.style.pointerEvents !== "none") return;
      const otherOverlayOpen = document.querySelector(
        '[data-state="open"][role="dialog"], [data-state="open"][role="alertdialog"]'
      );
      if (!otherOverlayOpen) {
        document.body.style.pointerEvents = "";
      }
    }, 0);
    return () => clearTimeout(t);
  }, [isOpen]);

  return (
    <AuthModalContext.Provider value={{ isOpen, openModal, closeModal }}>
      {children}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent
          className="max-w-[900px] p-0 gap-0 overflow-hidden rounded-2xl border border-border/60 bg-background shadow-2xl [&>button]:hidden"
          aria-label="Authentication modal"
          style={{ zIndex: 200 }}
        >
          <AuthModalContent 
            initialSignup={initialSignup} 
            onClose={closeModal} 
            onLoginSuccess={onLoginSuccess}
          />
        </DialogContent>
      </Dialog>
    </AuthModalContext.Provider>
  );
}
