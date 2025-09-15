import { PayloadRequest } from "payload/types";
import { createCoursePhonePePayIntent } from "../lib/phonepe";

export const initCoursePhonePe = async (req: PayloadRequest, res: any) => {
  const { orderId } = req.params;
  const { payload } = req;

  try {
    // Get order details with course information
    const order: any = await payload.findByID({
      collection: "course-orders",
      id: orderId,
      depth: 1,
    });

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    if (order._isPaid) {
      return res.status(400).json({ error: "Order already paid" });
    }

    const course = order.course;

    // Create PhonePe intent via shared lib (uses envs centrally)
    const phonepe = await createCoursePhonePePayIntent({ total: order.total, orderId: orderId, user: order.user || null });

    if (phonepe.success) {
      // Update order with transaction details
      await payload.update({
        collection: "course-orders",
        id: orderId,
        data: {
          status: "processing",
          paymentMethod: "PHONEPE",
          paymentDetails: {
            // We set merchantTransactionId = orderId in the lib for simpler status checks
            transactionId: orderId,
          }
        },
      });

      return res.status(200).json({
        success: true,
        paymentUrl: phonepe?.data?.instrumentResponse?.redirectInfo?.url,
        // Provide workshop-style data.Url for compatibility with existing callers
        data: { Url: phonepe?.data?.instrumentResponse?.redirectInfo?.url },
        transactionId: orderId,
        message: "PhonePe payment initiated successfully"
      });
    } else {
      throw new Error(phonepe?.message || "PhonePe initialization failed");
    }

  } catch (error) {
    console.error("PhonePe initialization error:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to initialize PhonePe payment",
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};
