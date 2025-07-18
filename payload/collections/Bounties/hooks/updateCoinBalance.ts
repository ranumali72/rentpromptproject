import type { BeforeChangeHook } from "payload/dist/collections/config/types";
import { PayloadRequest } from "payload/types";
import { Bounty } from "@/server/payload-types";
import CustomError from "../../../access/customError";

export const updateCoinBalance: BeforeChangeHook = async ({
  req,
  data,
  operation,
  originalDoc,
}) => {
  const { user } = req;
  const userId = user?.id;
  const bounty = data as Bounty;

  const isCreate = req.method === "POST" && operation === "create";
  const isUpdate = req.method === "PATCH" && operation === "update";

  if (!isCreate && !isUpdate) return data;

  // get bounty.user ID safely
  const bountyUser = typeof bounty.user === "string" ? bounty.user : bounty.user?.id;

  if (!bountyUser) {
    throw new CustomError("Invalid or missing user ID.");
  }

  const userDoc = await req.payload.findByID({
    collection: "users",
    id: bountyUser,
  });

  if (!userDoc) {
    throw new CustomError("User not found.");
  }

  let updatedCoinBalance = userDoc.coinBalance || 0;
  const newStatus = bounty.status;
  const newPrice = bounty.estimatedPrice || 0;

  // When originalDoc is not present, it's a create operation
  const prevStatus = originalDoc?.status;
  const prevPrice = originalDoc?.estimatedPrice || 0;
  const prevDeducted = originalDoc?.updatedEstimatedPrice || 0;

  if (isCreate) {
    if (newStatus === "approved") {
      if (updatedCoinBalance < newPrice) {
        throw new CustomError("Insufficient balance to create bounty.");
      }
      updatedCoinBalance -= newPrice;
      data.updatedEstimatedPrice = newPrice;
    }
  }

  if (isUpdate) {
    // denied -> approved
    if (prevStatus === "denied" && newStatus === "approved") {
      if (updatedCoinBalance < newPrice) {
        throw new CustomError("Insufficient balance to approve the bounty.");
      }
      updatedCoinBalance -= newPrice;
      data.updatedEstimatedPrice = newPrice;
    }

    // approved -> denied
    else if (prevStatus === "approved" && newStatus === "denied") {
      updatedCoinBalance += prevDeducted || prevPrice;
      data.updatedEstimatedPrice = 0;
    }

    // price increased
    else if (prevStatus === "approved" && newStatus === "approved" && newPrice > prevPrice) {
      const diff = newPrice - prevPrice;
      if (updatedCoinBalance < diff) {
        throw new CustomError("Insufficient balance to increase the bounty price.");
      }
      updatedCoinBalance -= diff;
      data.updatedEstimatedPrice = (prevDeducted || prevPrice) + diff;
    }

    // price decreased
    else if (prevStatus === "approved" && newStatus === "approved" && newPrice < prevPrice) {
      // Just update deducted amount to new price, no refund
      data.updatedEstimatedPrice = newPrice;
    }
  }

  try {
    await req.payload.update({
      collection: "users",
      id: bountyUser,
      data: { coinBalance: updatedCoinBalance },
      overrideAccess: true,
    });
  } catch (error) {
    console.error("Failed to update user coinBalance", error);
    throw new CustomError("Error updating user coin balance.");
  }

  return data;
};
