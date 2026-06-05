"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Eye, EyeOff, ArrowLeft, Mail } from "lucide-react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import {
  AuthCredentialsValidator,
  TAuthCredentialsValidator,
} from "@/lib/validators/account-credentials-validator.ts";
import { toast } from "sonner";
import { useSearchParams } from "next/navigation";
import axios from "axios";
import React, { useEffect, useRef, useState, Suspense } from "react";
import { User } from "@/server/payload-types";
import { signIn } from "next-auth/react";
import AuthSplitShell from "../AuthSplitShell";
import { trackEvent } from "@/lib/amplitude";

type AuthView = "oauth" | "email-form";

const GoogleIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
  </svg>
);

const GithubIcon = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
  </svg>
);

const shouldShowOnboarding = (user: User): boolean => {
  return !((user as any).onboardingCompleted === true);
};

const SignInContent = () => {
  const searchParams = useSearchParams();
  const isSeller = searchParams.get("as") === "seller";
  const [view, setView] = useState<AuthView>("oauth");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [, setUser] = useState<User | null>(null);
  const redirectTo = searchParams.get("from") || "/";
  const encodedCredentials = searchParams.get("credentials");
  const authError = searchParams.get("error");
  const errorEmail = searchParams.get("email");
  const errorMessage = searchParams.get("message");
  const hasRun = useRef(false);
  const hasShownUrlError = useRef(false);
  const [lockoutError, setLockoutError] = useState<{ type: string; email: string } | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, touchedFields },
    setValue,
  } = useForm<TAuthCredentialsValidator>({
    resolver: zodResolver(AuthCredentialsValidator),
  });

  useEffect(() => {
    trackEvent('AUTH_LOGIN_STARTED', { source_page: '/sign-in' })
  }, [])

  // Check session on mount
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
      } catch {
        // Not logged in
      }
    };
    checkUser();
  }, []);

  const showAuthError = (message: string) => {
    const isAccountIssue = message.toLowerCase().includes('blocked') || message.toLowerCase().includes('suspended') || message.toLowerCase().includes('locked');
    if (isAccountIssue) {
      toast.dismiss('auth-error');
      toast.error(message, {
        id: 'auth-account-error',
        duration: 8000,
        action: { label: 'Contact Us', onClick: () => window.open('/contact-us#write-to-us', '_self') },
      });
    } else {
      toast.dismiss('auth-account-error');
      toast.error(message, { id: 'auth-error' });
    }
  };

  // Handle auth errors
  useEffect(() => {
    if (errorEmail) setValue("email", errorEmail);
    if (authError && errorEmail) {
      setLockoutError({ type: authError, email: errorEmail });
      if (authError === 'email_account') {
        setView("email-form");
      }
    } else if (authError && errorMessage && !hasShownUrlError.current) {
      hasShownUrlError.current = true;
      showAuthError(errorMessage);
    }
  }, [authError, errorEmail, errorMessage, setValue]);

  // Handle OAuth callback with migration logic
  useEffect(() => {
    if (encodedCredentials && !hasRun.current) {
      const credentials = JSON.parse(decodeURIComponent(encodedCredentials));
      const { email, providerId, provider, id: userId, newUser: isNewUser } = credentials;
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
      let res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: providerId }),
      });
      let data = await res.json();

      if (!res.ok) {
        const LEGACY_PASSWORD = 'R8f$2nZx&9pQ@6jT!mD';
        res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password: LEGACY_PASSWORD }),
        });
        data = await res.json();

        if (res.ok) {
          try {
            const token = data.token;
            await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/${data.data.id}`, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
              body: JSON.stringify({ password: providerId }),
            });
            await fetch(`${process.env.NEXT_PUBLIC_API_PREFIX}/account/password`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ email, new_password: providerId, repeat_new_password: providerId }),
            });
          } catch (migrationError) {
            console.error('Migration error:', migrationError);
          }
        } else {
          toast.error("Email or password is incorrect");
          setIsLoading(false);
          return;
        }
      }

      if (!res.ok) {
        toast.error(data?.message || "Authentication failed");
        setIsLoading(false);
        return;
      }

      const userData = data.user || data.data;
      setUser(userData);
      if (shouldShowOnboarding(userData)) {
        toast.success("Welcome! Let's set up your profile.");
        setTimeout(() => window.location.replace(`/onboarding/welcome?from=${encodeURIComponent(redirectTo)}`), 500);
      } else {
        toast.success('Signed in successfully');
        setTimeout(() => window.location.replace(redirectTo), 500);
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
      const { data }: { data: CustomEndPointResponse } = await axios.post(`/api/auth/login`, { email, password });
      if (data.success === false) {
        setIsLoading(false);
        showAuthError(data.message);
        return;
      }
      const userData = data?.data;
      setUser(userData);
      if (shouldShowOnboarding(userData)) {
        setIsLoading(false);
        toast.success("Welcome! Let's set up your profile.");
        window.location.replace(`/onboarding/welcome?from=${encodeURIComponent(redirectTo)}`);
      } else {
        setIsLoading(false);
        toast.success("Signed in successfully");
        window.location.replace(redirectTo);
      }
    } catch (e: any) {
      setIsLoading(false);
      showAuthError(e.response?.data?.errors?.[0]?.message || "Invalid email or password");
      setValue("email", "");
      setValue("password", "");
    }
  };

  return (
    <AuthSplitShell
      title={`Sign in${isSeller ? " as seller" : ""}`}
      subtitle="Access your prompts, purchases, and AI generation workspace."
      switchText="Don't have an account?"
      switchHref="/sign-up"
      switchLabel="Sign up"
    >
      <div className="space-y-4">
        {/* Lockout Alert */}
        {lockoutError && (
          <div className="flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/10 p-4 text-amber-200/90 shadow-sm animate-in fade-in slide-in-from-top-2 duration-300">
            <Mail className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
            <div className="flex-1 text-xs leading-relaxed">
              <p className="font-semibold text-amber-500 mb-0.5 text-sm">Authentication Conflict</p>
              {lockoutError.type === 'email_account' ? (
                <p>The email <span className="font-medium text-foreground">{lockoutError.email}</span> is registered with a password. Please sign in using your credentials below.</p>
              ) : (
                <p>This account is linked with <span className="font-medium capitalize text-foreground">{lockoutError.type.replace('use_', '')}</span>. Please use that provider to continue.</p>
              )}
            </div>
          </div>
        )}
        <div className="space-y-3">
        {view === "oauth" ? (
          <>
            {/* Google */}
            <Button
              type="button"
              onClick={() => signIn("google", { callbackUrl: redirectTo })}
              variant="secondary"
              className="h-11 w-full rounded-lg border border-border/70 bg-card/40 font-semibold text-foreground transition-all hover:bg-accent/60 hover:border-border flex items-center justify-center gap-2.5"
            >
              <GoogleIcon />
              <span>Continue with Google</span>
            </Button>

            {/* GitHub */}
            <Button
              type="button"
              onClick={() => signIn("github", { callbackUrl: redirectTo })}
              variant="secondary"
              className="h-11 w-full rounded-lg border border-border/70 bg-card/40 font-semibold text-foreground transition-all hover:bg-accent/60 hover:border-border flex items-center justify-center gap-2.5"
            >
              <GithubIcon />
              <span>Continue with GitHub</span>
            </Button>

            {/* Divider */}
            <div className="relative flex items-center justify-center py-1">
              <span className="absolute inset-x-0 top-1/2 h-px bg-border" />
              <span className="relative bg-background px-3 text-xs text-muted-foreground uppercase tracking-wide">or</span>
            </div>

            {/* Email CTA */}
            <Button
              type="button"
              onClick={() => setView("email-form")}
              variant="secondary"
              className="h-11 w-full rounded-lg border border-border/70 bg-card/40 font-semibold text-foreground transition-all hover:bg-accent/60 hover:border-border flex items-center justify-center gap-2.5"
            >
              <Mail className="w-4 h-4" />
              <span>Continue with Email</span>
            </Button>
          </>
        ) : (
          /* Email/password form */
          <div className="space-y-3">
            <form onSubmit={(e) => { e.preventDefault(); handleSubmit(onSubmit)(); }}>
              <div className="grid gap-3">
                {/* Email */}
                <div className="grid gap-1">
                  <Label htmlFor="signin-email" className="text-foreground text-sm">Email</Label>
                  <Input
                    id="signin-email"
                    {...register("email")}
                    type="email"
                    placeholder="you@example.com"
                    autoFocus
                    className={cn(
                      "h-11 border-border/70 bg-background/90 text-foreground placeholder:text-muted-foreground",
                      { "focus-visible:ring-destructive": errors?.email }
                    )}
                  />
                  {errors?.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
                </div>

                {/* Password */}
                <div className="grid gap-1">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="signin-password" className="text-foreground text-sm">Password</Label>
                    <Link prefetch={true} href="/forgot-password" className="text-xs text-muted-foreground hover:text-primary transition-colors">
                      Forgot password?
                    </Link>
                  </div>
                  <div className="relative">
                    <Input
                      id="signin-password"
                      {...register("password")}
                      type={showPassword ? "text" : "password"}
                      placeholder="Password"
                      className={cn(
                        "h-11 border-border/70 bg-background/90 pr-11 text-foreground placeholder:text-muted-foreground",
                        { "focus-visible:ring-destructive": errors?.password }
                      )}
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 right-0 px-3 flex items-center text-muted-foreground hover:text-foreground transition-colors"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {touchedFields.password && errors?.password && (
                    <p className="text-xs text-destructive">{errors.password.message}</p>
                  )}
                </div>

                {/* Submit */}
                <Button
                  className="mt-1 h-11 w-full rounded-lg border border-primary/40 !bg-primary font-semibold !text-primary-foreground hover:!bg-primary/90 transition-all"
                  disabled={isLoading}
                  variant="default"
                >
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Sign in
                </Button>
              </div>
            </form>

            {/* Back */}
            <button
              type="button"
              onClick={() => setView("oauth")}
              className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>
          </div>
        )}
      </div>
    </div>
  </AuthSplitShell>
  );
};

const Page = () => (
  <Suspense fallback={<div className="flex h-screen w-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}>
    <SignInContent />
  </Suspense>
);

export default Page;
