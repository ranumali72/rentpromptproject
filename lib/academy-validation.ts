// Academy System Frontend Validation Logic
// Based on comprehensive frontend logic guidelines

import { attributionPayload } from '@/lib/attribution';

export interface CourseListItem {
  id: string;
  title: string;
  description: string;
  cost: number;
  level: string;
  time: string;
  status: string;
  shortDescription?: string;
  isFree?: boolean;
  instructor?: { name: string };
}

export interface WorkshopListItem {
  id: string;
  title: string;
  shortDescription: string;
  startDate: string;
  duration: number;
  price: number;
  isFree: boolean;
  mode: 'online' | 'offline' | 'hybrid';
  enrollmentCount: number;
  spotsLeft: number;
  isFull: boolean;
  isUpcoming: boolean;
  registrationOpen: boolean;
  status: string;
  category?: any;
  tags?: any[];
}

export interface CustomerDetails {
  name: string;
  email: string;
  phone: string;
}

export interface WorkshopFilters {
  showPast?: boolean;
  mode?: 'online' | 'offline' | 'hybrid';
  priceRange?: 'free' | 'paid';
  category?: string;
  excludeSlug?: string;
}

export interface UIState {
  loading: {
    courses: boolean;
    workshops: boolean;
    courseDetails: boolean;
    workshopDetails: boolean;
    enrollment: boolean;
    payment: boolean;
    couponValidation: boolean;
  };
  errors: {
    [key: string]: string | null;
  };
  success: {
    [key: string]: string | null;
  };
}

// ✅ Course List Validation (Generic version for any course object)
export const validateCourseList = (courses: any[]) => {
  return courses.filter(course => {
    // ✅ Only show approved courses
    if (course.status && course.status !== 'approved') return false;
    
    // ✅ Must have required fields
    if (!course.title || (!course.description && !course.shortDescription)) return false;
    
    // ✅ Valid pricing
    if (course.cost < 0) return false;
    
    return true;
  });
};

// ✅ Course Access Validation
export const validateCourseAccess = (course: any, user?: any) => {
  // ✅ Course must exist
  if (!course) return { canAccess: false, reason: 'Course not found' };
  
  // ✅ Must be approved (unless admin)
  if (course.status !== 'approved' && user?.role !== 'admin') {
    return { canAccess: false, reason: 'Course not available' };
  }
  
  // ✅ Must have required content
  if (!course.title || !course.description) {
    return { canAccess: false, reason: 'Course incomplete' };
  }
  
  return { canAccess: true };
};

// ✅ Workshop Filtering & Validation (Generic version)
export const filterWorkshops = (workshops: any[], filters: WorkshopFilters) => {
  return workshops.filter(workshop => {
    // ✅ Only show published workshops
    if (workshop.status !== 'published') return false;
    
    // ✅ Exclude current workshop if provided
    if (filters.excludeSlug && workshop.slug === filters.excludeSlug) return false;
    
    // ✅ Only upcoming workshops (unless showing past)
    if (filters.showPast !== true && !workshop.isUpcoming) return false;
    
    // ✅ Mode filter
    if (filters.mode && workshop.mode !== filters.mode) return false;
    
    // ✅ Price filter
    if (filters.priceRange) {
      if (filters.priceRange === 'free' && !workshop.isFree) return false;
      if (filters.priceRange === 'paid' && workshop.isFree) return false;
    }
    
    // ✅ Category filter
    if (filters.category && workshop.category?.id !== filters.category) return false;
    
    // ✅ Must have required fields
    if (!workshop.title || !workshop.shortDescription) return false;
    
    return true;
  });
};

