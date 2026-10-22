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

// Zod validator for workshop query
const WorkshopQueryValidator = z.object({
    name: z.string().min(2, { error: 'Name must be at least 2 characters' }),
    query: z.string().optional(),
    phone: z.string().regex(/^\d{10}$/, { error: 'Phone number must be exactly 10 digits' }),
});

type TWorkshopQueryValidator = z.infer<typeof WorkshopQueryValidator>;

interface WorkshopQueryModalProps {
    isOpen: boolean;
    onClose: () => void;
    workshop: {
        id: string;
        title: string;
    };
    onSuccess?: () => void;
}

const WorkshopQueryModal: React.FC<WorkshopQueryModalProps> = ({
    isOpen,
    onClose,
    workshop,
    onSuccess,
}) => {
    const [loading, setLoading] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
    } = useForm<TWorkshopQueryValidator>({
        resolver: zodResolver(WorkshopQueryValidator),
    });

    useEffect(() => {
        if (isOpen) {
            reset();
        }
    }, [isOpen, reset]);

    const onSubmit = async (formData: TWorkshopQueryValidator) => {
        setLoading(true);

        const cleanPhone = formData.phone.replace(/\D/g, "");

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/workshopQuery`, {
                method: "POST",
                credentials: "include", 
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    workshopId: workshop.id,
                    title: workshop.title,
                    name: formData.name,
                    query: formData.query || "",
                    phone: Number(cleanPhone),
                }),
            });

            const data = await response.json();

            if (response.ok) {
                toast.success("Workshop Query successfully submitted.");
                if (onSuccess) onSuccess();
                onClose();
            } else {
                const errorMsg = data.errors?.[0]?.message || data.message || "Failed to submit query";
                toast.error(errorMsg);
            }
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
                <DialogHeader className="text-left">
                    <DialogTitle className="text-left">Register your query</DialogTitle>
                    <DialogDescription className="text-left">
                        <div className="space-y-2 mt-2">
                            <p className="font-semibold text-foreground">{workshop.title}</p>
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
                        <Label htmlFor="query">Query</Label>
                        <Textarea
                            id="query"
                            placeholder="Enter your query"
                            {...register("query")}
                            disabled={loading}
                            className="min-h-[100px]"
                        />
                    </div>

                    <DialogFooter className="flex-col sm:flex-row gap-2 mt-6">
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
                                    Submitting...
                                </>
                            ) : "Submit"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default WorkshopQueryModal;
