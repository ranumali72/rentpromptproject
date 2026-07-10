'use client';

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

// ── Country config (other countries commented out — enable when needed) ────────
// const COUNTRIES = [
//   { code: 'IN', flag: '🇮🇳', name: 'India',        dial: '+91',  regex: /^[6-9]\d{9}$/,   maxLen: 10, placeholder: '9876543210'  },
//   { code: 'US', flag: '🇺🇸', name: 'USA',          dial: '+1',   regex: /^[2-9]\d{9}$/,   maxLen: 10, placeholder: '2345678901'  },
//   { code: 'CA', flag: '🇨🇦', name: 'Canada',       dial: '+1',   regex: /^[2-9]\d{9}$/,   maxLen: 10, placeholder: '6045678901'  },
//   { code: 'GB', flag: '🇬🇧', name: 'UK',           dial: '+44',  regex: /^7\d{9}$/,        maxLen: 10, placeholder: '7123456789'  },
//   { code: 'AU', flag: '🇦🇺', name: 'Australia',    dial: '+61',  regex: /^4\d{8}$/,        maxLen:  9, placeholder: '412345678'   },
//   { code: 'FR', flag: '🇫🇷', name: 'France',       dial: '+33',  regex: /^[67]\d{8}$/,     maxLen:  9, placeholder: '612345678'   },
//   { code: 'DE', flag: '🇩🇪', name: 'Germany',      dial: '+49',  regex: /^1\d{9,10}$/,     maxLen: 11, placeholder: '15123456789' },
//   { code: 'AE', flag: '🇦🇪', name: 'UAE',          dial: '+971', regex: /^5\d{8}$/,        maxLen:  9, placeholder: '501234567'   },
//   { code: 'SG', flag: '🇸🇬', name: 'Singapore',    dial: '+65',  regex: /^[89]\d{7}$/,     maxLen:  8, placeholder: '81234567'    },
//   { code: 'BR', flag: '🇧🇷', name: 'Brazil',       dial: '+55',  regex: /^9\d{10}$/,       maxLen: 11, placeholder: '91198765432' },
//   { code: 'ZA', flag: '🇿🇦', name: 'South Africa', dial: '+27',  regex: /^6\d{8}$/,        maxLen:  9, placeholder: '612345678'   },
//   { code: 'NZ', flag: '🇳🇿', name: 'New Zealand',  dial: '+64',  regex: /^2\d{8,9}$/,      maxLen: 10, placeholder: '212345678'   },
// ] as const;

// ── India only (active) ───────────────────────────────────────────────────────
const INDIA = {
  flag:        '🇮🇳',
  name:        'India',
  dial:        '+91',
  regex:       /^[6-9]\d{9}$/,   // starts with 6-9, exactly 10 digits
  maxLen:      10,
  placeholder: '9876543210',
};

// ── Zod schema ────────────────────────────────────────────────────────────────
const EnrollSchema = z.object({
  name:  z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(1, 'Phone number is required'),
});
type TEnrollSchema = z.infer<typeof EnrollSchema>;

// ── Props ─────────────────────────────────────────────────────────────────────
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
  showCancelButton?: boolean;
}

