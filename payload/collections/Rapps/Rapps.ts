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
import { getRappRating, rappRating } from "../../endpoints/rappRating";
import fieldReadAccess from "../../access/fieldReadAccess";

const mongoose = require("mongoose");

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
          // comment: rapp.comment,
        });
      },
    },
    {
      path: "/comment/:rappId",
      method: "post",
      handler: async (req, res) => {
        const { comments } = req.body;
        console.log("comments", comments);
        const { rappId } = req.params;
        console.log("rappId", rappId);
        const { payload, user } = req;
        console.log("user", user);

        try {
          console.log("inside try");
          const rapp: any = await payload.findByID({
            collection: "rapps",
            id: rappId,
          });
          console.log("outside try");

          // console.log("rapptry", rapp);
          if (!rapp) {
            return res.status(404).json({ error: "Rapp not found." });
          }

          console.log("upperside user");

          // Extract userComments from the rapp document
          const userIds =
            (rapp?.userComment as { user: { id: string }; comment: {} }[])?.map(
              (commentedUser) => ({
                user: commentedUser?.user?.id,
                comment: commentedUser?.comment, // Update to match your schema
              })
            ) ?? [];

          console.log("upperside user");

          console.log("userIds", userIds);
          // Check if the current user has already commented
          console.log("upperside iscommented");

          const isCommented = userIds.some(
            (commentedUser) => commentedUser.user === user?.id
          );
          console.log("innerside user");

          console.log("isCommented", isCommented);

          console.log("upperside udatecomment");

          // Update or add comment
          const updatedComment = isCommented
            ? userIds.map((commentedUser) =>
                commentedUser.user === user?.id
                  ? { ...commentedUser, comment: comments }
                  : commentedUser
              )
            : [...userIds, { user: user?.id, comment: comments }];
          console.log("updatedComment", updatedComment);
          console.log("first");
          // Ensure updatedComment matches the expected structure for userComment
          const comment = await payload.update({
            collection: "rapps",
            id: rappId,
            data: {
              userComment: updatedComment,
            },
          });
          console.log("outside");
          console.log("comment", comment);
          return res.status(201).json({ success: true, comment });
        } catch (error) {
          console.error("Error updating comment:", error);
          return res
            .status(500)
            .json({ error: error.message || "Failed to comment." });
        }
      },
    },

    {
      path: "/comment/:rappId",
      method: "get",
      handler: async (req, res) => {
        const { rappId } = req.params;
        const { payload, user } = req;

        try {
          const rapp: any = await payload.findByID({
            collection: "rapps",
            id: rappId,
          });
          if (!rapp) {
            return res.status(404).json({ error: "Rapp not found." });
          }

          // Extract userComments from the rapp document
          const userComments =
            (rapp?.userComment as { user: { id: string }; comment: {} }[]) ??
            [];

          return res
            .status(200)
            .json({ success: true, comments: userComments });
        } catch (error) {
          console.error("Error retrieving comments:", error);
          return res
            .status(500)
            .json({ error: error.message || "Failed to retrieve comments." });
        }
      },
    },

    {
      path: "/rating/:rappId",
      method: "post",
      handler: rappRating
    },
    {
      path: "/rating/:rappId",
      method: "get",
      handler: getRappRating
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
        description: "Select the AI model ",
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
        hidden : true,
        // components: {
        //   Field: Commission,
        // },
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
      min: 0,
      max: 5,
      defaultValue: 0,
      admin: {
        description: "Rate between 1 and 5 stars",
        step: 0.1,
        hidden: true,
      },
    },

    {
      name: "userRatings",
      label: "User Ratings",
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
        {
          name: "rating",
          type: "number",
          required: true,
          min: 0,
          max: 5,
        },
      ],
    },
    {
      name: "userComment",
      label: "user comment",
      type: "array",
      required: false,
      fields: [
        {
          name: "user",
          type: "relationship",
          relationTo: "users",
          required: true,
        },
        {
          name: "comment",
          type: "text",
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
