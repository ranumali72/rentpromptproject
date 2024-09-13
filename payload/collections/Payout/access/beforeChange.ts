import { PayloadRequest } from "payload/types";
import CustomError from "../../../access/customError"; // Adjust the import path
import { toast } from "sonner";

const beforeChange = async ({ data, req }: { data: any; req: PayloadRequest }) => {
  const user = req.user;

  //console.log("==============data================",data);

  if (!user) {
    // toast.error("You must be logged in to create or update a bounty.");

    throw new CustomError("You must be logged in to create or update a payout request.", 403);
  }
  

   // Check if this is a create operation
   if (req.method == 'POST' || req.method === 'PATCH') {
    if (user.coinBalance < 500) 
    {
      // toast.error("Insufficient balance, Please recharge.");
      throw new CustomError("*Minimum 500 Credits balance required for withdraw ", 403);
    }
  }

  // check if user's withdraw amount is less than coin balance 
  if (req.method == 'POST' || req.method === 'PATCH') 
  {
    if (data.withdrawAmount < user.coinBalance) 
    {
      // toast.error("Insufficient balance, Please recharge.");
      throw new CustomError("*Minimum 500 Credits balance required for withdraw ", 403);
    }
  }

  // If coin balance is sufficient, proceed with the creation or update
  return data;
};

export default beforeChange;