// ═════════════════════════════════════════════════════════════════════════════
const EnrollModal = ({ workshop, isOpen, onClose, showCancelButton = true }: EnrollModalProps) => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [phoneValue, setPhoneValue] = useState('');
  const [phoneError, setPhoneError] = useState('');

  const { register, handleSubmit, setError, setValue, formState: { errors }, reset } =
    useForm<TEnrollSchema>({
      resolver: zodResolver(EnrollSchema),
    });

  useEffect(() => {
    if (isOpen) {
      reset();
      setPhoneValue('');
      setPhoneError('');
      
      // Meta Pixel Event: InitiateCheckout (Enroll Now click)
      if (typeof window !== 'undefined' && (window as any).fbq) {
        (window as any).fbq('track', 'InitiateCheckout', {
          content_name: workshop.title,
          content_ids: [workshop.id],
          currency: workshop.pricing?.currency || 'INR',
          value: workshop.pricing?.price || 0
        });
        (window as any).fbq('trackCustom', 'EnrollNowClick', {
          content_name: workshop.title,
          currency: workshop.pricing?.currency || 'INR',
          value: workshop.pricing?.price || 0
        });
      }
    }
  }, [isOpen, reset, workshop.title, workshop.id, workshop.pricing]);

  // ── Digits only, max 10 ───────────────────────────────────────────────────
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits  = e.target.value.replace(/\D/g, '');
    const clamped = digits.slice(0, INDIA.maxLen);
    setPhoneValue(clamped);
    setValue('phone', clamped);
    setPhoneError('');
  };

  // ── Validate India number ─────────────────────────────────────────────────
  const validatePhone = (): boolean => {
    if (!INDIA.regex.test(phoneValue)) {
      setPhoneError(`Enter a valid 10-digit Indian mobile number (e.g. ${INDIA.placeholder})`);
      return false;
    }
    return true;
  };

  // ── Submit ────────────────────────────────────────────────────────────────
  const onSubmit = async (formData: TEnrollSchema) => {
    if (!validatePhone()) return;
    setIsLoading(true);

    const fullPhone = `${INDIA.dial}${phoneValue}`;

    try {
      const price   = workshop.pricing?.price || 0;
      const baseUrl = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL;
      if (!baseUrl) { toast.error('Configuration error.'); return; }

      const orderEndpoint = new URL(
        `/api/workshops/create-workshop-order/${workshop.id}`, baseUrl
      ).toString();

      const orderResponse = await fetch(orderEndpoint, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name:       formData.name,
          email:      formData.email,
          phone:      fullPhone,
          workshopId: workshop.id,
        }),
      });

      if (!orderResponse.ok) {
        const errorText = await orderResponse.text();
        let errorData: any;
        try   { errorData = JSON.parse(errorText); }
        catch { errorData = { error: errorText };   }

        if (orderResponse.status === 404) {
          toast.info('Redirecting to checkout...');
          const p = new URLSearchParams({
            type: 'workshop', packageId: workshop.id,
            packageName:    workshop.title || 'Workshop',
            packageAmount:  price.toString(),
            originalAmount: price.toString(),
            discountAmount: '0',
            currency:       'INR',
            userName:       formData.name,
            userEmail:      formData.email,
            userPhone:      fullPhone,
            workshopTitle:  workshop.title,
          });
          router.push(`/checkout/workshop?${p.toString()}`); return;

        } else if (orderResponse.status === 401 || orderResponse.status === 403) {
          toast.success('Enrollment request submitted! We will contact you shortly.');
          router.push(
            `/thank-you/workshop-success?name=${encodeURIComponent(formData.name)}&workshop=${encodeURIComponent(workshop.title)}`
          );
          onClose(); return;

        } else {
          if (errorData?.duplicateFields && Array.isArray(errorData.duplicateFields)) {
            errorData.duplicateFields.forEach((field: any) => {
              if (field === 'email' || field === 'phone')
                setError(field as 'email' | 'phone', { type: 'manual', message: 'already used' });
            });
            return;
          }
          toast.error(
            errorData?.errors?.[0]?.message || errorData?.message || errorData?.error || 'Failed to create order'
          );
          return;
        }
      }

      const orderResult = await orderResponse.json();
      if (!orderResult.success) {
        toast.error(orderResult.error || 'Failed to create order. Please try again.');
        return;
      }

      if (price === 0 || orderResult.isFree) {
        toast.success('Enrollment confirmed! Check your email for details.');
        router.push(
          `/thank-you/workshop-success?orderId=${orderResult.order?.id}&workshopId=${workshop.id}&enrollmentId=${orderResult.enrollmentId}`
        );
        onClose(); return;
      }

      // Meta Pixel Event: ProceedToCheckout / AddPaymentInfo
      if (typeof window !== 'undefined' && (window as any).fbq) {
        (window as any).fbq('track', 'AddPaymentInfo', {
          content_name: workshop.title,
          currency: workshop.pricing?.currency || 'INR',
          value: price
        });
        (window as any).fbq('trackCustom', 'ProceedToCheckoutClick', {
          content_name: workshop.title,
          currency: workshop.pricing?.currency || 'INR',
          value: price
        });
      }

      const cp = new URLSearchParams({
        packageId:     workshop.id,
        packageName:   workshop.title,
        packageAmount: (orderResult.paymentDetails?.amount || price).toString(),
        userName:      formData.name,
        userEmail:     formData.email,
        userPhone:     fullPhone,
        orderId:       orderResult.order?.id || '',
      });
      toast.success('Order created! Redirecting to checkout...');
      router.push(`/checkout/workshop?${cp.toString()}`);
      onClose();

    } catch {
      toast.error('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  const price    = workshop.pricing?.price ?? 0;
  const currency = (workshop.pricing?.currency ?? 'INR').replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'INR';

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[100] flex justify-center items-center p-4">
      <div className="bg-card border border-border dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">

        {/* Scrollable content */}
        <div className="overflow-y-auto flex-1 p-4 sm:p-6 md:p-8">

          {/* Header */}
          <div className="flex justify-between items-start mb-4 sm:mb-6">
            <div className="flex-1 pr-4">
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-muted-foreground dark:text-white line-clamp-2">
                Enroll in {workshop.title}
              </h2>
              <p className="text-base sm:text-lg text-muted-foreground dark:text-gray-300 mt-1">
                Price:{' '}
                <span className="font-extrabold text-white text-xl dark:text-indigo-400">
                  {new Intl.NumberFormat('en-IN', { style: 'currency', currency, maximumFractionDigits: 0 }).format(price)}
                </span>
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-muted-foreground hover:text-foreground dark:hover:text-gray-200 transition-colors flex-shrink-0"
            >
              <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Form */}
          <form id="enroll-form" onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              {/* Full Name */}
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-foreground dark:text-gray-300 mb-1">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  {...register('name')}
                  id="name"
                  placeholder="Enter your full name"
                  className="w-full px-4 py-2 rounded-md border border-input dark:border-gray-600 focus:border-primary focus:outline-none text-foreground dark:text-white bg-background dark:bg-gray-800"
                />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
                {!errors.name && <p className="text-xs text-muted-foreground mt-1">Ex: John Doe</p>}
              </div>

              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-foreground dark:text-gray-300 mb-1">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <input
                  {...register('email')}
                  id="email"
                  type="email"
                  placeholder="Enter your valid email address"
                  className="w-full px-4 py-2 rounded-md border border-input dark:border-gray-600 focus:border-primary focus:outline-none text-foreground dark:text-white bg-background dark:bg-gray-800"
                />
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
                {!errors.email && <p className="text-xs text-muted-foreground mt-1">Ex: johndoe@gmail.com</p>}
              </div>

              {/* Phone — India only (static +91 prefix, no dropdown) */}
              <div className="md:col-span-2">
                <label htmlFor="phone" className="block text-sm font-medium text-foreground dark:text-gray-300 mb-1">
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <div className="flex rounded-md border border-input dark:border-gray-600 overflow-hidden focus-within:ring-1 focus-within:ring-primary focus-within:border-primary">
                  {/* Static India prefix */}
                  <div className="flex items-center gap-1.5 px-3 py-2 bg-gray-100 dark:bg-gray-700 border-r border-input dark:border-gray-600 flex-shrink-0 select-none">
                    <span className="text-lg leading-none">{INDIA.flag}</span>
                    <span className="text-sm font-medium text-foreground dark:text-white">{INDIA.dial}</span>
                  </div>
                  {/* Number input */}
                  <input
                    id="phone"
                    type="tel"
                    inputMode="numeric"
                    value={phoneValue}
                    onChange={handlePhoneChange}
                    placeholder="Enter your 10-digit phone number"
                    maxLength={INDIA.maxLen}
                    className="flex-1 px-4 py-2 bg-background dark:bg-gray-800 text-foreground dark:text-white placeholder:text-muted-foreground focus:outline-none"
                  />
                </div>
                {phoneError && <p className="text-red-500 text-xs mt-1">{phoneError}</p>}
                {errors.phone && !phoneError && (
                  <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>
                )}
                {!phoneError && !errors.phone && <p className="text-xs text-muted-foreground mt-1">Ex: 1234567890</p>}
              </div>

            </div>
          </form>
        </div>

        {/* Footer — always visible */}
        <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 px-4 sm:px-6 md:px-8 py-4 border-t border-border dark:border-gray-700 flex-shrink-0">
          {showCancelButton && (
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-6 py-2.5 text-sm font-medium text-muted-foreground dark:text-gray-200 bg-muted dark:bg-gray-700 rounded-md hover:bg-muted/80 dark:hover:bg-gray-600 transition-colors"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            form="enroll-form"
            disabled={isLoading}
            className="w-full sm:w-auto bg-indigo-600 text-white py-2.5 px-6 rounded-lg flex items-center justify-center gap-2 hover:bg-indigo-700 transition disabled:opacity-50"
          >
            <span>{isLoading ? 'Processing...' : (price === 0 ? 'Enroll Now' : 'Proceed to Payment')}</span>
          </button>
        </div>

      </div>
    </div>
  );
};

export default EnrollModal;

