import { CollectionBeforeDeleteHook } from "payload/types";
import CustomError from "../../../access/customError";
import { toast } from "sonner";

const beforeDeleteHook: CollectionBeforeDeleteHook = async ({ req, id }) => {
  const { user } = req;
  const { role } = user;

  // Fetch the document to delete
  const blog = await req.payload.findByID({
    collection: "blogs",
    id,
  });

  // Check the bounty status
  if (blog.status === "approved") {
    // Check if the user is an admin
    if (!role.includes("admin")) {
      toast.error("Only admin can delete approved blog.");

      // throw new CustomError("Only admin can delete approved blog.", 403);
    }
  } else {
    // Allow delete for non-approved bounties for logged-in users
    if (!user) {
      toast.error("Only admin can delete approved blog.");

      // throw new CustomError("You must be logged in to delete a blog.", 403);
    }
  }
};

export default beforeDeleteHook;
