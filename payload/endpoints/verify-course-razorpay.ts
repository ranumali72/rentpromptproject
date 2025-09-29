import { PayloadRequest } from "payload/types";
import crypto from "crypto";
import { sendCoursePurchaseConfirmation } from "../utilities/emailHandlers/courseEmailHandlers";

export const verifyCourseRazorpay = async (req: PayloadRequest, res: any) => {
  const { payload } = req;
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = req.body;

  try {
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !orderId) {
      return res.status(400).json({ error: "Missing payment verification details" });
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

    // Verify Razorpay signature
    const secret = process.env.RAZORPAY_KEY_SECRET || process.env.RAZORPAY_SECRET;
    if (!secret) {
      return res.status(500).json({ success: false, error: "Razorpay secret not configured" });
    }
    const generated_signature = crypto
      .createHmac("sha256", secret)
      .update(razorpay_order_id + "|" + razorpay_payment_id)
      .digest("hex");

    if (generated_signature !== razorpay_signature) {
      return res.status(400).json({
        success: false,
        error: "Payment verification failed",
        message: "Invalid payment signature"
      });
    }

    // Update order as paid
    await payload.update({
      collection: "course-orders",
      id: orderId,
      data: {
        _isPaid: true,
        status: "completed",
        paymentDetails: {
          transactionId: razorpay_payment_id,
          paymentId: razorpay_payment_id,
          orderId: razorpay_order_id,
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

      console.log(`✅ Course PDF sent after Razorpay payment for: ${courseDoc?.title || order.course?.title}`);
    } catch (emailError) {
      console.error('❌ Failed to send course PDF after payment:', emailError);
    }

    return res.status(200).json({
      success: true,
      message: "Payment verified successfully. Course materials sent to your email.",
      pdfUrl: courseDoc?.coursePDF?.url || order.course?.coursePDF?.url || null,
      orderId: orderId,
    });

  } catch (error) {
    console.error("Razorpay verification error:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to verify payment",
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};
