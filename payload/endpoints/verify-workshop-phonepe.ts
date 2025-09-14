import { PayloadRequest } from "payload/types";
import axios from "axios";
import sha256 from "sha256";
import { sendWorkshopEnrollmentConfirmation } from "../utilities/emailHandlers/workshopEmailHandlers";

export const verifyWorkshopPhonepe = async (req: PayloadRequest, res: any) => {
  try {
    const { payload, params } = req;
    const transactionId = params.txnId;

    if (!transactionId) {
      return res.status(400).json({ success: false, message: "transactionId is required" });
    }

    const order = await payload.findByID({
      collection: "workshop-orders",
      id: transactionId,
      depth: 1,
    });

    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    const merchantId = process.env.PHONEPE_MERCHANT_ID;
    const keyIndex = 1;
    const phonepeHost = process.env.PHONEPE_HOST;
    const saltKey = process.env.PHONEPE_SALT_KEY;

    const string = `/pg/v1/status/${merchantId}/${transactionId}` + saltKey;
    const _sha256 = sha256(string);
    const checksum = _sha256 + "###" + keyIndex;

    const options = {
      method: "GET",
      url: `${phonepeHost}/pg/v1/status/${merchantId}/${transactionId}`,
      headers: {
        accept: "application/json",
        "Content-Type": "application/json",
        "X-VERIFY": checksum,
        "X-MERCHANT-ID": merchantId,
      },
    };

    const response = await axios.request(options);

    const orderAmount = Math.round(order.total * 100) / 100;

    if (
      response.data.success &&
      response.data.data.merchantId === merchantId &&
      response.data.data.merchantTransactionId === transactionId &&
      response.data.data.state === 'COMPLETED' &&
      orderAmount === response.data.data.amount / 100
    ) {
      const updatedOrder: any = await payload.update({
        collection: "workshop-orders",
        id: transactionId,
        data: {
          _isPaid: true,
          status: "completed",
        },
      });

      await payload.update({
        collection: "paymentdetails",
        where: {
          providerTxId: { equals: transactionId },
        },
        data: {
          status: "paid",
          payload: response.data,
          providerTxId: response.data.data.transactionId,
        },
      });

      // Create enrollment after successful payment
      const userDetails = JSON.parse(updatedOrder.createdBy); // Get stored user details
      const enrollmentId = `WE-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      
      const enrollment = await payload.create({
        collection: "workshopEnrollments",
        data: {
          enrollmentId,
          workshop: typeof updatedOrder.workshop === 'object' ? updatedOrder.workshop.id : updatedOrder.workshop,
          user: updatedOrder.user && typeof updatedOrder.user === 'object' ? updatedOrder.user.id : updatedOrder.user,
          applicationDetails: userDetails,
          status: 'confirmed',
          paymentStatus: 'paid',
          paymentDetails: {
            amount: updatedOrder.total,
            currency: 'INR',
            orderId: updatedOrder.id,
          },
          appliedAt: new Date().toISOString(),
          confirmedAt: new Date().toISOString(),
        },
      });

      // Update order with enrollment
      await payload.update({
        collection: "workshop-orders",
        id: updatedOrder.id,
        data: {
          enrollment: enrollment.id,
        },
      });

      // --- Post-enrollment updates ---

      const workshopId = typeof updatedOrder.workshop === 'object' ? updatedOrder.workshop.id : updatedOrder.workshop;

      // 1. Update coupon usage count if a coupon was applied
      const couponId = updatedOrder.coupon && (typeof updatedOrder.coupon === 'object' ? updatedOrder.coupon.id : updatedOrder.coupon);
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
            totalRevenue: currentRevenue + updatedOrder.total,
          },
        });
        console.log(`📊 Workshop ${workshopId}: ${currentEnrollments + 1} enrollments, ₹${currentRevenue + updatedOrder.total} revenue`);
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
        
        await sendWorkshopEnrollmentConfirmation(req, enrollment, workshopWithDetails, updatedOrder);
        console.log(`📧 Enrollment confirmation sent for workshop: ${workshopWithDetails.title}`);
      } catch (emailError) {
        console.error('❌ Failed to send enrollment confirmation email:', emailError);
      }

      // For callback, redirect to workshop success page
      return res.redirect(`${process.env.NEXT_PUBLIC_SERVER_URL}/workshop-success?orderId=${updatedOrder.id}`);
    } else {
      await payload.update({
        collection: "workshop-orders",
        id: transactionId,
        data: { status: "pending" },
      });
      await payload.update({
        collection: "paymentdetails",
        where: { providerTxId: { equals: transactionId } },
        data: { status: "pending", payload: response.data },
      });
      return res.status(400).json({ success: false, message: "Payment not successful" });
    }
  } catch (error) {
    console.error("[VERIFY_WORKSHOP_PHONEPE_ERROR]", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};
