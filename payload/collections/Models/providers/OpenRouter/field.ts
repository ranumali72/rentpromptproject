import { Field } from "payload/dist/fields/config/types";

export const openrouter: Field = {
  type: "group",
  name: "openrouter",
  admin: {
    description: "Add your OpenRouter keys",
    condition: (data) => data.provider === "openrouter",
  },
  fields: [
    {
      type: "collapsible",
      label: "Keys",
      fields: [
        {
          type: "text",
          name: "modelname",
          required: true,
        },
        {
          type: "text",
          name: "apikey",
          required: true,
        },
      ],
    },
  ],
};
