import { PayloadRequest } from "payload/types";
import { getPayloadClient } from "../../server/get-payload";
import { Bounty, Purchase } from "@/server/payload-types";
import CustomError from "../access/customError";
import { toast } from "sonner";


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
}): Promise<any> => {
  const { user } = req;
  const userId = user?.id;

  const bounty: any = doc as Bounty;

  if (req.method === "POST" && operation === "create") {
    try {
      const payload = await getPayloadClient();

      // Get the user
      const user: any = await payload.findByID({
        collection: "users",
        id: userId,
      });

      // Get the Bounty

      if (!user) {
        toast.error("You must be logged in to create a bounty.")

        // throw new CustomError("You must be logged in to create a bounty.", 403);
      }

      // Check if user has enough balance
      if (user.coinBalance < bounty.estimatedPrice) {
        alert("Insufficient balance Please recharge")
        toast.error("Insufficient balance Please recharge")

        // throw new CustomError("Insufficient balance Please recharge", 403);
      }

      const updatedCoinBalance = user.coinBalance - bounty.estimatedPrice;

      // Create a purchase record
      const purchase = await payload.create({
        collection: "purchases",
        data: {
          user: userId,
          bounty: bounty.id,
          purchaseType: "bounty",
        },
      });

      // Deduct the balance and update the user's purchases
      const purchaseIds = user.purchases
        ? user.purchases.map((purchase: Purchase) => purchase.id)
        : [];
      const OldBounties = user.bounties
        ? user.bounties.map((bounty: any) => bounty.id)
        : [];
      // console.log("purchases", purchaseIds);
      try {
        const updatedUser = await payload.update({
          collection: "users",
          id: userId,
          data: {
            coinBalance: updatedCoinBalance,
            bounties: user.bounties ? [...OldBounties, bounty.id] : [bounty.id],
            purchases: user.purchases
              ? [...purchaseIds, purchase.id]
              : [purchase.id],
          },
        });

        // console.log("updated user", updatedUser)
        return res;
      } catch (error) {
        // delete the existing bounty from the user account
        await payload.delete({
          collection: "bounties",
          id: bounty.id,
        });
        toast.error("Bounty Creation Failed, while updating the user account",)

        // throw new CustomError(
        //   "Bounty Creation Failed, while updating the user account",
        //   403
        // );
      }
    } catch (error) {
      //   console.error('Purchase error:', error);
      return res.status(500).json({ message: "Internal server error" });
    }
  } else {
    // res.setHeader('Allow', ['POST']);
    // res.status(405).end(`Method ${req.method} Not Allowed`);
    if (req.method === "PATCH" && operation === "update") {
      return true;
    } else {
      toast.error("Bounty Creation Failed")

      // throw new CustomError("Bounty Creation Failed", 403);
    }
  }
};
