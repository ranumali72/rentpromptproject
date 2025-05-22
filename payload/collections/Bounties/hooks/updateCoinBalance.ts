import type { BeforeChangeHook } from "payload/dist/collections/config/types";
import { PayloadRequest } from "payload/types";
import { getPayloadClient } from "../../../../server/get-payload";
import { Bounty, Purchase } from "@/server/payload-types";
import CustomError from "../../../access/customError";

export const updateCoinBalance: any = async ({
  req,
  data,
  operation,
  originalDoc,
}: {
  req: PayloadRequest;
  data: Bounty;
  res: any;
  operation: string;
  originalDoc: any;
}): Promise<Bounty> => {

  const { user } = req;
  const userId = user?.id;
  const bounty: any = data as Bounty;

  if (!(req.method === "PATCH" && operation === "update")) {
    return data; // 👈 Do nothing on POST/create
  }

  console.log("user>>>>>>>>>>>>>>>>>>", userId);
  console.log("data>>>>>>>>>>>>>>>>>>", data);
  console.log("req.method>>>>>>>>>>>>>>>>>>", req.method);
  console.log("operation>>>>>>>>>>>>>>>>>>", operation);
  console.log("originalDoc>>>>>>>>>>>>>>>>>>", originalDoc);

  if (req.method === "PATCH" && operation === "update") {
    if (bounty?.status === "denied") {
      const userDoc: any = await req.payload.findByID({
        collection: "users",
        id: userId,
      });
  
      if (!userDoc) {
        throw new CustomError("User not found.");
      }
  
      // Add the bounty's estimated coin value to the user's coinBalance
      const updatedCoinBalance = (userDoc.coinBalance || 0) + bounty.estimatedPrice;
  
      // Update the user's coin balance in the database
      try {
        await req.payload.update({
          collection: "users",
          id: userId,
          data: {
            coinBalance: updatedCoinBalance,
          },
          overrideAccess: true,
        });
      } catch (error) {
        throw new CustomError("Error updating user document.");
       }
    } else if (bounty?.status === "pending" || bounty?.status === "approved") {
      // Fetch the user document
      const userDoc: any = await req.payload.findByID({
        collection: "users",
        id: userId,
      });
  
      if (!userDoc) {
        throw new CustomError("User not found.");
      }

      let updatedCoinBalance;
  
      {originalDoc?.status === "denied" ?
      updatedCoinBalance = user?.coinBalance - bounty?.estimatedPrice : 
      updatedCoinBalance = user?.coinBalance - bounty?.updatedEstimatedPrice
    }
  
      // Update the user's coin balance in the database
      try {
        await req.payload.update({
          collection: "users",
          id: userId,
          data: {
            coinBalance: updatedCoinBalance,
          },
          overrideAccess: true,
        });
      } catch (error) {
        throw new CustomError("Error updating user document.");
       }
    }
      return bounty;
 
} else {
  throw new CustomError("Bounty Creation Failed", 403);
}
  
};
