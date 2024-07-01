// src/routes/like.ts

import { PayloadRequest } from 'payload/types';
import { getPayloadClient } from '../../server/get-payload';
import { Payload } from 'payload';
import { User } from '../../server/payload-types';


export const likes = async (req: PayloadRequest, res: any) => {
  const { productId } = req.body;

  const { payload, user } : {payload : Payload, user: User} = req;
    // const userId = user?.id;

  if (!user) {
    return res.status(401).json({ error: 'User not authenticated' });
  }
console.log("authentication check kr liya");
  try {
    const payload = await getPayloadClient();

    const product = await payload.findByID({ 
      collection: 'products',
      id: productId,
    });

    // console.log("product dund liya:", product);
console.log("current User:", user)

    
    const allLikes = product.likes ? product.likes.map((like: any) => like.id) : [];
    const hasLiked = allLikes?.includes(user.id);


    // console.log("like list:", allLikes);
    // console.log("check kiya like h ya nhi:", hasLiked);

    const updatedLikeIds = hasLiked
  ? allLikes.filter((id: string) => id !== user.id)
  : [...allLikes, user.id];

 
  
  console.log("old like list:", updatedLikeIds);

  // Map the updated like IDs back to their full object representation
// const updatedLikes = updatedLikeIds.map((id) => {
//   // Find the full object for each ID
//   return product?.likes?.find((like:any) => like?.id === id);
// });

  console.log("updated likes list:", updatedLikeIds);

  try{
    const updatedProduct = await payload.update({
      collection: 'products',
      id: product.id,
      data: { likes: updatedLikeIds},
    });
  }catch(error){
    console.log("what happening here: ", error)
  }
    

    console.log("upadate kr diya");

    // return res.status(200).json({ likes: updatedProduct?.likes?.length });
    
  } catch (error) {
    return res.status(500).json({ message : "ye fat rha hai" });
  }
}
