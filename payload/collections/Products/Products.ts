import { PRODUCT_CATEGORIES, Product_Type } from "../../../constants";
import { Access, CollectionConfig } from "payload/types";
import { User } from "../../../server/payload-types";
import { likes } from "../../endpoints/likes";
import { secureProductData } from "./endpoints/secureProductData";

const isAdminOrHasAccess =
  (): Access =>
  ({ req: { user: _user } }) => {
    const user = _user as User | undefined;

    if (!user) return false;
    if (user.role === "admin") return true;

    const userProductIDs = (user.products || []).reduce<Array<string>>(
      (acc, product) => {
        if (!product) return acc;
        if (typeof product === "string") {
          acc.push(product);
        } else {
          acc.push(product.id);
        }
        return acc;
      },
      []
    );

    return {
      id: {
        in: userProductIDs,
      },
    };
  };

export const Products: CollectionConfig = {
  slug: "products",
  admin: {
    useAsTitle: "name",
    group: "Listing",
    defaultColumns: ["name", "approvedForSale", "user"],
  },
  access: {
    create: () => true,
    read: isAdminOrHasAccess(),
    update: isAdminOrHasAccess(),
    delete: isAdminOrHasAccess(),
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
  ],
  fields: [
    {
      name: "user",
      type: "relationship",
      relationTo: "users",
      required: true,
      hasMany: false,
      admin: {
        condition: () => false,
      },
    },
    {
      name: "name",
      label: "Name the prompts or assets",
      type: "text",
      required: true,
    },
    {
      name: "description",
      type: "textarea",
      label: "Prompt details",
    },
    {
      name: "price",
      label: "Price in Joule (1 rupee = 1 joule)",
      min: 0,
      max: 100,
      type: "number",
      required: true,
    },
    {
      name: "product_type",
      label: "Product type",
      type: "select",
      options: Product_Type.map(({ label, value }) => ({ label, value })),
      required: true,
    },
    {
      name: "category",
      label: "Product Category",
      type: "select",
      options: PRODUCT_CATEGORIES.map(({ label, value }) => ({ label, value })),
      required: true,
    },
    {
      name: "product_files",
      label: "Product file(s)",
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
        create: ({ req }) => req.user.role === "admin",
        read: ({ req }) => req.user.role === "admin",
        update: ({ req }) => req.user.role === "admin",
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
    },
    {
      name: "affiliated_with",
      label: "Affiliated With",
      type: "text",
      required: false,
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
