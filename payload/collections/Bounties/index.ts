import { CollectionConfig } from "payload/types";
import { BOUNTY_TAGS, Bounty_Type } from "../../../constants";
import { adminsOrLoggedIn } from "../../access/adminsOrLoggedIn";
import { admins } from "../../access/admins";
import { adminsOrLoggedUser } from "../../access/adminsOrLoggedUser";
import beforeDeleteHook from "./hooks/beforeDelete";
import afterDeleteHook from "./hooks/afterDelete";
import readAccess from "./hooks/readAccess";
import { purchaseBounty } from "../../endpoints/purchaseBounty";
import { addAuditLogs } from "./hooks/auditlog";
import beforeChange from "./hooks/beforeChange";

export const Bounties: CollectionConfig = {
  slug: "bounties",
  admin: {
    useAsTitle: "title",
    group: "Community",
    defaultColumns: ["title", "status", "estimatedPrice" , "description"],
  },
  access: {
    read: readAccess,
    create: adminsOrLoggedIn,
    update: adminsOrLoggedIn,
    delete: adminsOrLoggedIn,
  },
  hooks: {
    beforeChange: [beforeChange, addAuditLogs],
    afterChange: [purchaseBounty],
    beforeDelete: [beforeDeleteHook],
    afterDelete: [afterDeleteHook],
  },

  fields: [
    {
      name: "title",
      label: "Title of the Bounty",
      type: "text",
      required: true,
    },
    {
      name: "content", // required
      type: "textarea", // required
      label: "Mention requirements for this Bounty.",
      required: true,
    },
    {
      name: "completionDate", // required
      type: "date", // required
      label: "Completion Date",
      required: true,
    },
    {
      name: "status",
      label: "Bounty Status (Approved by admin only) ",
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
      name: "estimatedPrice",
      label: "Price in Joule ",
      type: "number",
      min: 0,
      required: true,
      access: {
        create: adminsOrLoggedUser,
        read: () => true,
        update: admins,
      },
      admin :{
      description :" (1 rupee = 1 joule) ",
      },
    },
    {
      name: "bountyType",
      label: "Bounty Related To",
      type: "select",
      defaultValue: "AI",
      options: Bounty_Type.map(({ label, value }) => ({ label, value })),
      required: true,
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
      name: "tags",
      label: "Tags",
      type: "select",
      hasMany: true,
      options: BOUNTY_TAGS.map(({ label, value }) => ({ label, value })),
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
      name: "applicants",
      label: "Applied Users",
      type: "array",
      required: false,
      access: {
        update: () => true,
      },
      admin: {
        readOnly: true,
      },
      fields: [
        {
          name: "userId",
          label: "User IDs",
          type: "relationship",
          relationTo: "users",
          required: true,
        },
        {
          name: "linkedin",
          label: "Linkedin ID",
          type: "text",
          required: true,
          access: {
            read: ({ req: { user } }) => user?.role === "admin",
          },
        },
        {
          name: "phone",
          label: "Phone Number",
          required: true,
          type: "number",
          access: {
            read: ({ req: { user } }) => user?.role === "admin",
          },
        },
        {
          required: true,
          name: "approach",
          label: "Approach",
          type: "text",
        },
      ],
    },
    {
      name: "createdBy",
      label: "Created By",
      type: "text",
      access: {
        read: ({ req: { user } }) => user?.role === "admin",
      },
      admin: {
        position: "sidebar",
        readOnly: true,
      },
    },
    {
      name: "updatedBy",
      label: "Updated By",
      type: "text",
      access: {
        read: ({ req: { user } }) => user?.role === "admin",
      },
      admin: {
        position: "sidebar",
        readOnly: true,
      },
    },
  ],
  timestamps: true,
};
