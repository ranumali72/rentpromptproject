import { PayloadRequest } from "payload/types";
import { PayloadHandler } from "payload/config";

export const bountyReward: PayloadHandler = async (
  req: PayloadRequest,
  res
) => {
  try {
    const { bountyId } = req.params;
    const { payload, user } = req;
    const loginUserId = user?.id;
    const { winners } = req.body;
    
    if (!loginUserId) {
      return res
        .status(404)
        .json({ success: false, message: "You have to loggedIn first" });
    }

    if (!Array.isArray(winners) || winners.length === 0) {
        return res
          .status(400)
          .json({ success: false, message: "No winners provided." });
      }
  
      for (const { id, amount } of winners) {
        const existingUser = await payload.findByID({
          collection: "users",
          id,
        });
  
        if (!existingUser) {
          console.warn(`User with ID ${id} not found.`);
          continue;
        }
  
        const currentBalance = existingUser.coinBalance || 0;
  
        const updateduser = await payload.update({
          collection: "users",
          id,
          data: {
            coinBalance: currentBalance + amount,
          },
        });
      }

      const updatedBountywithrewardReleased = await req.payload.update({
        collection: "bounties",
        id: bountyId,
        data: {
          rewardReleased: true,
        },
        req,
      });

      return res.status(200).json({
        success: true,
        message: "Bounty rewards distributed successfully.",
      });

  } catch (error) {
    console.error("[InvalidAction]", error);
    return res.status(500).json({
      success: false,
      error: true,
      msg: `Error rewarding bounty winners.`,
    });
  }
};
