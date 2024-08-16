import { PayloadRequest } from 'payload/types';
import { getPayloadClient } from '../../server/get-payload';
import { Purchase, User} from '../../server/payload-types';

export const purchaseRapps = async (req: PayloadRequest, res: any) => {

  const {user}: {user: User} = req;
    const userId = user?.id;


  if (req.method === 'POST') {
    const { RappsId } = req.body;

    try {
      const payload = await getPayloadClient();

      // Get the user
      const user:any = await payload.findByID({
        collection: 'users',
        id: userId,
      });

      // Get the rapps
      const rapps:any = await payload.findByID({
        collection: 'rapps',
        id: RappsId,
      });

      //Get the wallet info
      const walletInfos: any = await payload.find({
        collection: 'wallet',
        where: {
          commisionFrom: {
            equals: 'rapps'
          }
        }
      })

      const walletInfo = walletInfos.docs[0];

      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      // Check if user has enough balance
      if ( user.coinBalance < rapps.totalCost ) {
        return res.status(400).json({ message: 'Insufficient balance, Please recharge' });
      }

      // Create a purchase record
      const rappsPurchase = await payload.create({
        collection: 'rappsPurchase',
        data: {
          user: userId,
          rapps: RappsId,
        },
      });

      // Deduct the balance and update the user's purchases
      const rappsPurchaseIds = user.rappsPurchases ? user.rappsPurchases.map((purchase: any) => purchase.id) : [];
      
      // updating buyer account
      try{
        const updatedUser = await payload.update({
          collection: 'users',
          id: userId,
          data: {
            coinBalance: user.coinBalance -  rapps.totalCost,  // deduct the tatal price of rapps from buyer account
            rappsPurchases: user.rappsPurchases ? [...rappsPurchaseIds, rappsPurchase.id] : [rappsPurchase.id]
          },
        });
      }catch(error){
        console.log("getting  error while updating buyer account")
      }

      // updating rapps owner account
      try{
        const updateRappsUser = await payload.update({
          collection: 'users',
          id: rapps?.creator?.id,
          data: {
            coinBalance: rapps?.creator?.coinBalance + rapps.price,  // add the estimated price of rapps to rapp owner account
          },
        });
      }catch(error){
        console.log("getting error while updating the rapps owner account")
      }

      // updating wallet
      try{
        const updateAdminWallet = await payload.update({
          collection : 'wallet',
          id: walletInfo.id,
          data: {
            totalComputeCostReceived: walletInfo.totalComputeCostReceived + rapps.computationcost,
            totalCommisionReceived: walletInfo.totalCommisionReceived + rapps.commission,
          }
        })
      }catch(error){
        console.log("getting error while updating the wallet info")
      }
        
      return res.status(200).json({ message: 'rapp cycle run successfull' });
    } catch (error) {
      console.error('Purchase error:', error);
      return res.status(500).json({ message: 'Internal server error' });
    }
  } else {
    res.setHeader('Allow', ['POST']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
};