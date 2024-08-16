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
      depth: 2, // Ensure this is necessary
    });
    if (!rentproduct) {
      return res.status(404).json({ error: "Rent product not found" });
    }

    const allLikes = rentproduct?.likes
      ? (rentproduct?.likes as { user: { id: string } }[])?.map(
          (like: any) => like?.user?.id
        )
      : [];

    const hasLiked = allLikes?.includes(loggedInUserId);

    const updatedLikeIds = hasLiked
      ? allLikes?.filter((id:string) => id !== loggedInUserId)
      : [...allLikes, loggedInUserId];

    const updatedLikesArray = updatedLikeIds?.map((id) => ({
      return :{ user: { id } },
    }));

    const updatedrentproduct:any = await payload.update({
      collection: "rapps",
      id: rentproductId,
      data: { likes: updatedLikesArray },
    });

    const likeCount = updatedLikesArray.length;
    const isLikeUpdated = !hasLiked;

    return res.status(201).json({ success: true, likeCount, isLikeUpdated });
  } catch (error) {
    console.error("Error in rappsLikes handler:", error);
    return res
      .status(500)
      .json({ message: "An error occurred while updating likes." });
  }
};
