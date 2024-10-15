import { PRODUCT_CATEGORIES, Product_Type } from "../../../constants";
import { Access, CollectionConfig } from "payload/types";
import { User } from "../../../server/payload-types";
import { likes } from "../../endpoints/likes";
import { secureProductData } from "./endpoints/secureProductData";
import { admins } from "../../access/admins";
import readAccess from "./access/readAccess";
import { adminsOrLoggedIn } from "../../access/adminsOrLoggedIn";

export const Products: CollectionConfig = {
  slug: "products",
  admin: {
    useAsTitle: "name",
    group: "Listing",
    defaultColumns: ["name", "approvedForSale", "price"],
  },
  access: {
    create: adminsOrLoggedIn,
    read: readAccess,
    update: adminsOrLoggedIn,
    delete: adminsOrLoggedIn,
  },
  endpoints: [
    {
      path: "/likes/:productId",
      method: "get",
      handler: likes,
    },
    {
      path: "/:productID/secure-data",
      method: "get",
      handler: secureProductData,
    },
    {
      path: "/rating/:productId",
      method: "post",
      handler: async (req, res) => {
        const { rate } = req.body;
        const { productId } = req.params;
        const { payload, user } = req;

        // Validate rating
        if (typeof rate !== "number" || rate < 1 || rate > 5) {
          return res
            .status(400)
            .json({ error: "Rating must be a number between 1 and 5." });
        }

        try {
          // Find the product by ID
          const product: any = await payload.findByID({
            collection: "products",
            id: productId,
          });

          if (!product) {
            return res.status(404).json({ error: "Product not found." });
          }

          // Get user IDs who have already rated the product
          const userIds =
            (
              product?.userRatings as { user: { id: string }; rating: number }[]
            )?.map((ratingId: any) => ({
              user: ratingId?.user?.id,
              rating: ratingId?.rating,
            })) ?? [];

          const isRated = userIds?.some((userId) => userId.user === user?.id);

          // Update or add the user's rating
          const updatedRatings = isRated
            ? userIds.map((rating) =>
                rating.user === user.id ? { ...rating, rating: rate } : rating
              )
            : [...userIds, { user: user.id, rating: rate }];

          // Calculate the new average rating
          const totalRating =
            updatedRatings.reduce(
              (sum, userRating) => sum + userRating.rating,
              0
            ) / updatedRatings.length;

          // Update the product with the new ratings and average
          await payload.update({
            collection: "products",
            id: productId,
            data: { userRatings: updatedRatings, rating: totalRating },
            depth: 2,
          });

          res.status(201).json({ success: true });
        } catch (error) {
          console.error("Error updating rating:", error);
          res.status(500).json({ error: "Failed to update rating." });
        }
      },
    },
    {
      path: "/rating/:productId",
      method: "get",
      handler: async (req, res) => {
        const { productId } = req.params;
        const { user, payload } = req;

        try {
          // Find the product by ID
          const product: any = await payload.findByID({
            collection: "products",
            id: productId,
          });

          if (!product) {
            return res.status(404).json({ error: "Product not found." });
          }

          // Find the user's rating
          const userRating = product.userRatings?.find(
            (rating) => rating.user.id === user.id
          );

          res.json({
            rating: product?.rating || 0,
          });
        } catch (error) {
          console.error("Error fetching user rating:", error);
          res.status(500).json({ error: "Failed to fetch user rating." });
        }
      },
    },
  ],
  fields: [
    {
      name: "name",
      label: "Product Name",
      type: "text",
      required: true,
      admin: {
        description: "This will be the title of the product.",
      },
    },
    {
      name: "description",
      type: "textarea",
      label: "Product Description",
      admin: {
        description:
          "Highlight what makes your product unique and valuable to potential buyers. A thorough and engaging description can help boost your sales, also can use markup for increase readability.",
      },
    },
    {
      name: "price",
      label: "Product Price",
      min: 0,
      max: 100,
      type: "number",
      required: true,
      admin: {
        description: "Price in credit (1 rupee = 1 credit)",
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
          required: false,
        },
        {
          name: "rating",
          type: "number",
          required: false,
          min: 1,
          max: 5,
        },
      ],
    },
    {
      name: "product_type",
      label: "Product Type",
      type: "select",
      options: Product_Type.map(({ label, value }) => ({ label, value })),
      required: true,
      admin: {
        description: "Select the type for the product.",
      },
    },
    {
      name: "category",
      label: "Model Category",
      type: "select",
      options: PRODUCT_CATEGORIES.map(({ label, value }) => ({ label, value })),
      required: true,
      admin: {
        description:
          "Choose the model category that best fits for the application.",
      },
    },
    {
      name: "product_files",
      label: "Product File(s)",
      type: "relationship",
      required: true,
      relationTo: "product_files",
      hasMany: false,
    },
    {
      name: "approvedForSale",
      label: "Product Status",
      type: "select",
      defaultValue: "pending",
      access: {
        create: admins,
        read: () => true,
        update: admins,
      },
      admin: {
        description: "Product status will be approved by admin only.",
      },
      options: [
        {
          label: "Pending verification",
          value: "pending",
        },
        {
          label: "Approved",
          value: "approved",
        },
        {
          label: "Denied",
          value: "denied",
        },
      ],
    },
    {
      name: "isFeatured",
      type: "checkbox",
      label: "Is Featured",
      defaultValue: false,
      //required: true,
      admin: {
        description:
          "Highlight the product in the list by marking it as featured.",
      },
      access: {
        read: admins,
      },
    },
    {
      name: "priceId",
      access: {
        create: () => false,
        read: () => false,
        update: () => false,
      },
      type: "text",
      admin: {
        hidden: true,
      },
    },
    {
      name: "stripeId",
      access: {
        create: () => false,
        read: () => false,
        update: () => false,
      },
      type: "text",
      admin: {
        hidden: true,
      },
    },
    {
      name: "images",
      type: "array",
      label: "Product images",
      minRows: 1,
      maxRows: 4,
      required: true,
      labels: {
        singular: "Image",
        plural: "Images",
      },
      fields: [
        {
          name: "image",
          type: "upload",
          relationTo: "media",
          required: true,
        },
      ],
      admin: {
        description: "Atleast one image is required.",
      },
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
      name: "affiliated_with",
      label: "Affiliated With",
      type: "text",
      required: false,
    },
    {
      name: "user",
      type: "relationship",
      relationTo: "users",
      required: true,
      defaultValue: ({ user }) => {
        if (user) return user.id;
        return "";
      },
      hasMany: false,
      admin: {
        allowCreate: false,
        readOnly: true,
      },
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
  ],
};
