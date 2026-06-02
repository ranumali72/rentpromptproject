"use client";

import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Textarea } from "../ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

// Zod validator for course enrollment
const CourseEnrollValidator = z.object({
    name: z.string().min(2, { message: 'Name must be at least 2 characters' }),
    query: z.string(),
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

type QueryTarget = "course" | "workshop";

const CourseQueryModal: React.FC<CourseQueryModalProps> = ({
    isOpen,
    onClose,
    course,
    onSuccess,
}) => {
    const [loading, setLoading] = useState(false);
    const [queryTarget, setQueryTarget] = useState<QueryTarget>("course");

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
            setQueryTarget("course");
        }
    }, [isOpen, reset]);

    const onSubmit = async (formData: TCourseEnrollValidator) => {
        setLoading(true);

        const cleanPhone = formData.phone.replace(/\D/g, "");
        const isWorkshopQuery = queryTarget === "workshop";
        const endpoint = isWorkshopQuery ? "/api/workshopQuery" : "/api/courseQuery";
        const requestBody = {
            title: course.title,
            name: formData.name,
            query: formData.query || "",
            phone: isWorkshopQuery ? Number(cleanPhone) : cleanPhone,
        };

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}${endpoint}`, {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(requestBody),
            });

            const data = await response.json();

            if (!response.ok) {
                const errorMsg = typeof data.error === "string"
                    ? data.error
                    : data.errors?.[0]?.message || data.message || "Failed to submit query";
                throw new Error(errorMsg);
            }

            toast.success(
                isWorkshopQuery
                    ? "Workshop query successfully submitted."
                    : "Course query successfully created."
            );
            if (onSuccess) {
                onSuccess();
            }
            onClose();

        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : "Failed to process query";
            toast.error(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[425px] max-h-[90vh] overflow-hidden">
                <DialogHeader>
                    <DialogTitle>
                        Register your query
                    </DialogTitle>
                    
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="space-y-2">
                        <Label>Query For *</Label>
                        <RadioGroup
                            value={queryTarget}
                            onValueChange={(value) => setQueryTarget(value as QueryTarget)}
                            disabled={loading}
                            className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                        >
                            <Label
                                htmlFor="query-target-course"
                                className="flex items-center gap-3 rounded-xl border border-input px-4 py-3 cursor-pointer bg-background hover:border-primary/60 transition-colors"
                            >
                                <RadioGroupItem value="course" id="query-target-course" />
                                <span>Course</span>
                            </Label>
                            <Label
                                htmlFor="query-target-workshop"
                                className="flex items-center gap-3 rounded-xl border border-input px-4 py-3 cursor-pointer bg-background hover:border-primary/60 transition-colors"
                            >
                                <RadioGroupItem value="workshop" id="query-target-workshop" />
                                <span>Workshop</span>
                            </Label>
                        </RadioGroup>
                    </div>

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
                        <Label htmlFor="query">Query </Label>
                        <Textarea
                            id="query"
                            placeholder="Enter your query"
                            {...register("query")}
                            disabled={loading}
                        />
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
