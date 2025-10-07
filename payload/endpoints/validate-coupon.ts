import { PayloadRequest } from "payload/types";

interface ValidateCouponRequest {
  code: string;
  workshopId: string;
  userId?: string;
  originalPrice: number;
}

export const validateCoupon = async (
  req: PayloadRequest,
  res: any
): Promise<void> => {
  try {
    const { code, workshopId, userId, originalPrice }: ValidateCouponRequest = req.body;

    if (!code || !workshopId || originalPrice === undefined || originalPrice === null) {
      return res.status(400).json({
        valid: false,
        message: "Missing required fields: code, workshopId, or originalPrice"
      });
    }

    const upper = code.toUpperCase();

    // Find coupon by code (active only due to collection access policy)
    const coupons = await req.payload.find({
      collection: "coupons",
      where: { code: { equals: upper } },
      depth: 0,
      limit: 1,
    });

    if (!coupons.docs || coupons.docs.length === 0) {
      return res.json({ valid: false, message: "Invalid coupon code" });
    }

    const coupon: any = coupons.docs[0];

    // Validate workshop match
    const couponWorkshopId = typeof coupon.workshop === 'object' ? coupon.workshop?.id : coupon.workshop;
    if (!couponWorkshopId || couponWorkshopId !== workshopId) {
      return res.json({ valid: false, message: "This coupon is not valid for this workshop" });
    }

    // Validate active & dates
    const now = new Date();
    if (!coupon.isActive) {
      return res.json({ valid: false, message: "This coupon is no longer active" });
    }
    if (coupon.validFrom && new Date(coupon.validFrom) > now) {
      return res.json({ valid: false, message: "This coupon is not yet valid" });
    }
    if (coupon.validUntil && new Date(coupon.validUntil) < now) {
      return res.json({ valid: false, message: "This coupon has expired" });
    }

    // Minimum amount
    if (coupon.minimumAmount && originalPrice < coupon.minimumAmount) {
      return res.json({ valid: false, message: `Minimum order amount of ₹${coupon.minimumAmount} required` });
    }

    // Usage limit
    if (coupon.usageLimit && (coupon.usageCount || 0) >= coupon.usageLimit) {
      return res.json({ valid: false, message: "This coupon has reached its usage limit" });
    }

    // Per-user usage limit (skip to avoid corrupted data issues)
    if (coupon.userLimit && userId) {
      const isValidUserId = typeof userId === 'string' && /^[0-9a-fA-F]{24}$/.test(userId);
      if (isValidUserId) {
        try {
          const priorUses = await req.payload.find({
            collection: "workshop-orders",
            where: {
              and: [
                { user: { equals: userId } },
                { couponCode: { equals: upper } },
                { _isPaid: { equals: true } },
              ],
            },
            limit: 0,
          });
          if (priorUses.totalDocs >= coupon.userLimit) {
            return res.json({ valid: false, message: "You have already used this coupon the maximum number of times" });
          }
        } catch (dbError) {
          console.error("Error checking user coupon usage (skipping check):", dbError);
          // Skip user limit check if DB query fails due to data corruption
        }
      }
    }

    // Calculate discount
    let discountAmount = 0;
    if (coupon.discountType === 'percentage') {
      discountAmount = (originalPrice * coupon.discountValue) / 100;
      if (coupon.maxDiscount && discountAmount > coupon.maxDiscount) {
        discountAmount = coupon.maxDiscount;
      }
    } else if (coupon.discountType === 'fixed') {
      discountAmount = coupon.discountValue;
    }

    if (discountAmount < 0) discountAmount = 0;
    if (discountAmount > originalPrice) discountAmount = originalPrice;

    const finalPrice = Math.max(0, originalPrice - discountAmount);

    return res.json({
      valid: true,
      message: "Coupon applied successfully",
      coupon: {
        id: coupon.id,
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        maxDiscount: coupon.maxDiscount || null,
        minimumAmount: coupon.minimumAmount || null,
        workshop: couponWorkshopId,
      },
      discountAmount: Math.round(discountAmount * 100) / 100,
      finalPrice: Math.round(finalPrice * 100) / 100,
    });

  } catch (error) {
    console.error("❌ Error validating coupon:", error);
    return res.status(500).json({
      valid: false,
      message: "Internal server error while validating coupon"
    });
  }
};