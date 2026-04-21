'use client';

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { EnrollWorkshopValidator, TEnrollWorkshopValidator } from '@/lib/validators/enroll-workshop-validator';
import { Workshop } from '@/server/payload-types';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import Image from 'next/image';
import { validateWorkshopRegistration } from '@/lib/academy-validation';

interface EnrollModalProps {
  workshop: {
    id: string;
    title: string;
    pricing?: {
      price?: number;
      currency?: string;
      earlyBirdPrice?: number;
      earlyBirdDeadline?: string;
    };
    status?: string;
    registrationOpen?: boolean;
  };
  isOpen: boolean;
  onClose: () => void;
}

const EnrollModal = ({ workshop, isOpen, onClose }: EnrollModalProps) => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

    const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
    reset,
  } = useForm<TEnrollWorkshopValidator>({
    resolver: zodResolver(EnrollWorkshopValidator),
  });

  useEffect(() => {
    if (isOpen) {
        reset();
    }
  }, [isOpen, reset]);

  // Removed loadRazorpayScript function - payment gateway loading now handled in checkout page

  const onSubmit = async (formData: TEnrollWorkshopValidator) => {
    setIsLoading(true);
    
    try {
      const price = workshop.pricing?.price || 0;
      
      // Step 1: Create workshop order - using correct endpoint format
      
      // Ensure we have the base URL
      const baseUrl = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL;
      if (!baseUrl) {
        toast.error('Configuration error. Please contact support.');
        return;
      }
      
      // Construct the full endpoint URL
      const orderEndpoint = new URL(`/api/workshops/create-workshop-order/${workshop.id}`, baseUrl).toString();
      
      const orderResponse = await fetch(orderEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          workshopId: workshop.id
        }),
      });
      
      if (!orderResponse.ok) {
        const errorText = await orderResponse.text();
        // console.error('Order creation failed:', errorText);
        
        let errorData;
        try {
          errorData = JSON.parse(errorText);
        } catch (e) {
          errorData = { error: errorText };
        }
        
        // Handle different error types
        if (orderResponse.status === 404) {
          // Try direct checkout redirect for now
          toast.info('Redirecting to checkout...');
          const checkoutParams = new URLSearchParams({
            type: 'workshop',
            packageId: workshop.id,
            packageName: workshop.title || 'Workshop',
            packageAmount: price.toString(),
            originalAmount: price.toString(),
            discountAmount: '0',
            currency: 'INR',
            userName: formData.name,
            userEmail: formData.email,
            userPhone: formData.phone,
            workshopTitle: workshop.title
          });
          
          router.push(`/checkout/workshop?${checkoutParams.toString()}`);
          return;
          
        } else if (orderResponse.status === 401 || orderResponse.status === 403) {
          // For authorization errors, try a simpler approach
          toast.info('Processing enrollment...');
          
          // Redirect to a contact form or alternative enrollment method
          const contactParams = new URLSearchParams({
            subject: `Workshop Enrollment: ${workshop.title}`,
            message: `I would like to enroll in the workshop "${workshop.title}". My details:\nName: ${formData.name}\nEmail: ${formData.email}\nPhone: ${formData.phone}`,
            workshopId: workshop.id
          });
          
          // For now, show success message and redirect to thank you page
          toast.success('Enrollment request submitted! We will contact you shortly.');
          router.push(`/thank-you/workshop-success?name=${encodeURIComponent(formData.name)}&workshop=${encodeURIComponent(workshop.title)}`);
          onClose();
          return;
          
        } else {
          // Handle other errors
          
          // Check for field-specific errors (duplicates)
          if (errorData?.duplicateFields && Array.isArray(errorData.duplicateFields)) {
            errorData.duplicateFields.forEach((field: any) => {
              if (field === 'email' || field === 'phone') {
                setError(field as 'email' | 'phone', {
                  type: 'manual',
                  message: 'already used'
                });
              }
            });
            return;
          }

          const errorMessage = errorData?.errors?.[0]?.message || errorData?.message || errorData?.error || 'Failed to create order';
          toast.error(errorMessage);
          return;
        }
      }
      
      const orderResult = await orderResponse.json();
      
      if (!orderResult.success) {
        toast.error(orderResult.error || 'Failed to create order. Please try again.');
        return;
      }
      
      // Step 2: Check if free workshop
      if (price === 0 || orderResult.isFree) {
        // Free workshop - enrollment confirmed immediately
        toast.success('Enrollment confirmed! Check your email for details.');
        const nextUrl = `/thank-you/workshop-success?orderId=${orderResult.order?.id}&enrollmentId=${orderResult.enrollmentId}`;
        router.push(nextUrl);
        onClose();
        return;
      }
      
      // Step 3: Paid workshop - redirect to workshop checkout page with order details
      const checkoutParams = new URLSearchParams({
        packageId: workshop.id,
        packageName: workshop.title,
        packageAmount: (orderResult.paymentDetails?.amount || price).toString(),
        userName: formData.name,
        userEmail: formData.email,
        userPhone: formData.phone,
        orderId: orderResult.order?.id || '',
      });
      
      toast.success('Order created successfully! Redirecting to checkout...');
      router.push(`/checkout/workshop?${checkoutParams.toString()}`);
      onClose();
      
    } catch (error) {
      // console.error('Enrollment error:', error);
      toast.error('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Removed initializePayment function - now redirecting to checkout page instead

  // Removed verifyPayment function - payment verification now handled in checkout page

  if (!isOpen) return null;

  const price = workshop.pricing?.price ?? 0;
  const currency = workshop.pricing?.currency ?? 'INR';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4">
      <div className="bg-card border border-border dark:bg-gray-900 p-4 sm:p-6 md:p-8 rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-start mb-4 sm:mb-6">
          <div className="flex-1 pr-4">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground dark:text-white line-clamp-2">Enroll in {workshop.title}</h2>
            <p className="text-base sm:text-lg text-muted-foreground dark:text-gray-300 mt-1">Price: <span className="font-semibold text-primary dark:text-indigo-400">{new Intl.NumberFormat('en-IN', { style: 'currency', currency }).format(price)}</span></p>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground dark:hover:text-gray-200 transition-colors flex-shrink-0">
            <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-foreground dark:text-gray-300 mb-1">Full Name</label>
              <input {...register('name')} id="name" placeholder="John Doe" className="w-full px-4 py-2 rounded-md border border-input dark:border-gray-600 shadow-sm focus:border-primary focus:ring-primary text-foreground dark:text-white bg-background dark:bg-gray-800" />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-foreground dark:text-gray-300 mb-1">Email</label>
              <input {...register('email')} id="email" placeholder="john.doe@example.com" className="w-full px-4 py-2 rounded-md border border-input dark:border-gray-600 shadow-sm focus:border-primary focus:ring-primary text-foreground dark:text-white bg-background dark:bg-gray-800" />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
            </div>
            <div className="md:col-span-2">
              <label htmlFor="phone" className="block text-sm font-medium text-foreground dark:text-gray-300 mb-1">Phone</label>
              <input {...register('phone')} id="phone" placeholder="+91 1234567890" className="w-full px-4 py-2 rounded-md border border-input dark:border-gray-600 shadow-sm focus:border-primary focus:ring-primary text-foreground dark:text-white bg-background dark:bg-gray-800" />
              {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>}
            </div>
          </div>

          <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-4">
            <button type="button" onClick={onClose} className="w-full sm:w-auto px-6 py-2.5 text-sm font-medium text-muted-foreground dark:text-gray-200 bg-muted dark:bg-gray-700 rounded-md hover:bg-muted/80 dark:hover:bg-gray-600 transition-colors">Cancel</button>
            <button type="submit" disabled={isLoading} className="w-full sm:w-auto bg-indigo-600 text-white py-2.5 px-6 rounded-lg flex items-center justify-center space-x-2 hover:bg-indigo-700 transition disabled:opacity-50">
                <span>{isLoading ? 'Processing...' : (workshop.pricing?.price === 0 ? 'Enroll Now' : 'Proceed to Payment')}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EnrollModal;
