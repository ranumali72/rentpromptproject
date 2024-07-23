import { PayloadRequest } from "payload/types";
import { PayloadHandler } from "payload/config";

export const rappsLikes: PayloadHandler = async (req: PayloadRequest, res) => {

  const { rentproductId } = req.params;
  const { payload, user } = req;
  const loggedInUserId = user?.id;

  if (!user) {
    return res.status(401).json({ error: "User not authenticated" });
  }

  try {
    const rentproduct = await payload.findByID({
      collection: "rapps",
      id: rentproductId,
      depth: 2,
    });

    const allLikes = rentproduct?.likes
      ? (rentproduct?.likes as { user: { id: string } }[])?.map((like: any) => like?.user?.id)
      : [];
    const hasLiked = allLikes?.includes(loggedInUserId);

    const updatedLikeIds = hasLiked
      ? allLikes?.filter((id: string) => id !== loggedInUserId)
      : [...allLikes, loggedInUserId];

    const updatedLikesArray = updatedLikeIds?.map((id) => {
        return { user: id };
      });

      const updatedrentproduct: any = await payload.update({
        collection: "rapps",
        id: rentproductId,
        data: { likes: updatedLikesArray },
      });

      const likeCount = updatedLikesArray.length;
      const isLikeUpdated = !hasLiked;

      return res.status(201).json({ success: true, likeCount, isLikeUpdated });
   
  } catch (error) {
    return res.status(500).json({ message: "ye fat rha hai" });
  }
};
