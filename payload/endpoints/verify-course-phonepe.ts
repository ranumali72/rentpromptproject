import { PayloadRequest } from "payload/types";
import crypto from "crypto";
import axios from "axios";
import { sendCoursePurchaseConfirmation } from "../utilities/emailHandlers/courseEmailHandlers";

const PHONEPE_MERCHANT_ID = process.env.PHONEPE_MERCHANT_ID;
const PHONEPE_SALT_KEY = process.env.PHONEPE_SALT_KEY;
const PHONEPE_SALT_INDEX = process.env.PHONEPE_SALT_INDEX || "1";
const PHONEPE_HOST = process.env.PHONEPE_HOST || process.env.PHONEPE_BASE_URL || "https://api.phonepe.com/apis/hermes";

export const verifyCoursePhonePe = async (req: PayloadRequest, res: any) => {
  const { payload } = req;
  const { transactionId, orderId } = req.body;

  try {
    if (!transactionId || !orderId) {
      return res.status(400).json({ error: "Missing transaction ID or order ID" });
    }

    // Get order details
    const order: any = await payload.findByID({
      collection: "course-orders",
      id: orderId,
      depth: 1,
    });

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    // Load full course (override access) to guarantee coursePDF url
    const courseIdResolved = typeof order.course === 'string' ? order.course : order.course?.id;
    const courseDoc: any = courseIdResolved
      ? await payload.findByID({ collection: 'courses', id: courseIdResolved, depth: 1, overrideAccess: true })
      : null;

    if (order._isPaid) {
      return res.status(200).json({ 
        success: true, 
        message: "Order already completed",
        pdfUrl: courseDoc?.coursePDF?.url || order.course?.coursePDF?.url || null,
        orderId: orderId,
      });
    }

    // Check transaction status with PhonePe
    const statusPath = `/pg/v1/status/${PHONEPE_MERCHANT_ID}/${transactionId}`;
    const statusCheckUrl = `${PHONEPE_HOST.replace(/\/$/, '')}${statusPath}`;
    const string = statusPath + PHONEPE_SALT_KEY;
    const checksum = crypto.createHash('sha256').update(string).digest('hex') + "###" + PHONEPE_SALT_INDEX;

    const statusResponse = await axios.get(statusCheckUrl, {
      headers: {
        'Content-Type': 'application/json',
        'X-VERIFY': checksum,
        'X-MERCHANT-ID': PHONEPE_MERCHANT_ID
      }
    });

    const resp = statusResponse.data;
    const stateOk = resp?.data?.state === 'COMPLETED' || resp?.code === 'PAYMENT_SUCCESS';
    const amountOk = Math.round(order.total * 100) === Number(resp?.data?.amount);
    if (resp.success && stateOk && amountOk) {
      // Update order as paid
      await payload.update({
        collection: "course-orders",
        id: orderId,
        data: {
          _isPaid: true,
          status: "completed",
          paymentDetails: {
            transactionId,
            paymentId: statusResponse.data.data.paymentInstrument?.utr,
            paidAt: new Date().toISOString(),
          }
        },
      });

      // Send course PDF via email
      try {
        await sendCoursePurchaseConfirmation(req, order, courseDoc || order.course, order.customerDetails);
        
        // Update order to mark PDF as sent
        await payload.update({
          collection: "course-orders",
          id: orderId,
          data: {
            pdfSent: true,
            pdfSentAt: new Date().toISOString(),
          },
        });

        console.log(`✅ Course PDF sent after PhonePe payment for: ${courseDoc?.title || order.course?.title}`);
      } catch (emailError) {
        console.error('❌ Failed to send course PDF after payment:', emailError);
      }

      return res.status(200).json({
        success: true,
        message: "Payment verified successfully. Course materials sent to your email.",
        pdfUrl: courseDoc?.coursePDF?.url || order.course?.coursePDF?.url || null,
        orderId: orderId,
      });
    } else {
      return res.status(400).json({
        success: false,
        error: "Payment verification failed",
        message: statusResponse.data.message || "Payment not successful"
      });
    }

  } catch (error) {
    console.error("PhonePe verification error:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to verify payment",
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};
