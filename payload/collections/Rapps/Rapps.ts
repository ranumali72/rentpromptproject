import { CollectionConfig } from "payload/types";
import { modelType } from "../../fields/modelType";
import { listing } from "../../fields/list";
import { textGroqSettings } from "../../fields/settings/textGroqSettings";
import { textReplicateSettings } from "../../fields/settings/textReplicateSettings";
import { imageReplicateSettings } from "../../fields/settings/imageReplicateSettings";
import { rappsLikes } from "../../endpoints/rappsLikes";
import readAccess from "./access/readAccess";
import { adminsOrLoggedIn } from "../../access/adminsOrLoggedIn";
import { admins } from "../../access/admins";
import ComputationCost from "./components/computeCost";
import Commission from "./components/commision";
import { extractVariablesInBrackets } from "../../../app/utils/extractVariables";
const mongoose = require("mongoose");

interface UserRating {
  user: string; // or ObjectId if you're using it as an ObjectId
  rating: number;
}

interface Rapp {
  userRatings: UserRating[];
  // other properties of the Rapp
}
export const Rapps: CollectionConfig = {
  slug: "rapps",
  // versions: {
  //   drafts: {
  //     autosave: true,
  //   },
  // },
  admin: {
    useAsTitle: "name",
    group: "Listing",
    livePreview: {
      url: ({ data, documentInfo }) => {
        return `${process.env.PAYLOAD_PUBLIC_SITE_URL}/livepreview/${documentInfo.slug}?id=${data.id}`;
      },
    },
    defaultColumns: ["name", "description", "status"],
  },
  access: {
    create: adminsOrLoggedIn,
    read: readAccess,
    update: adminsOrLoggedIn,
    delete: adminsOrLoggedIn,
  },
  endpoints: [
    {
      path: "/rappsLikes/:rentproductId",
      method: "get",
      handler: rappsLikes,
    },
    {
      path: "/livepreview/:id",
      method: "get",
      handler: async (req, res) => {
        const id = req.params.id;
        const rapp = await req.payload.findByID({ collection: "rapps", id });

        res.send({
          images: rapp.images,
          name: rapp.name,
          description: rapp.description,
          modelType: rapp.modelType,
        });
      },
    },
    {
      path: "/getRapp/:rentspaceId",
      method: "get",
      handler: async (req, res) => {
        const rentproductId = req.params.rentspaceId;
        const rapp: any = await req.payload.findByID({
          collection: "rapps",
          id: rentproductId,
          depth: 2,
        });
        // console.log(rapp);
        const systemVariables = extractVariablesInBrackets(rapp.systemprompt);
        const userVariables = extractVariablesInBrackets(rapp.prompt);
        const negativeVariables = extractVariablesInBrackets(
          rapp.negativeprompt
        );
        res.json({
          likes: rapp.likes,
          images: rapp.images,
          name: rapp.name,
          modelType: rapp.modelType,
          modelName: rapp.model?.name,
          id: rapp.id,
          description: rapp.description,
          price: rapp.price,
          totalCost: rapp.totalCost,
          user: rapp.creator.user_name,
          userId: rapp.creator.id,
          systemVariables: systemVariables,
          userVariables: userVariables,
          negativeVariables: negativeVariables,
          creatorName: rapp.creator.user_name,
          creatorId: rapp.creator.id,
          creatorProfile: rapp.creator.profileImage,
          imageinput: rapp.imageinput,
          isFeatured: rapp.isFeatured,
          rating: rapp.rating,
        });
      },
    },

    // Add or update rating for a Rapp
    {
      path: "/rating/:rappId",
      method: "post",
      handler: async (req, res) => {
        const { userId, rating } = req.body; // User ID from the request body
        const { rappId } = req.params;
        console.log("typeof userId", typeof userId);
        const objectIdUserId = mongoose.Types.ObjectId(userId);
        console.log(
          "objectIdUserId",
          typeof objectIdUserId,
          objectIdUserId.toString()
        );
        // Validate input
        if (!mongoose.Types.ObjectId.isValid(userId)) {
          return res.status(400).json({ error: "Invalid User ID format." });
        }
        if (typeof rating !== "number" || rating < 1 || rating > 5) {
          return res
            .status(400)
            .json({ error: "Rating must be a number between 1 and 5." });
        }

        try {
          // Fetch the Rapp by ID
          const rapp = await req.payload.findByID({
            collection: "rapps",
            id: rappId,
          });

          // Check if Rapp exists
          if (!rapp) {
            return res.status(404).json({ error: "Rapp not found." });
          }

          // Check if user has already rated this Rapp
          const existingRatingIndex = rapp.userRatings.findIndex(
            (userRating:any) =>
              userRating.user.toString() === objectIdUserId.toString()
          );
          console.log("existingRatingIndex", existingRatingIndex);
          if (existingRatingIndex !== -1) {
            // Update existing rating
            rapp.userRatings[existingRatingIndex].rating = rating;
          } else {
            // Add new rating
            rapp.userRatings.push({
              user: objectIdUserId,
              rating,
            });
          }

          // Calculate the new average rating
          const totalRatings = rapp.userRatings.reduce(
            (acc, userRating) => acc + userRating.rating,
            0
          );
          console.log("totalRatings", totalRatings);
          const averageRating = totalRatings / rapp.userRatings.length;
          console.log("averageRating", averageRating);
          // Update the Rapp with the new average rating
          const updatedRapp = await req.payload.update({
            collection: "rapps",
            id: rappId,
            data: {
              rating: averageRating, // Store updated average rating
              userRatings: rapp.userRatings.map(({ user, rating }) => ({
                user: user.toString(), // Ensure the user ID is in string format for the relationship
                rating, // Keep the rating as is
              })),
            },
          });

          return res.json(updatedRapp);
        } catch (error) {
          console.error("Error updating rating:", error);
          // Provide a more informative error response
          return res
            .status(500)
            .json({ error: error.message || "Failed to update rating." });
        }
      },
    },
  ],

  fields: [
    modelType,
    // model
    {
      type: "relationship",
      relationTo: "models",
      name: "model",
      label: "Generation Model",
      required: true,
      admin: {
        allowCreate: false,
        description: "Select the AI model",
      },
      filterOptions: ({ data }) => {
        return {
          type: {
            equals: data.modelType,
          },
        };
      },
    },
    {
      type: "number",
      name: "computationcost",
      label: "Computation Cost",
      defaultValue: 0,
      admin: {
        components: {
          Field: ComputationCost,
        },
      },
      // validate: (val) => {
      //   console.log("val", val);
      //   return true;
      // },
    },
    {
      type: "number",
      name: "commission",
      label: "Commision",
      admin: {
        components: {
          Field: Commission,
        },
      },
      // validate: (val) => {
      //   console.log("val", val);
      //   return true;
      // },
    },
    // systemprompt
    {
      name: "systemprompt",
      type: "textarea",
      label: "System Prompt",
      admin: {
        placeholder: "give instructions to the model",
        description: "Set context for the model",
        condition: (data) => data.modelType === "text",
      },
      required: true,
    },
    // prompt
    {
      type: "textarea",
      name: "prompt",
      label: "User Prompt",
      required: true,
      admin: {
        placeholder:
          "a cute minimalistic simple [hedgehog] side profile Clipart",
        description: "Put any variables in [square brackets]",
      },
    },
    // negativeprompt
    {
      type: "textarea",
      name: "negativeprompt",
      label: "Negative Prompt",
      required: true,
      admin: {
        placeholder: "give negative prompt",
        description: "Add something to neglect",
        condition: (data) => data.modelType === "image",
      },
    },
    {
      name: "rating",
      label: "Rating",
      type: "number",
      required: false,
      min: 1,
      max: 5,
      defaultValue: 0,
      admin: {
        description: "Rate between 1 and 5 stars",
        step: 0.1,
      },
    },
    {
      name: "userRatings",
      label: "User Ratings",
      type: "array",
      admin: {
        hidden: false, 
      },
      fields: [
        {
          name: "user",
          type: "relationship",
          relationTo: "users",
          required: true,
        },
        {
          name: "rating",
          type: "number",
          required: true,
          min: 1,
          max: 5,
        },
      ],
    },
    {
      name: "status",
      label: "Rapps Status",
      type: "select",
      defaultValue: "pending",
      required: true,
      access: {
        create: admins,
        read: () => true,
        update: admins,
      },
      options: [
        {
          label: "Approved",
          value: "approved",
        },
        {
          label: "Denied",
          value: "denied",
        },
        {
          label: "Pending verification",
          value: "pending",
        },
      ],
    },
    {
      type: "checkbox",
      name: "needsApproval",
      label: "Send for Approval",
      admin: {
        description: "Mark this item as needing approval.",
        position: "sidebar",
      },
      defaultValue: false,
    },

    {
      name: "isFeatured",
      type: "checkbox",
      label: "Is Featured",
      defaultValue: false,
      //required: true,
      admin: {
        description:
          "Highlight the rapp in the list by marking it as featured.",
      },
      access: {
        read: admins,
      },
    },
    {
      type: "checkbox",
      name: "imageinput",
      label: "Allow user to send image as Input",
      admin: {
        description: "User will be able to give image as input to your Rapp",
        // condition: (data) => data.modelType === "image",
      },
      defaultValue: false,
      required: true,
    },
    {
      name: "likes",
      type: "array",
      admin: {
        hidden: true,
      },
      fields: [
        {
          name: "user",
          type: "relationship",
          relationTo: "users",
          required: true,
        },
      ],
    },
    // textGroqSettings,
    textReplicateSettings,
    imageReplicateSettings,
    ...listing,
  ],
};
