import { PayloadRequest } from "payload/types";
import { PayloadHandler } from "payload/config";

export const likes: PayloadHandler = async (req: PayloadRequest, res) => {
  const { productId } = req.params;
  const { payload, user } = req;
  const loggedInUserId = user?.id;

  if (!user) {
    return res.status(401).json({ error: "User not authenticated" });
  }

  try {
    const product = await payload.findByID({
      collection: "products",
      id: productId,
      depth: 2,
    });

    const allLikes = product?.likes
      ? (product?.likes as { user: { id: string } }[])?.map((like: any) => like?.user?.id)
      : [];
    const hasLiked = allLikes?.includes(loggedInUserId);

    const updatedLikeIds = hasLiked
      ? allLikes?.filter((id: string) => id !== loggedInUserId)
      : [...allLikes, loggedInUserId];

    const updatedLikesArray = updatedLikeIds?.map((id) => {
        return { user: id };
      });

      const updatedProduct = await payload.update({
        collection: "products",
        id: productId,
        data: { likes: updatedLikesArray },
      });

      const likeCount = (updatedProduct?.likes as string[])?.length;
      const isLikeUpdated = !hasLiked;

      return res.status(201).json({ success: true, likeCount, isLikeUpdated });
   
  } catch (error) {
    return res.status(500).json({ message: "ye fat rha hai" });
  }
};
