import { CollectionBeforeDeleteHook } from "payload/types";
import CustomError from "../../../access/customError";
import { toast } from "sonner";

const beforeDeleteHook: CollectionBeforeDeleteHook = async ({ req, id }) => {
  const { user } = req;
  const { role } = user;

  // Fetch the document to delete
  const course = await req.payload.findByID({
    collection: "courses",
    id,
  });

  // Check the bounty status
  if (course.status === "approved") {
    // Check if the user is an admin
    if (!role.includes("admin")) {
    // toast.error("Only admin can delete approved Course.");

      throw new CustomError("Only admin can delete approved Course.", 403);
    }
  } else {
    // Allow delete for non-approved bounties for logged-in users
    if (!user) {
    // toast.error("You must be logged in to delete a Course.");

      throw new CustomError("You must be logged in to delete a Course.", 403);
    }
  }
};

export default beforeDeleteHook;
