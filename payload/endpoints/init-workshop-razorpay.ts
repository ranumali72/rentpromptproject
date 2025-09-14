import { PayloadRequest } from "payload/types";
import { createRazorPayIntent } from "../lib/razorpay";

export const initWorkshopRazorpay = async (req: PayloadRequest, res: any) => {
  try {
    const { payload, body } = req;
    const { orderId } = body;

    if (!orderId) {
      return res.status(400).json({ success: false, message: "orderId is required" });
    }

    const order = await payload.findByID({
      collection: "workshop-orders",
      id: orderId,
    });

    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    if (order._isPaid) {
      return res.status(400).json({ success: false, message: "Order already paid" });
    }

    if (order.status !== "init") {
      return res.status(400).json({ success: false, message: "Invalid order status" });
    }

    const total = order.total;
    const currency = "INR";

    const response = await createRazorPayIntent(total, currency, order.id);

    await payload.update({
      collection: "workshop-orders",
      id: order.id,
      data: {
        razorPayOrderId: response.id,
      },
    });

    const initpayment = await payload.create({
      collection: "paymentdetails",
      data: {
        paymentMethod: "RAZORPAY",
        totalAmountPaid: total,
        status: "init",
        payload: response,
        providerTxId: response.id,
      },
    });

    await payload.update({
      collection: "workshop-orders",
      id: order.id,
      data: {
        paymentId: initpayment.id,
      },
    });

    return res.status(200).json({ success: true, data: response });
  } catch (error) {
    console.error("[INIT_WORKSHOP_RAZORPAY_ERROR]", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};
