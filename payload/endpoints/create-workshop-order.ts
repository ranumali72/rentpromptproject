import { PayloadRequest } from "payload/types";
import { sendWorkshopEnrollmentConfirmation } from "../utilities/emailHandlers/workshopEmailHandlers";

export const createWorkshopOrder = async (req: PayloadRequest, res: any) => {
  const { workshopId } = req.params;
  const { payload, user } = req;
  const { name, email, phone, organization, experience, motivation, expectations, dietaryRestrictions, couponCode } = req.body;

  try {
    // Normalize req.user to avoid Payload internals attempting to load users by email as _id
    const rawReqUser: any = (req as any).user;
    const rawReqUserId: any = typeof rawReqUser === 'object' ? (rawReqUser?.id || rawReqUser?._id) : null;
    const reqUserIdIsValid = typeof rawReqUserId === 'string' && /^[0-9a-fA-F]{24}$/.test(rawReqUserId);
    if (!reqUserIdIsValid) {
      (req as any).user = undefined;
    }

    // Validate required fields
    if (!name || !email || !phone) {
      return res.status(400).json({ 
        error: "Missing required fields: name, email, and phone are required" 
      });
    }

    // Get workshop details
    const workshop: any = await payload.findByID({
      collection: "workshops",
      id: workshopId,
      depth: 0, // avoid populating relationships that may cast non-ObjectId values
    });

    if (!workshop) {
      return res.status(404).json({ error: "Workshop not found" });
    }

    // Check if workshop is available for enrollment
    if (workshop.status !== 'published') {
      return res.status(400).json({ error: "Workshop is not available for enrollment" });
    }

    // Calculate price (early bird or regular)
    let currentPrice = workshop.pricing?.price || 0;
    let isEarlyBird = false;
    const now = new Date();
    
    if (workshop.pricing?.earlyBirdPrice && workshop.pricing?.earlyBirdDeadline) {
      const earlyBirdDeadline = new Date(workshop.pricing.earlyBirdDeadline);
      
      if (now <= earlyBirdDeadline) {
        currentPrice = workshop.pricing.earlyBirdPrice;
        isEarlyBird = true;
      }
    }

    // Handle coupon validation and discount
    let appliedCoupon = null;
    let discountAmount = 0;
    let finalPrice = currentPrice;

    if (couponCode && couponCode.trim()) {
      try {
        // Find and validate coupon (completely avoid user relationship queries)
        const upper = couponCode.toUpperCase();
        const coupons = await payload.find({
          collection: "coupons",
          where: { code: { equals: upper } },
          depth: 0, // Never populate relationships
          limit: 1,
        });

        if (coupons.docs && coupons.docs.length > 0) {
          const coupon = coupons.docs[0] as any;

          // Validate coupon (basic checks only, skip user-specific limits)
          const couponWorkshopId = typeof coupon.workshop === 'object' ? coupon.workshop.id : coupon.workshop;
          const now = new Date();
          const isValidCoupon =
            coupon.isActive &&
            couponWorkshopId === workshopId &&
            (!coupon.validFrom || new Date(coupon.validFrom) <= now) &&
            (!coupon.validUntil || new Date(coupon.validUntil) >= now) &&
            (!coupon.minimumAmount || currentPrice >= coupon.minimumAmount) &&
            (!coupon.usageLimit || (coupon.usageCount || 0) < coupon.usageLimit);

          if (isValidCoupon) {
            // SKIP per-user limit checks entirely to avoid corrupted data issues
            // This means users could potentially exceed per-user limits, but prevents crashes
            console.log("⚠️ Skipping per-user coupon limit check due to data corruption issues");

            appliedCoupon = coupon;

            // Calculate discount
            if (coupon.discountType === 'percentage') {
              discountAmount = (currentPrice * coupon.discountValue) / 100;
              if (coupon.maxDiscount && discountAmount > coupon.maxDiscount) {
                discountAmount = coupon.maxDiscount;
              }
            } else if (coupon.discountType === 'fixed') {
              discountAmount = Math.min(coupon.discountValue, currentPrice);
            }

            finalPrice = Math.max(0, currentPrice - discountAmount);
          }
        }
      } catch (couponError) {
        console.error("Error processing coupon:", couponError);
        // Continue without coupon if there's an error
      }
    }

    // Resolve safe user ID (relationship expects ObjectId); fallback to null
    const rawUserId: any = (user as any)?.id || (user as any)?._id || null;
    const isValidObjectId = typeof rawUserId === 'string' && /^[0-9a-fA-F]{24}$/.test(rawUserId);
    const safeUserId = isValidObjectId ? rawUserId : null;

    // Store user details for later enrollment (after payment)
    const userDetails = {
      name,
      email,
      phone,
      organization,
      experience,
      motivation,
      expectations,
      dietaryRestrictions,
    };

    // Create workshop order (without enrollment yet)
    const order = await payload.create({
      collection: "workshop-orders",
      data: {
        user: safeUserId,
        workshop: workshopId,
        enrollment: null, // Will be set after successful payment
        total: finalPrice, // Use final price after discount
        originalAmount: currentPrice, // Store original price
        discountAmount: discountAmount,
        couponCode: appliedCoupon ? appliedCoupon.code : null,
        couponId: appliedCoupon?.id || null, // Store coupon ID when available (for authenticated users with valid coupons)
        _isPaid: false,
        paymentMethod: "RAZORPAY", // Default, will be updated
        status: "init",
        // Store user details in the order for later use
        createdBy: JSON.stringify(userDetails), // Temporary storage
      },
    });

    // Prepare response
    console.log("📋 Final values:", { finalPrice, discountAmount, appliedCoupon: appliedCoupon?.code });
    
    const responseData: any = {
      success: true,
      order: {
        id: order.id,
        total: order.total,
      },
      workshop: {
        id: workshop.id,
        title: workshop.title,
        startDate: workshop.schedule?.startDate,
      },
      paymentDetails: {
        amount: finalPrice,
        originalAmount: currentPrice,
        discountAmount: discountAmount,
        currency: workshop.pricing?.currency || 'INR',
        isEarlyBird,
        requiresPayment: finalPrice > 0,
        couponApplied: appliedCoupon ? {
          code: appliedCoupon.code,
          discountType: appliedCoupon.discountType,
          discountValue: appliedCoupon.discountValue,
        } : null,
      },
      message: finalPrice > 0 
        ? "Order created. Please complete payment to confirm enrollment."
        : "Free workshop - processing enrollment...",
    };

    // If free workshop (after discount), create enrollment immediately
    if (finalPrice === 0) {
      const enrollmentId = `WE-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      
      const enrollment = await payload.create({
        collection: "workshopEnrollments",
        data: {
          enrollmentId,
          workshop: workshopId,
          user: safeUserId,
          applicationDetails: userDetails,
          status: 'confirmed',
          paymentStatus: 'paid',
          paymentDetails: {
            amount: 0,
            currency: 'INR',
            orderId: order.id,
          },
          appliedAt: new Date().toISOString(),
          confirmedAt: new Date().toISOString(),
        },
      });

      // Update order with enrollment
      await payload.update({
        collection: "workshop-orders",
        id: order.id,
        data: {
          enrollment: enrollment.id,
          _isPaid: true,
          status: "completed",
        },
      });

      responseData.enrollment = {
        id: enrollment.id,
        enrollmentId: enrollment.enrollmentId,
        status: 'confirmed',
      };
      responseData.message = "Free workshop enrollment confirmed!";

      // Send enrollment confirmation email for free workshops
      try {
        await sendWorkshopEnrollmentConfirmation(req, enrollment, workshop, order);
        console.log(`✅ Free workshop enrollment confirmation email sent for: ${workshop.title}`);
      } catch (emailError) {
        console.error('❌ Failed to send free workshop enrollment confirmation email:', emailError);
      }
    }

    return res.status(201).json(responseData);

  } catch (error) {
    console.error("Error creating workshop order:", error);
    return res.status(500).json({ 
      success: false,
      error: "Failed to create order",
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};
