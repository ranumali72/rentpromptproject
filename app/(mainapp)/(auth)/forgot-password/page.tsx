"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import axios from "axios";
import { useRouter } from "next/navigation";
import { ForgotPasswordValidator, TForgotPasswordValidator } from "@/lib/validators/forgot-password-validator";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const ForgotPasswordPage = () => {
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TForgotPasswordValidator>({
    resolver: zodResolver(ForgotPasswordValidator),
  });

  const onSubmit = async ({ email }: TForgotPasswordValidator) => {
    setIsLoading(true);
    try {
      const { data } = await axios.post(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/forgot-password?depth=0`, { email });      
      setIsLoading(false);
      if (data?.message === 'Success') {
        toast.success("Password reset email sent. Please check your inbox.");
        // router.push("/sign-in");
      } else {
        toast.error("Failed to send password reset email. Please try again.");
      }
    } catch (e) {
      setIsLoading(false);
      toast.error("Email is Incorrect, Please try again.");
    }
  };

  return (
    <div className="container relative flex pt-20 md:mt-5 flex-col items-center justify-center px-4 sm:px-6 lg:px-0">
      <div className="mx-auto flex w-full max-w-sm flex-col justify-center space-y-6 rounded-xl bg-card/40 px-4 py-6 shadow-sm sm:w-[350px] sm:px-6">
        <div className="flex flex-col items-center space-y-2 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">
            Forgot Password
          </h1>
          <p className="text-sm text-muted-foreground">
            Enter your email address to receive a password reset link.
          </p>
        </div>

        <div className="grid gap-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-2">
              <div className="grid gap-1 py-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  {...register("email")}
                  className={cn({
                    "focus-visible:ring-red-500": errors.email,
                  })}
                  placeholder="you@example.com"
                />
                {errors?.email && (
                  <p className="text-sm text-red-500">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <Button
                className="flex bg-gradient-to-br relative group/btn from-indigo-600 to-indigo-700 w-full text-white rounded-md h-10 font-medium"
                disabled={isLoading}
              >
                {isLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 spin-animation" />
                ) : (
                  "Send Reset Link"
                )}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;