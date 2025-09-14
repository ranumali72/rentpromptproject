import { PayloadRequest } from "payload/types";
import { createRazorPayIntent } from "../lib/razorpay";

export const initCourseRazorpay = async (req: PayloadRequest, res: any) => {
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
    const currency = "INR";
    // Create Razorpay order via shared lib
    const razorpayOrder = await createRazorPayIntent(order.total, currency, `course_${orderId}`);

    // Update order with Razorpay order ID
    await payload.update({
      collection: "course-orders",
      id: orderId,
      data: {
        status: "pending",
        paymentMethod: "RAZORPAY",
        paymentDetails: {
          orderId: razorpayOrder.id,
        },
      },
    });

    return res.status(200).json({
      success: true,
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY,
      customerDetails: order.customerDetails,
      course: {
        id: course.id,
        title: course.title,
      },
      message: "Razorpay order created successfully"
    });

  } catch (error) {
    console.error("Razorpay initialization error:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to initialize Razorpay payment",
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};
