"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import axios from "axios";
import { track } from "@/lib/analytics";
import { ForgotPasswordValidator, TForgotPasswordValidator } from "@/lib/validators/forgot-password-validator";
import { Loader2, ArrowLeft, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import AuthSplitShell from "../AuthSplitShell";

const ForgotPasswordPage = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [sentToEmail, setSentToEmail] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
    getValues,
  } = useForm<TForgotPasswordValidator>({
    resolver: zodResolver(ForgotPasswordValidator),
  });

  const onSubmit = async ({ email }: TForgotPasswordValidator) => {
    setIsLoading(true);
    try {
      const { data } = await axios.post(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/forgot-password?depth=0`,
        { email }
      );
      setIsLoading(false);
      if (data?.message === 'Success') {
        track('AUTH_PASSWORD_RESET_REQUESTED', { source_page: '/forgot-password' });
        setSentToEmail(email);
        setEmailSent(true);
      } else {
        toast.error("Failed to send password reset email. Please try again.");
      }
    } catch (e) {
      setIsLoading(false);
      toast.error("Email is incorrect. Please try again.");
    }
  };

  return (
    <AuthSplitShell
      title="Forgot password?"
      subtitle="No worries — we'll send you reset instructions."
      hideSwitchLink
    >
      <div className="space-y-4">
        {emailSent ? (
          /* Success state */
          <div className="space-y-4">
            <div className="flex flex-col items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-5 text-center">
              <CheckCircle2 className="h-10 w-10 text-emerald-500" />
              <div>
                <p className="font-semibold text-foreground">Check your inbox</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  We sent a reset link to{" "}
                  <span className="font-medium text-foreground">{sentToEmail}</span>
                </p>
              </div>
            </div>

            <p className="text-center text-xs text-muted-foreground">
              Didn&apos;t receive the email?{" "}
              <button
                type="button"
                onClick={() => {
                  setEmailSent(false);
                  setSentToEmail("");
                }}
                className="text-primary underline underline-offset-4 hover:text-primary/80 transition-colors"
              >
                Click to resend
              </button>
            </p>

            <Link href="/sign-in">
              <Button variant="secondary" className="w-full h-11 rounded-lg border border-border/70 bg-card/40 font-semibold text-foreground hover:bg-accent/60 flex items-center justify-center gap-2">
                <ArrowLeft className="h-4 w-4" />
                Back to sign in
              </Button>
            </Link>
          </div>
        ) : (
          /* Form state */
          <div className="space-y-3">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
              <div className="grid gap-1">
                <Label htmlFor="forgot-email" className="text-sm text-foreground">Email</Label>
                <Input
                  id="forgot-email"
                  {...register("email")}
                  type="email"
                  placeholder="you@example.com"
                  autoFocus
                  className={cn(
                    "h-11 border-border/70 bg-background/90 text-foreground placeholder:text-muted-foreground",
                    { "focus-visible:ring-destructive": errors.email }
                  )}
                />
                {errors?.email && (
                  <p className="text-xs text-destructive">{errors.email.message}</p>
                )}
              </div>

              <Button
                className="h-11 w-full rounded-lg border border-primary/40 !bg-primary font-semibold !text-primary-foreground hover:!bg-primary/90 transition-all"
                disabled={isLoading}
              >
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Send reset link
              </Button>
            </form>

            <Link href="/sign-in" className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to sign in
            </Link>
          </div>
        )}
      </div>
    </AuthSplitShell>
  );
};

export default ForgotPasswordPage;