// ✅ Workshop Status Logic (Generic version)
export const getWorkshopStatus = (workshop: any) => {
  if (!workshop.isUpcoming) return { status: 'past', color: 'gray', text: 'Completed' };
  if (workshop.isFull) return { status: 'full', color: 'red', text: 'Full' };
  if (!workshop.registrationOpen) return { status: 'closed', color: 'orange', text: 'Registration Closed' };
  if (workshop.spotsLeft <= 5) return { status: 'filling', color: 'yellow', text: `${workshop.spotsLeft} spots left` };
  return { status: 'open', color: 'green', text: 'Registration Open' };
};

// ✅ Workshop Registration Validation
export const validateWorkshopRegistration = (workshop: any, user?: any) => {
  // ✅ Workshop must be published
  if (workshop.status !== 'published') {
    return { canRegister: false, reason: 'Workshop not available' };
  }
  
  // ✅ Registration must be open
  if (!workshop.registrationOpen) {
    return { canRegister: false, reason: 'Registration is closed' };
  }
  
  // ✅ Must have spots available
  if (workshop.capacity?.isFull) {
    return { canRegister: false, reason: 'Workshop is full' };
  }
  
  // ✅ Check if already enrolled
  if (workshop.userEnrollment) {
    return { canRegister: false, reason: 'Already enrolled', enrollmentId: workshop.userEnrollment.enrollmentId };
  }
  
  // ✅ Check if workshop has started
  const now = new Date();
  const startDate = new Date(workshop.schedule?.startDate);
  if (now >= startDate) {
    return { canRegister: false, reason: 'Workshop has already started' };
  }
  
  return { canRegister: true };
};

// ✅ Customer Details Validation
export const validateCustomerDetails = (details: CustomerDetails) => {
  const errors: string[] = [];
  
  // ✅ Name validation
  if (!details.name || details.name.trim().length < 2) {
    errors.push('Name must be at least 2 characters long');
  }
  
  // ✅ Email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!details.email || !emailRegex.test(details.email)) {
    errors.push('Please enter a valid email address');
  }
  
  // ✅ Phone validation
  const phoneRegex = /^[6-9]\d{9}$/; // Indian mobile number
  if (!details.phone || !phoneRegex.test(details.phone.replace(/\D/g, ''))) {
    errors.push('Please enter a valid 10-digit mobile number');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

// ✅ Course Purchase Logic
export const handleCoursePurchase = async (courseId: string, customerDetails: CustomerDetails) => {
  // ✅ Validate customer details
  const validation = validateCustomerDetails(customerDetails);
  if (!validation.isValid) {
    return { success: false, errors: validation.errors };
  }
  
  try {
    // Create order
    const orderResponse = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/create-course-order/${courseId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...customerDetails, ...attributionPayload() })
    });
    
    const order = await orderResponse.json();
    
    // ✅ Check if free course
    if (order.total === 0) {
      // Free course - PDF sent via email
      return { success: true, type: 'free', orderId: order.id };
    }
    
    // Paid course - proceed to payment
    return { success: true, type: 'paid', orderId: order.id };
    
  } catch (error) {
    return { success: false, error: 'Purchase failed' };
  }
};

// ✅ Workshop Enrollment Logic
export const handleWorkshopEnrollment = async (workshopId: string, enrollmentData: any) => {
  // ✅ Validate enrollment data
  const validation = validateCustomerDetails(enrollmentData);
  if (!validation.isValid) {
    return { success: false, errors: validation.errors };
  }
  
  try {
    // Create workshop order
    const orderResponse = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/workshops/create-workshop-order/${workshopId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...enrollmentData, ...attributionPayload() })
    });
    
    const order = await orderResponse.json();
    
    // ✅ Check if free workshop
    if (order.isFree || order.total === 0) {
      // Free workshop - enrollment confirmed immediately
      return { 
        success: true, 
        type: 'free', 
        enrollmentId: order.enrollmentId,
        message: 'Enrollment confirmed! Check your email for details.'
      };
    }
    
    // Paid workshop - return order details for checkout redirect
    return { 
      success: true, 
      type: 'paid', 
      orderId: order.id,
      orderData: order,
      redirectToCheckout: true
    };
    
  } catch (error) {
    return { success: false, error: 'Enrollment failed' };
  }
};

