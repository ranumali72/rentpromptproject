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

  try {
      const payload = await getPayloadClient();

      const product:any = await payload.findByID({ 
        collection: 'products',
        id: productId,
      });

      // console.log("current User:", user)

      const allLikes = product.likes ? product.likes.map((like: any) => like.id) : [];
      const hasLiked = allLikes?.includes(user.id);

    const updatedLikeIds = hasLiked
  ? allLikes.filter((id: string) => id !== user.id)
  : [...allLikes, user.id];


  try {
    if (!product) {
        throw new Error("Product is undefined");
    }

    if (!product.id) {
        throw new Error("Product does not have an ID");
    }

    const updatedProduct = await payload.update({
        collection: 'products',
        id: product.id,
        data: { likes: updatedLikeIds },
    });

    // console.log("Product updated successfully:", updatedProduct);
    return res.status(200).json({ 
      likeCount: Array.isArray(updatedProduct?.likes) 
          ? updatedProduct?.likes?.length 
          : 0 
  });

  } catch (error:any) {
      console.error("An error occurred:", error.message);
      console.error("Stack trace:", error.stack);
  }
    
  } catch (error) {
    return res.status(500).json({ message : "ye fat rha hai" });
  }
}
