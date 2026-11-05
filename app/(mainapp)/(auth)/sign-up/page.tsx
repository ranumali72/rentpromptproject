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
import { useRouter } from "next/navigation";
import axios from "axios";
import { useEffect, useState } from "react";
import { signIn } from "next-auth/react";
import { track } from "@/lib/analytics";
import Image from "next/image";
import AuthSplitShell from "../AuthSplitShell";
import { safeInternalPath } from "@/lib/safeRedirect";
import { activityCheckpoint } from "@/lib/activity/client";

type SignUpView = "oauth" | "email-form";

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

  const [view, setView] = useState<SignUpView>("oauth");
  const [showPassword, setShowPassword] = useState(false);
  const [isTermsAccepted, setIsTermsAccepted] = useState(false);
  const [loading, setLoading] = useState(false);

  // Referral State
  const [referralCode, setReferralCode] = useState("");
  const [referralStatus, setReferralStatus] = useState<
    "idle" | "valid" | "invalid" | "checking"
  >("idle");
  const [referrerName, setReferrerName] = useState("");
  // Extra benefit the partner's code carries (referral offer), shown under the code field; null when it has none.
  const [referralOffer, setReferralOffer] = useState<{ refereeBonus: number; message: string } | null>(null);
  const [referrerId, setReferrerId] = useState("");

  const router = useRouter();

  const getRedirectUrl = () => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      // Validate to prevent open redirect via ?from= / ?redirect=.
      return safeInternalPath(params.get("from") || params.get("redirect"));
    }
    return "/";
  };

  useEffect(() => {
    track('AUTH_SIGNUP_STARTED', { source_page: '/sign-up' })
  }, [])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get("ref");
    if (ref) {
      setReferralCode(ref);
      validateReferral(ref);
      document.cookie = `referralCode=${ref}; path=/; max-age=604800`;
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
    setReferralOffer(null);
    try {
      const res = await axios.get(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/check-referral-code?code=${code}`);
      if (res.data.isValid) {
        setReferralStatus("valid");
        setReferrerName(res.data.referrerName);
        setReferralOffer(res.data.offer && res.data.offer.refereeBonus > 0 ? res.data.offer : null);
        setReferrerId(res.data.referrerId);
        document.cookie = `referralCode=${code}; path=/; max-age=604800`;
      } else {
        setReferralStatus("invalid");
        setReferrerName("");
        setReferrerId("");
        document.cookie = `referralCode=; path=/; max-age=0`;
      }
    } catch (e) {
      console.error(e);
      setReferralStatus("invalid");
      document.cookie = `referralCode=; path=/; max-age=0`;
    }
  };

  const onSubmit = async ({ email, password }: TAuthCredentialsValidator) => {
    setLoading(true);
    if (!email.includes("@")) {
      toast.error("Invalid email format");
      setLoading(false);
      return;
    }
    const alphanumeric = "abcdefghijklmnopqrstuvwxyz0123456789";
    const suffix = Array.from(
      { length: 4 },
      () => alphanumeric[Math.floor(Math.random() * alphanumeric.length)],
    ).join("");
    const nameFromEmail = `${email.split("@")[0]}-${suffix}`; // Ensure uniqueness with short alphanumeric suffix
    try {
      activityCheckpoint(); // report the page so far under the current identity
      const { data } = await axios.post(
        "/api/auth/signup",
        {
          email,
          password,
          user_name: nameFromEmail,
          role: "user",
          referredBy: referrerId || undefined,
        },
        { headers: { "Content-Type": "application/json" } }
      );

      if (!data.success) {
        setLoading(false);
        toast.error(data.message || "Something went wrong. Please try again.");
        return;
      }

      toast.success('Account created! Verify your email to receive 10 credits.', { duration: 5000 });
      const params = new URLSearchParams(window.location.search);
      // Validate to prevent open redirect via ?from= / ?redirect=.
      const redirectUrl = safeInternalPath(params.get("from") || params.get("redirect"));
      window.location.replace(`/onboarding/welcome?from=${encodeURIComponent(redirectUrl)}`);
      setLoading(false);
    } catch (e: any) {
      setLoading(false);
      console.error("Error creating user:", e.response?.data || e.message);
      toast.error(e.response?.data?.message || "Something went wrong. Please try again.");
    }
  };

  return (
    <AuthSplitShell
      title="Create an account"
      subtitle="Start building, buying, and selling AI prompts with RentPrompts."
      switchText="Already have an account?"
      switchHref="/sign-in"
      switchLabel="Sign in"
    >
      <div className="space-y-3">
        {view === "oauth" ? (
          <>
            {/* Credit callout */}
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

            {/* Google */}
            <Button
              type="button"
              onClick={() => signIn("google", { callbackUrl: getRedirectUrl() })}
              variant="secondary"
              className="h-11 w-full rounded-lg border border-border/70 bg-card/40 font-semibold text-foreground transition-all hover:bg-accent/60 hover:border-border flex items-center justify-center gap-2.5"
            >
              <GoogleIcon />
              <span>Continue with Google</span>
            </Button>

            {/* GitHub */}
            <Button
              type="button"
              onClick={() => signIn("github", { callbackUrl: getRedirectUrl() })}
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
          /* Email form */
          <div className="space-y-3">
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="grid gap-3 text-foreground">
                {/* Email */}
                <div className="grid gap-1">
                  <Label htmlFor="signup-email" className="text-sm">Email</Label>
                  <Input
                    id="signup-email"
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
                  <Label htmlFor="signup-password" className="text-sm">Password</Label>
                  <div className="relative">
                    <Input
                      id="signup-password"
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
                  {errors?.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
                </div>

                {/* Referral */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-start gap-1">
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
                          "h-10 border-border/70 bg-background/90 text-foreground placeholder:text-muted-foreground",
                          referralStatus === "invalid" && "border-destructive focus-visible:ring-destructive"
                        )}
                      />
                      <Button
                        type="button" variant="secondary"
                        className="h-10 rounded-lg border border-border/70 bg-secondary text-secondary-foreground hover:bg-accent/80 shrink-0"
                        disabled={!referralCode || referralStatus === "checking"}
                        onClick={() => validateReferral(referralCode)}
                      >
                        {referralStatus === "checking" ? <Loader2 className="h-4 w-4 animate-spin"/> : "Apply"}
                      </Button>
                    </div>
                  )}
                  {referralStatus === "invalid" && (
                    <p className="text-xs text-destructive">Invalid referral code. Please check and try again.</p>
                  )}
                  {referralStatus === "valid" && referrerName && (
                    <p className="text-xs text-muted-foreground">Referred by: <span className="font-semibold text-foreground">{referrerName}</span></p>
                  )}
                  {referralStatus === "valid" && referralOffer && (
                    <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">🎁 {referralOffer.message}</p>
                  )}
                </div>

                {/* Terms */}
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="terms-signup"
                    onChange={(e) => setIsTermsAccepted(e.target.checked)}
                    className="mt-px rounded"
                  />
                  <Link href="/termsandconditions">
                    <Label htmlFor="terms-signup" className="cursor-pointer text-sm font-medium text-muted-foreground underline underline-offset-4 transition-colors hover:text-primary">
                      Accept Terms and Conditions
                    </Label>
                  </Link>
                </div>

                {/* Submit */}
                <Button
                  className="mt-1 h-11 w-full rounded-lg border border-primary/40 !bg-primary font-semibold !text-primary-foreground hover:!bg-primary/90 transition-all"
                  disabled={!isTermsAccepted || loading}
                  variant="default"
                >
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Create account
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
    </AuthSplitShell>
  );
};

export default Page;
