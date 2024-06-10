import { CollectionConfig } from "payload/types";
// import { admins } from "../../access/admins";
// import { adminsOrLoggedIn } from "../../access/adminsOrLoggedIn";
// import { slugField } from "../../fields/slug";
// import { addAuditLogs } from "../../hooks/auditlog";
import { BOUNTY_TAGS, Product_Type } from "../../../constants";
import { truncate } from "fs";

export const Bounties: CollectionConfig = {
  slug: "bounties",
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "status"],
  },
  access: {
    read: () => true,
    create: () => true,
    update: () => true,
    delete: () => true,
  },
//   hooks: {
//     beforeChange: [addAuditLogs],
//   },
  fields: [
    {
      name: "title",
      label: "Title of Bounty",
      type: "text",
      required: true,
    },
    {
      name: "content", // required
      type: "textarea", // required
      label: "Write about your requirements",
      required: true,
    },
    {
      name: "status",
      label: "Bounty Status",
      type: "select",
      defaultValue: "pending",
      access: {
        create: () => true,
        read: () => true,
        update: () => true,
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
      name: "estimatedPrice",
      label: "Enter your estimated price",
      type: "text",
    },
    {
      name: "modelType",
      label: "Select model",
      type: "select",
      defaultValue: "chatgpt",
      options: Product_Type.map(({ label, value }) => ({ label, value }))
    },
    {
      name: "product_files",
      label: "Upload attachments",
      type: "relationship",
      required: false,
      relationTo: "product_files",
      hasMany: false,
    },
    {
      name: "images",
      type: "array",
      label: "Related images",
      minRows: 1,
      maxRows: 4,
      required: false,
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
      name: "user",
      type: "relationship",
      relationTo: "users",
      required: true
    },
    {
      name: "tags",
      label: "Tags",
      type: "select",
      hasMany: true,
      options: BOUNTY_TAGS.map(({ label, value }) => ({ label, value })),
      required: true,
    },
    // slugField(),
    {
      name: "createBy",
      label: "Created By",
      type: "text",
      admin: {
        position: "sidebar",
        readOnly: true,
      },
    },
    {
      name: "updatedBy",
      label: "Updated By",
      type: "text",
      admin: {
        position: "sidebar",
        readOnly: true,
      },
    },
  ],
  timestamps: true,
};
