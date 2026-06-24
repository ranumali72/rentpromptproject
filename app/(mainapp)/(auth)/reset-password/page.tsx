

"use client";

import { useState } from "react";
import axios from "axios";
import { track } from "@/lib/analytics";
import { useSearchParams, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const ResetPasswordPage = () => {
    const searchParams = useSearchParams();
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const token = searchParams.get("token");

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (password.length < 8) {
            setError("Password must be at least 8 characters long.");
            return;
        }

        if (!token) {
            setError("Token is missing. Please try again.");
            return;
        }

        setError("");

        setIsLoading(true);
        try {
            const response = await axios.post(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/reset-password`, {
                token,
                password,
            });

            if (response.status) {
                track('AUTH_PASSWORD_RESET_COMPLETED', { source_page: '/reset-password' });
                toast.success("Password reset successfully. Please sign in");
                router.push("/sign-in");
            } else {
              toast.error("Failed to reset password. Please try again");
            }
        } catch (error) {
            toast.error("Something went wrong. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="container relative flex pt-20 md:mt-5 flex-col items-center justify-center px-4 sm:px-6 lg:px-0">
        <div className="mx-auto flex w-full max-w-sm flex-col justify-center space-y-6 rounded-xl bg-card/40 px-4 py-6 shadow-sm sm:w-[350px] sm:px-6">
            <div className="flex flex-col items-center space-y-2 text-center">
                    <h1 className="text-2xl font-semibold tracking-tight">Reset Password</h1>
                    <p className="text-sm text-muted-foreground">Enter your new password to reset your account password.</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4" >
                    <div className="grid gap-2">
                        <div className="grid gap-1 py-2">
                            <Label htmlFor="password" className="text-secondary-foreground">New Password</Label>
                            <div className="relative">
                                <Input
                                    type={showPassword ? "text" : "password"}
                                    id="password"
                                    value={password}
                                    minLength={8}
                                    onChange={(e) => {
                                        setPassword(e.target.value);
                                        if (error) {
                                            setError("");
                                        }
                                    }}
                                    placeholder="New Password"
                                    className={cn(
                                        "placeholder:text-muted-foreground text-foreground pr-10",
                                        error && "focus-visible:ring-destructive"
                                    )}
                                />
                                <button
                                    type="button"
                                    className="absolute inset-y-0 right-0 px-3 flex items-center text-sm leading-5 text-secondary-foreground"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? (
                                        <EyeOff className="h-5 w-5" />
                                    ) : (
                                        <Eye className="h-5 w-5" />
                                    )}
                                </button>
                            </div>
                            {error && (
                                <p className="text-sm text-red-500">{error}</p>
                            )}
                        </div>

                        <Button
                          className="flex bg-gradient-to-br relative group/btn from-indigo-600 to-indigo-700 w-full text-white rounded-md h-10 font-medium"
                          disabled={isLoading}
                        >
                          {isLoading ? (
                            <Loader2 className="mr-2 h-4 w-4 spin-animation" />
                          ) : (
                            "Reset Password"
                          )}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ResetPasswordPage;