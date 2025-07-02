import sendEmail from "../../../utilities/sendEmail";
import { PayloadRequest } from "payload/types";

interface User {
  id: string;
  user_name?: string;
  email?: string;
}

interface ModelDoc {
  id: string;
  name?: string;
  type?: string; // e.g., "prompt", "model"
  slug?: string;
  createdBy?: string; // Email of the creator
}

export const getModelNotifications = async ({
  doc,
  req,
  operation,
}: {
  doc: ModelDoc;
  req: PayloadRequest;
  operation: "create" | "update";
}) => {
  console.log("get type of model doc:", doc.type);
  console.log("getModelNotifications called with doc:", doc);
  const logoUrl = `https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/RentpromptsIcon.png`;
  const baseUrl = process.env.NEXT_PUBLIC_SERVER_URL;

  if (operation !== "create") return;

  try {
    // Step 1: Find model creator by email
    const ownerResult = await req.payload.find({
      collection: "users",
      where: {
        email: {
          equals: doc.createdBy,
        },
      },
    });

    if (!ownerResult?.docs?.length) {
      console.warn("⚠️ No user found with email:", doc.createdBy);
      return;
    }

    const modelOwner = ownerResult.docs[0];
    // console.log("Model owner found:", modelOwner);
    const ownerName = modelOwner.user_name || "A user";
    const modelName = doc.name || "New Model";
    const modelLink = `${process.env.NEXT_PUBLIC_SERVER_URL}/generate/${doc.type}/${doc.id}`;

    // Step 2: Create a global notification (no specific user)
    await req.payload.create({
      collection: "notifications",
      data: {
        user: undefined, // ✅ Global notification
        message: `A new model "${modelName}" was created by ${ownerName}.`,
        link: modelLink,
      },
    });

    // Optional: send email to owner (currently commented)
    /*
    if (modelOwner.email) {
      await sendEmail({
        to: modelOwner.email,
        subject: `New Model Added: ${modelName}`,
        html: `<p>Hello ${modelOwner.user_name || "User"},</p>
               <p>A new model "${modelName}" was created by ${ownerName}.</p>
               <p><a href="${baseUrl}${modelLink}">View Model</a></p>
               <img src="${logoUrl}" alt="Logo" width="100"/>`,
      });
    }
    */

    console.log(`✅ Global notification created for model: ${modelName}`);
  } catch (error) {
    console.error("❌ Error in getModelNotifications:", error);
  }
};
