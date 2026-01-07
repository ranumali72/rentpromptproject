"use client";

import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Textarea } from "../ui/textarea";
import { query } from "express";

// Zod validator for course enrollment
const CourseEnrollValidator = z.object({
    name: z.string().min(2, { message: 'Name must be at least 2 characters' }),
    query: z.string().min(5, { message: 'Query must be at least 5 characters' }),
    phone: z.string().regex(/^\d{10}$/, { message: 'Phone number must be exactly 10 digits' }),
});

type TCourseEnrollValidator = z.infer<typeof CourseEnrollValidator>;

interface CourseQueryModalProps {
    isOpen: boolean;
    onClose: () => void;
    course: {
        id: string;
        title: string;
    };
    onSuccess?: () => void;
}

const CourseQueryModal: React.FC<CourseQueryModalProps> = ({
    isOpen,
    onClose,
    course,
    onSuccess,
}) => {
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
    } = useForm<TCourseEnrollValidator>({
        resolver: zodResolver(CourseEnrollValidator),
    });

    useEffect(() => {
        if (isOpen) {
            reset();
        }
    }, [isOpen, reset]);

    const onSubmit = async (formData: TCourseEnrollValidator) => {
        setLoading(true);

        console.log(formData, "formdata???????????");


        const cleanPhone = formData.phone.replace(/\D/g, "");

        try {
            // Create course order for free course
            const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/courseQuery`, {
                method: "POST",
                credentials: "include", // Send authentication cookies
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    courseId: course.id,
                    title: course.title,
                    name: formData.name,
                    query: formData.query,
                    phone: cleanPhone,
                }),
            });

            const data = await response.json();
            console.log(data, "dataresp???????");

            if (data.message !== "Course Query successfully created.") {
                const errorMsg = typeof data.error === 'string'
                    ? data.error
                    : data.message || "Failed to create order";
                toast.error(errorMsg);
                throw new Error(errorMsg);
            } else {
                toast.success("Course Query successfully created.");
            }

        } catch (error) {
            // console.error("Enrollment error:", error);
            const errorMessage = error instanceof Error ? error.message : "Failed to process enrollment";
            toast.error(errorMessage);
        } finally {
            setLoading(false);
            onSuccess()
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[425px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>
                        Register your query
                    </DialogTitle>
                    <DialogDescription>
                        <div className="space-y-2 mt-2">
                            <p className="font-semibold">{course.title}</p>

                        </div>
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">Full Name *</Label>
                        <Input
                            id="name"
                            type="text"
                            placeholder="Enter your full name"
                            {...register("name")}
                            disabled={loading}
                        />
                        {errors.name && (
                            <p className="text-sm text-red-500">{errors.name.message}</p>
                        )}
                    </div>

                    {/* <div className="space-y-2">
                        <Label htmlFor="email">Email Address *</Label>
                        <Input
                            id="email"
                            type="email"
                            placeholder="Enter your email"
                            {...register("email")}
                            disabled={loading}
                        />
                        {errors.email && (
                            <p className="text-sm text-red-500">{errors.email.message}</p>
                        )}
                    </div> */}

                    <div className="space-y-2">
                        <Label htmlFor="phone">Phone Number *</Label>
                        <Input
                            id="phone"
                            type="tel"
                            placeholder="Enter 10-digit phone number"
                            {...register("phone")}
                            disabled={loading}
                            maxLength={10}
                        />
                        {errors.phone && (
                            <p className="text-sm text-red-500">{errors.phone.message}</p>
                        )}
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="query">Query *</Label>
                        <Textarea
                            id="query"
                            placeholder="Enter your query"
                            {...register("query")}
                            disabled={loading}
                        />
                        {errors.query && (
                            <p className="text-sm text-red-500">{errors.query.message}</p>
                        )}
                    </div>

                    <DialogFooter className="flex-col sm:flex-row gap-2 sm:gap-0">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                            disabled={loading}
                            className="w-full sm:w-auto"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={loading}
                            className="w-full sm:w-auto"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Processing...
                                </>
                            ) : "Submit"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default CourseQueryModal;
