"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import axios from "axios";
import { useSearchParams, useRouter } from "next/navigation"
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";
import { AuthCredentialsValidator, TAuthCredentialsValidator } from "@/lib/validators/account-credentials-validator.ts";

const ResetPasswordPage = () => {
    const searchParams = useSearchParams(); // Use useSearchParams hook
    const router = useRouter(); // Use useRouter hook
    const [isLoading, setIsLoading] = useState(false);
    const token = searchParams.get("token"); // Access the token query parameter
    
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TAuthCredentialsValidator>({
    resolver: zodResolver(AuthCredentialsValidator),
  });

  const onSubmit = async ({ password }: TAuthCredentialsValidator) => {
    if (!token) {
        toast.error("Token is missing. Please try again.");
        return;
      }
  
      setIsLoading(true);
      try {
        const { data } = await axios.post("/api2/user/reset-password", {
          token,
          password,
        });
        setIsLoading(false);
        if (data?.success) {
          toast.success("Password reset successfully. Please sign in.");
          router.push("/sign-in");
        } else {
          toast.error("Failed to reset password. Please try again.");
        }
      } catch (e) {
        setIsLoading(false);
        toast.error("Something went wrong. Please try again.");
      }
    };

    // if (!token) {
    // return <div>Loading...</div>;
    // }

  return (
    <div className="container relative flex pt-20 md:mt-5 flex-col items-center justify-center lg:px-0">
    <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]">
      <div className="flex flex-col items-center space-y-2 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">
          Reset Password
        </h1>
        <p className="text-sm text-muted-foreground">
          Enter your new password to reset your account password.
        </p>
      </div>

      <div className="grid gap-6">
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid gap-2">
            <div className="grid gap-1 py-2">
              <Label htmlFor="password">New Password</Label>
              <Input
                {...register("password")}
                type="password"
                className={cn({
                  "focus-visible:ring-red-500": errors.password,
                })}
                placeholder="New Password"
              />
              {errors?.password && (
                <p className="text-sm text-red-500">
                  {errors.password.message}
                </p>
              )}
            </div>

            <Button
              className="flex bg-gradient-to-br relative group/btn from-indigo-600 to-indigo-700 w-full text-white rounded-md h-10 font-medium"
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                "Reset Password"
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  </div>
  );
};

export default ResetPasswordPage;