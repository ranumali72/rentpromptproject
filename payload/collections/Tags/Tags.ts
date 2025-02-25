import { CollectionConfig } from "payload/types";
import adminsAndUser from "./access/adminsAndUser";
import { anyone } from "../../access/anyone";
import { admins } from "../../access/admins";
import readAccess from "./access/readAccess";

export const Tags: CollectionConfig = {
  slug: "tags",
  admin: {
    hidden: ({ user }) => user.role !== "admin",
    group: "Admin",
    useAsTitle: "label",
  },
  access: {
    read: readAccess,
    create: adminsAndUser,
    update: adminsAndUser,
    delete: admins,
  },
  fields: [
    {
      name: "label",
      type: "text",
      required: true,
      label: "Tag Name",
    },
    {
      name: "value",
      type: "text",
      label: "Tag Value",
      required: true,
    },
  ],
};