// ✅ Payment Initialization
export const initializePayment = async (orderId: string, method: 'razorpay' | 'phonepe', type: 'course' | 'workshop') => {
  try {
    // Use your actual backend endpoints
    const endpoint = method === 'razorpay' 
      ? type === 'workshop'
        ? `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/workshops/init-workshop-razorpay`
        : `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/init-course-razorpay/${orderId}`
      : type === 'workshop'
        ? `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/workshops/init-workshop-phonepe`
        : `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/init-course-phonepe/${orderId}`;
    
    const response = await fetch(endpoint, { method: 'POST' });
    const paymentData = await response.json();
    
    if (method === 'razorpay') {
      return { success: true, data: paymentData };
    } else {
      return { success: true, paymentUrl: paymentData.paymentUrl };
    }
  } catch (error) {
    return { success: false, error: 'Payment initialization failed' };
  }
};

// ✅ Payment Verification
export const verifyPayment = async (paymentData: any, method: 'razorpay' | 'phonepe', type: 'course' | 'workshop') => {
  try {
    // Use your actual backend endpoints
    const endpoint = method === 'razorpay' 
      ? type === 'workshop'
        ? `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/workshops/verify-workshop-razorpay`
        : `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/verify-course-razorpay`
      : type === 'workshop'
        ? `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/workshops/verify-workshop-phonepe/${paymentData.txnId || ''}`
        : `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/verify-course-phonepe`;
    
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(paymentData)
    });
    
    const result = await response.json();
    
    if (result.success) {
      // ✅ Payment successful
      return {
        success: true,
        type: result.type, // 'course' or 'workshop'
        enrollmentId: result.enrollmentId,
        // pdfUrl removed - sent via email
        message: result.message
      };
    }
    
    return { success: false, error: result.error };
    
  } catch (error) {
    return { success: false, error: 'Payment verification failed' };
  }
};

// ✅ Coupon Validation
export const validateCoupon = async (couponCode: string, workshopId: string, originalPrice: number) => {
  if (!couponCode.trim()) return { isValid: false };
  
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/workshops/validate-coupon`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code: couponCode.toUpperCase(),
        workshopId,
        originalPrice,
        userId: undefined // optional for authenticated users
      })
    });
    
    const result = await response.json();
    
    if (result.success) {
      return {
        isValid: true,
        discount: result.discountAmount,
        finalPrice: result.finalPrice,
        couponDetails: result.coupon
      };
    }
    
    return { isValid: false, error: result.error };
    
  } catch (error) {
    return { isValid: false, error: 'Coupon validation failed' };
  }
};

// ✅ Real-time Coupon Application
export const applyCoupon = (originalPrice: number, couponData: any) => {
  const discount = couponData.discount || 0;
  const finalPrice = Math.max(0, originalPrice - discount);
  
  return {
    originalPrice,
    discount,
    finalPrice,
    savings: discount,
    savingsPercentage: originalPrice > 0 ? Math.round((discount / originalPrice) * 100) : 0
  };
};

// ✅ UI State Management Helper
export const setLoading = (state: UIState, key: keyof UIState['loading'], value: boolean) => {
  return {
    ...state,
    loading: { ...state.loading, [key]: value },
    errors: { ...state.errors, [key]: null } // Clear errors when loading
  };
};

// ✅ Course Card Rendering Logic
export const renderCourseCard = (course: CourseListItem) => {
  const isFree = course.cost === 0;
  const priceDisplay = isFree ? 'FREE' : `₹${course.cost}`;
  
  return {
    title: course.title,
    description: course.description.substring(0, 150) + '...',
    price: priceDisplay,
    level: course.level || 'All Levels',
    ctaText: isFree ? 'Get Free Course' : 'Purchase Course',
    ctaColor: isFree ? 'green' : 'blue'
  };
};
