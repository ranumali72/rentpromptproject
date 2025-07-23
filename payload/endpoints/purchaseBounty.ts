import { PayloadRequest } from "payload/types";
import { getPayloadClient } from "../../server/get-payload";
import { Bounty, Purchase } from "@/server/payload-types";
import CustomError from "../access/customError";

export const purchaseBounty: any = async ({
  req,
  doc,
  res,
  operation,
}: {
  req: PayloadRequest;
  doc: Bounty;
  res: any;
  operation: string;
}): Promise<Bounty> => {
  const { user } = req;
  const userId = user?.id;
  const bounty = doc as Bounty;

  const payload = await getPayloadClient();

  if (
    (req.method === "POST" || req.method === "PATCH") &&
    (operation === "create" || operation === "update") &&
    bounty.status === "approved"
  ) {
    try {
      const existingPurchases = await payload.find({
        collection: "purchases",
        where: {
          bounty: { equals: bounty.id },
          user: { equals: userId },
          purchaseType: { equals: "bounty" },
        },
      });

      const newPrice = bounty.updatedEstimatedPrice || bounty.estimatedPrice || 0;

      // agar purchase pehli baar ho rahi hai
      if (existingPurchases.totalDocs === 0) {
        // Create first purchase
        const purchase = await payload.create({
          collection: "purchases",
          data: {
            user: userId,
            bounty: bounty.id,
            purchaseType: "bounty",
          },
        });

        // Update user doc
        const existingPurchaseIds = (user.purchases || []).map((p: Purchase) => p.id).filter(Boolean);
        const existingBountyIds = (user.bounties || []).map((b: Bounty) => b.id).filter(Boolean);

        await payload.update({
          collection: "users",
          id: userId,
          data: {
            purchases: [...existingPurchaseIds, purchase.id],
            bounties: [...existingBountyIds, bounty.id],
          },
          overrideAccess: true,
        });

        return bounty;
      }

      // agar pehle se purchase exist karta hai
      const previousBounty = await payload.findByID({
        collection: "bounties",
        id: bounty.id,
      });

      const prevPrice = previousBounty.updatedEstimatedPrice || previousBounty.estimatedPrice || 0;

      if (newPrice > prevPrice) {
        // Price increased → create another purchase record
        const purchase = await payload.create({
          collection: "purchases",
          data: {
            user: userId,
            bounty: bounty.id,
            purchaseType: "bounty",
          },
        });

        // Update user doc again
        const existingPurchaseIds = (user.purchases || []).map((p: Purchase) => p.id).filter(Boolean);
        const existingBountyIds = (user.bounties || []).map((b: Bounty) => b.id).filter(Boolean);

        await payload.update({
          collection: "users",
          id: userId,
          data: {
            purchases: [...existingPurchaseIds, purchase.id],
            bounties: [...existingBountyIds, bounty.id],
          },
          overrideAccess: true,
        });

        return bounty;
      }

      // price increase nahi hua → no new purchase
      return bounty;
    } catch (error) {
      console.error("purchaseBounty error:", error);
      return res.status(500).json({ message: "Error processing bounty purchase." });
    }
  }

  return bounty;
};
