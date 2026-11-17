import React, { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useForm } from 'react-hook-form';
import { z } from '@/lib/validators/zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import TotalRating from '../TotalRating';
import StarRating from '../RatingStar';
import { Textarea } from '../ui/textarea';

const CourseRatingModalValidator = z.object({
    review: z.string().min(5, { error: 'Review must be at least 5 characters' }),
    interested: z.string().min(1, { error: 'Review must be at least 1 characters' }),
});

type TCourseRatingModalValidator = z.infer<typeof CourseRatingModalValidator>;

interface CourseRatingModalProps {
    isOpen: boolean;
    onClose: () => void;
    course: {
        id: string;
        title: string;
        orderID: string;
    };
    onSuccess?: () => void;
}

const CourseRatingModal: React.FC<CourseRatingModalProps> = ({
    isOpen,
    onClose,
    course,
    onSuccess,
}) => {

    // console.log("course?????", course.title);

    const [loading, setLoading] = useState(false);
    const [userRating, setUserRating] = useState(0);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<TCourseRatingModalValidator>({
        resolver: zodResolver(CourseRatingModalValidator),
    });

    const onSubmit = async (formData: TCourseRatingModalValidator) => {
        if (userRating === 0) {
            toast.error('Please select a rating');
            return;
        }

        setLoading(true);

        try {
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/courseRatings`,
                // `http://localhost:3001/api/courseRatings`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    credentials: 'include', // cookies if logged in
                    body: JSON.stringify({
                        courseId: course.id,
                        title: course.title,
                        orderId: course.orderID, // ya actual orderId
                        // userRating: userRating,
                        // review: formData.review,
                        interestedCourse: formData.interested,
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data?.errors?.[0]?.message || 'Failed to submit rating');
            }

            toast.success('Thank you for your feedback! ⭐');
            onSuccess?.();
            onClose();

        } catch (error) {
            console.error('Course rating error:', error);
            toast.error(
                error instanceof Error ? error.message : 'Something went wrong'
            );
        } finally {
            setLoading(false);
        }
    };


    // console.log(userRating, "??????rate");


    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[425px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>
                        Rate our course
                    </DialogTitle>
                    <DialogDescription>
                        <div className="space-y-2 mt-2">
                            <p className="font-semibold">{course.title}</p>
                        </div>
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="rating">Rate Us *</Label>
                        <StarRating asOutputComp={true} outRating={setUserRating} initialRating={0} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="review">Review Us *</Label>
                        {/* <Input
                            id="review"
                            type="text"
                            placeholder="Write a review about us"
                            {...register("review")}
                            disabled={loading}
                        /> */}
                        <Textarea
                            id="review"
                            name="review"
                            placeholder="Write a review about us"
                            {...register("review")}
                            // value={formData.query}
                            // onChange={handleChange}
                            className="min-h-[140px] bg-background/50 border-border focus:border-primary transition-colors resize-none"
                            rows={6}
                            disabled={loading}
                        />
                        {errors.review && (
                            <p className="text-sm text-red-500">{errors.review.message}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="interested">More Interested Courses *</Label>
                        {/* <Input
                            id="interested"
                            type="text"
                            placeholder="Enter your interested course names"
                            {...register("interested")}
                            disabled={loading}

                        /> */}
                        <Textarea
                            id="interested"
                            name="interested"
                            placeholder="Enter your interested course names"
                            {...register("interested")}
                            // value={formData.query}
                            // onChange={handleChange}
                            className="min-h-[140px] bg-background/50 border-border focus:border-primary transition-colors resize-none"
                            rows={6}
                            disabled={loading}
                        />
                        {errors.interested && (
                            <p className="text-sm text-red-500">{errors.interested.message}</p>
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
}

export default CourseRatingModal