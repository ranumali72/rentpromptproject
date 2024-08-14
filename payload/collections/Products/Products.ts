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
  ],
  fields: [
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
        create: admins,
        read: () => true,
        update: admins,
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
