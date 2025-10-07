import { PayloadRequest } from "payload/types";
import { createWorkshopPhonePePayIntent } from "../lib/phonepe";

export const initWorkshopPhonepe = async (req: PayloadRequest, res: any) => {
  try {
    const { payload, body } = req;
    const { orderId } = body;

    if (!orderId) {
      return res.status(400).json({ success: false, message: "orderId is required" });
    }

    const order = await payload.findByID({
      collection: "workshop-orders",
      id: orderId,
      depth: 1, // to get user if exists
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

    const phoneperes = await createWorkshopPhonePePayIntent({
      total,
      orderId: order.id,
      user: order.user || null,
    });

    if (!phoneperes.success) {
      return res.status(500).json({ success: false, message: "Failed to create PhonePe intent" });
    }

    const initpayment = await payload.create({
      collection: "paymentdetails",
      data: {
        paymentMethod: "PHONEPE",
        totalAmountPaid: total,
        status: "init",
        payload: phoneperes,
        providerTxId: order.id,
      },
    });

    await payload.update({
      collection: "workshop-orders",
      id: order.id,
      data: {
        paymentId: initpayment.id,
      },
    });

    return res.status(200).json({
      success: true,
      data: {
        Url: phoneperes?.data?.instrumentResponse?.redirectInfo?.url,
        OrderId: order.id,
      }
    });
  } catch (error) {
    console.error("[INIT_WORKSHOP_PHONEPE_ERROR]", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};
