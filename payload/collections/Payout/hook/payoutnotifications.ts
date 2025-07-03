// import { getPayoutStatusEmailHTML } from "@/payload/utilities/emailTemplates/payoutEmailTemplates";
import {sendEmail} from "../../../utilities/sendEmail";
import { PayloadRequest } from "payload/types";
import { getPayoutStatusEmailHTML } from "../../../utilities/emailTemplates/payoutEmailTemplates";
export const payoutNotifications = async ({
  doc,
  previousDoc,
  req,
  operation,
}: {
  doc: any;
  previousDoc: any;
  req: PayloadRequest;
  operation: "create" | "update";
}) => {
  const logoUrl = `https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/RentpromptsIcon.png`;
  const baseUrl = process.env.NEXT_PUBLIC_SERVER_URL;

  try {
    const user = await req.payload.findByID({
      collection: "users",
      id: doc?.user?.id || doc?.user,
    });

    if (!user) return;

    const userEmail = user.email;
    const userName = user.user_name || "User";

    const getWithdrawAmount = () => {
      return (
        doc?.bankDetails?.withdrawAmountBank ||
        doc?.upiDetails?.withdrawAmountUpi ||
        doc?.international?.withdrawAmountInternational ||
        0
      );
    };

    const withdrawAmount = getWithdrawAmount();

    const sendNotification = async (
      status: "submitted" | "processed" | "completed" | "denied"
    ) => {
      const messageMap = {
        submitted: `Hi ${userName}, your payout request of ₹${withdrawAmount} has been submitted. Please be patient.`,
        processed: `Your payout request of ₹${withdrawAmount} is being processed.`,
        completed: `Your payout of ₹${withdrawAmount} has been completed successfully.`,
        denied: `Your payout request of ₹${withdrawAmount} has been denied.`,
      };

      await req.payload.create({
        collection: "notifications",
        data: {
          user: typeof doc.user === "object" ? doc.user.id : doc.user,
          message: messageMap[status],
        },
      });

      sendEmail({
        to: userEmail,
        subject: `Payout ${status.charAt(0).toUpperCase() + status.slice(1)}`,
        html: getPayoutStatusEmailHTML({
          userName,
          withdrawAmount,
          status,
          logoUrl,
        }),
      });
    };

    if (operation === "create") {
      await sendNotification("submitted");
    }

    if (operation === "update" && previousDoc?.status !== doc.status) {
      const validStatuses = ["completed", "denied", "processed"];
      if (validStatuses.includes(doc.status)) {
        await sendNotification(doc.status);
      }
    }
  } catch (error) {
    console.error("❌ Error in payoutNotifications:", error);
  }
};
