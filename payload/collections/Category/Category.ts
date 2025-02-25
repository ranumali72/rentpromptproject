import { CollectionConfig } from "payload/types";
// import adminsAndUser from "";
import { anyone } from "../../access/anyone";
import { admins } from "../../access/admins";
import readAccess from "./access/readAccess";

export const Category: CollectionConfig = {
  slug: "category",
  admin: {
    hidden: ({ user }) => user.role !== "admin",
    group: "Admin",
    useAsTitle: "label",
  },
  access: {
    read: readAccess,
    create: admins,
    update: admins,
    delete: admins,
  },
  fields: [
    {
      name: "label",
      type: "text",
      required: true,
      label: "Category Name",
    },
    {
      name: "value",
      type: "text",
      label: "Category Value",
      required: true,
    },
  ],
};
