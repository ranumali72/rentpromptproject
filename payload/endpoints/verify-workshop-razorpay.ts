import { PayloadRequest } from "payload/types";
import crypto from "crypto";
import { checkStatusRazorPayIntent } from "../lib/razorpay";
import { sendWorkshopEnrollmentConfirmation } from "../utilities/emailHandlers/workshopEmailHandlers";

export const verifyWorkshopRazorpay = async (req: PayloadRequest, res: any) => {
  try {
    const { body, payload } = req;
    const { razorpayPaymentId, razorpayOrderId, orderCreationId } = body;

    const shasum = crypto.createHmac("sha256", process.env.RAZORPAY_SECRET);
    shasum.update(razorpayOrderId + "|" + razorpayPaymentId);
    const digest = shasum.digest("hex");

    if (process.env.PAYMENT_MODE === 'prod') {
      if (digest !== req.headers["x-razorpay-signature"]) {
        await payload.update({
          collection: "workshop-orders",
          id: orderCreationId,
          data: { status: "pending" }
        });
        await payload.update({
          collection: "paymentdetails",
          where: { providerTxId: razorpayOrderId },
          data: { status: "pending", payload: req.body }
        });
        return res.status(401).json({ success: false, msg: "Request is not legit." });
      }
    }

    const verifyRes = await checkStatusRazorPayIntent(razorpayPaymentId);

    if (verifyRes.status === 'captured') {
      const order: any = await payload.update({
        collection: "workshop-orders",
        id: orderCreationId,
        data: { _isPaid: true, status: "completed" }
      });

      await payload.update({
        collection: "paymentdetails",
        where: { providerTxId: razorpayOrderId },
        data: { status: "paid", payload: verifyRes }
      });

      // Create enrollment after successful payment
      const userDetails = JSON.parse(order.createdBy); // Get stored user details
      const enrollmentId = `WE-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      
      const enrollment = await payload.create({
        collection: "workshopEnrollments",
        data: {
          enrollmentId,
          workshop: typeof order.workshop === 'object' ? order.workshop.id : order.workshop,
          user: order.user && typeof order.user === 'object' ? order.user.id : order.user,
          applicationDetails: userDetails,
          status: 'confirmed',
          paymentStatus: 'paid',
          paymentDetails: {
            amount: order.total,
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
        },
      });

      // --- Post-enrollment updates ---

      const workshopId = typeof order.workshop === 'object' ? order.workshop.id : order.workshop;

      // 1. Update coupon usage count if a coupon was applied
      const couponId = order.coupon && (typeof order.coupon === 'object' ? order.coupon.id : order.coupon);
      if (couponId) {
        try {
          const coupon = await payload.findByID({
            collection: 'coupons',
            id: couponId,
          });
          await payload.update({
            collection: 'coupons',
            id: couponId,
            data: {
              usageCount: (coupon.usageCount || 0) + 1,
            },
          });
        } catch (couponError) {
          console.error(`❌ Failed to update coupon usage count for coupon ID ${couponId}:`, couponError);
        }
      }

      // 2. Update workshop statistics (enrollment count and revenue)
      try {
        const workshop = await payload.findByID({
          collection: 'workshops',
          id: workshopId,
        });

        const currentEnrollments = workshop.totalEnrollments || 0;
        const currentRevenue = workshop.totalRevenue || 0;

        await payload.update({
          collection: 'workshops',
          id: workshopId,
          data: {
            totalEnrollments: currentEnrollments + 1,
            totalRevenue: currentRevenue + order.total,
          },
        });
        console.log(`📊 Workshop ${workshopId}: ${currentEnrollments + 1} enrollments, ₹${currentRevenue + order.total} revenue`);
      } catch (workshopError) {
        console.error(`❌ Failed to update stats for workshop ID ${workshopId}:`, workshopError);
      }

      // 3. Send enrollment confirmation email
      try {
        const workshopWithDetails = await payload.findByID({
          collection: "workshops",
          id: workshopId,
          depth: 1,
        });
        
        await sendWorkshopEnrollmentConfirmation(req, enrollment, workshopWithDetails, order);
        console.log(`📧 Enrollment confirmation sent for workshop: ${workshopWithDetails.title}`);
      } catch (emailError) {
        console.error('❌ Failed to send enrollment confirmation email:', emailError);
      }

      return res.status(200).json({ 
        success: true, 
        data: { 
          OrderId: order.id, 
          status: order.status, 
          isPaid: order._isPaid, 
          paymentMethod: order.paymentMethod,
          redirectUrl: `${process.env.NEXT_PUBLIC_SERVER_URL}/workshop-success?orderId=${order.id}`
        } 
      });
    } else {
      await payload.update({
        collection: "workshop-orders",
        id: orderCreationId,
        data: { status: "pending" }
      });
      await payload.update({
        collection: "paymentdetails",
        where: { providerTxId: razorpayOrderId },
        data: { status: "pending", payload: verifyRes }
      });
      return res.status(201).json({ success: true, status: "pending", data: { OrderId: orderCreationId } });
    }
  } catch (error) {
    console.error("[VERIFY_WORKSHOP_RAZORPAY_ERROR]", error);
    return res.status(500).json({ error: `Error verifying payment: ${error}` });
  }
};
