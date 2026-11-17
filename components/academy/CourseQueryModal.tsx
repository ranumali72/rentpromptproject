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
import { z } from "@/lib/validators/zod";
import { Textarea } from "../ui/textarea";
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";

// Zod validator for course enrollment
const CourseEnrollValidator = z.object({
    name: z.string().min(2, { error: 'Name must be at least 2 characters' }),
    query: z.string(),
    queryType: z.enum(["course", "workshop"]),
    phone: z.string().regex(/^\d{10}$/, { error: 'Phone number must be exactly 10 digits' }),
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
    const showQueryTypeSelector = course.id === "general";

    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
        watch,
        setValue,
    } = useForm<TCourseEnrollValidator>({
        resolver: zodResolver(CourseEnrollValidator),
        defaultValues: {
            queryType: "course",
        },
    });

    const queryType = watch("queryType");

    useEffect(() => {
        if (isOpen) {
            reset();
        }
    }, [isOpen, reset]);

    const onSubmit = async (formData: TCourseEnrollValidator) => {
        setLoading(true);

        

        const cleanPhone = formData.phone.replace(/\D/g, "");
        const selectedQueryType = showQueryTypeSelector ? formData.queryType : "course";
        const endpoint = selectedQueryType === "workshop" ? "workshopQuery" : "courseQuery";
        const payload = {
            title: course.title,
            name: formData.name,
            query: formData.query || "",
            phone: selectedQueryType === "workshop" ? Number(cleanPhone) : cleanPhone,
            collection: selectedQueryType,
            ...(selectedQueryType === "workshop"
                ? { workshopId: course.id }
                : { courseId: course.id }),
        };

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/${endpoint}`, {
                method: "POST",
                credentials: "include", // Send authentication cookies
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });

            const data = await response.json();
        

            const successMessage = selectedQueryType === "workshop"
                ? "Workshop Query successfully submitted."
                : "Course Query successfully created.";

            if (!response.ok && data.message !== "Course Query successfully created.") {
                const errorMsg = typeof data.error === 'string'
                    ? data.error
                    : data.message || "Failed to create order";
                throw new Error(errorMsg);
            } else {
                toast.success(successMessage);
                if (onSuccess) {
                    onSuccess();
                }
                onClose();
            }

        } catch (error) {
            // console.error("Enrollment error:", error);
            const errorMessage = error instanceof Error ? error.message : "Failed to process enrollment";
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

                    {showQueryTypeSelector && (
                        <div className="space-y-3">
                            <Label>Query For *</Label>
                            <RadioGroup
                                value={queryType}
                                onValueChange={(value) => setValue("queryType", value as "course" | "workshop", { shouldValidate: true })}
                                className="flex gap-6"
                            >
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="course" id="query-type-course" />
                                    <Label htmlFor="query-type-course" className="cursor-pointer">Course</Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="workshop" id="query-type-workshop" />
                                    <Label htmlFor="query-type-workshop" className="cursor-pointer">Workshop</Label>
                                </div>
                            </RadioGroup>
                        </div>
                    )}

                    <div className="space-y-2">
                        <Label htmlFor="query">Query </Label>
                        <Textarea
                            id="query"
                            placeholder="Enter your query"
                            {...register("query")}
                            disabled={loading}
                        />
                        {/* {errors.query && (
                            <p className="text-sm text-red-500">{errors.query.message}</p>
                        )} */}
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
