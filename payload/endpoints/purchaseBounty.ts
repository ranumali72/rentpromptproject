

import { PayloadRequest } from 'payload/types';
import { getPayloadClient } from '../../server/get-payload';
import { Purchase, User } from '@/server/payload-types';

export const purchaseBounty = async (req: PayloadRequest, res: any) => {

  const { payload, user } = req;
    const userId = user?.id;


  if (req.method === 'POST') {
    const { bountyId } = req.body;

    try {
      const payload = await getPayloadClient();

      // Get the user
      const user = await payload.findByID({
        collection: 'users',
        id: userId,
      });

      // Get the Bounty
      const bounty = await payload.findByID({
        collection: 'bounties',
        id: bountyId,
      });

      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      const updatedCoinBalance = user.coinBalance - bounty.estimatedPrice;

      // Check if user has enough balance
    //   if ( user.coinBalance < bounty.estimatedPrice ) {
    //     return res.status(400).json({ message: 'Insufficient balance, Please recharge' });
    //   }

      // Create a purchase record
      const purchase = await payload.create({
        collection: 'purchases',
        data: {
          user: userId,
          bounty: bountyId,
          purchaseType: 'bounty',
        },
      });

      // Deduct the balance and update the user's purchases
      const purchaseIds = user.purchases ? user.purchases.map((purchase: any) => purchase.id) : [];
      const OldBounties = user.bounties ? user.bounties.map((bounty: any) => bounty.id) : [];
      // console.log("purchases", purchaseIds);
      try{
        const updatedUser = await payload.update({
          collection: 'users',
          id: userId,
          data: {
            coinBalance: updatedCoinBalance,
            bounties: user.bounties ? [...OldBounties, bountyId] : [bountyId],
            purchases: user.purchases ? [...purchaseIds, purchase.id] : [purchase.id]
          },
        });
      }catch(error){
        console.log("ye update wala fat gya")
      }
        
      

      return res.status(200).json({ message: 'Purchase successful', purchase });
    } catch (error) {
    //   console.error('Purchase error:', error);
      return res.status(500).json({ message: 'Internal server error' });
    }
  } else {
    res.setHeader('Allow', ['POST']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
};
