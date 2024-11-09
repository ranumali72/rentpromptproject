import { CollectionConfig } from "payload/types";

export const Category: CollectionConfig = {
  slug: "category",
  admin: {
    useAsTitle: "label",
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
