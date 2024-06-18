import { Block } from "payload/types";

export const promptinstructions: Block = {
  slug: "promptinstructions",
  labels: {
    singular: "Prompt Instructions",
    plural: "Prompt Instructions",
  },
  fields: [
    {
      name: "promptinstructions",
      type: "textarea",
      label: "Prompt Instructions",
      admin: {
        description: "Any extra tips or examples",
        placeholder: "to increase efficency of the prompt to this",
      },
      required: true,
    },
  ],
};
