'use client';

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { EnrollWorkshopValidator, TEnrollWorkshopValidator } from '@/lib/validators/enroll-workshop-validator';
import { Workshop } from '../../../server/payload-types';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import Image from 'next/image';
import Phoenepelogo from '../../../public/phonepe logo.png';
import razorpaylogo from '../../../public/razorpay logo.png';

interface EnrollModalProps {
  workshop: Workshop & {
    actualStatus?: string;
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

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const onSubmit = (formData: TEnrollWorkshopValidator) => {
    // Check if registration is still allowed
    const actualStatus = workshop.actualStatus || workshop.status;
    const canRegister = workshop.registrationOpen && actualStatus === 'published';
    
    if (!canRegister) {
      toast.error('Registration is no longer available for this workshop');
      return;
    }
    
    setIsLoading(true);
    const price = workshop.pricing?.price ?? 0;
    const queryParams = new URLSearchParams({
      packageId: workshop.id, 
      packageName: workshop.title,
      packageAmount: price.toString(),
      packageTax: '0', 
      totalPaidAmount: price.toString(),
      receivedCoins: price.toString(), 
      userName: formData.name,
      userEmail: formData.email,
      userPhone: formData.phone,
      type: 'workshop' 
    });

    router.push(`/checkout?${queryParams.toString()}`);
    onClose();
  };

  if (!isOpen) return null;

  const price = workshop.pricing?.price ?? 0;
  const currency = workshop.pricing?.currency ?? 'INR';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4">
      <div className="bg-card border border-border dark:bg-gray-900 p-8 rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="text-3xl font-bold text-foreground dark:text-white">Enroll in {workshop.title}</h2>
            <p className="text-lg text-muted-foreground dark:text-gray-300 mt-1">Price: <span className="font-semibold text-primary dark:text-indigo-400">{new Intl.NumberFormat('en-IN', { style: 'currency', currency }).format(price)}</span></p>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground dark:hover:text-gray-200 transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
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

          <div className="flex flex-col sm:flex-row justify-end gap-4 pt-4">
            <button type="button" onClick={onClose} className="px-6 py-2 text-sm font-medium text-muted-foreground dark:text-gray-200 bg-muted dark:bg-gray-700 rounded-md hover:bg-muted/80 dark:hover:bg-gray-600 transition-colors">Cancel</button>
            <button type="submit" disabled={isLoading} className="w-full sm:w-auto bg-indigo-600 text-white py-3 px-6 rounded-lg flex items-center justify-center space-x-2 hover:bg-indigo-700 transition disabled:opacity-50">
                <span>Proceed to Checkout</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EnrollModal;
