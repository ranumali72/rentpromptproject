import { Block } from "payload/types";

export const fixedPrompt: Block = {
  slug: "fixedPrompt",
  labels: {
    singular: "fixed prompt",
    plural: "fixed prompts",
  },
  fields: [
    {
      name: "fixedPrompt",
      type: "textarea",
      label: "Write your fixed Prompt here",
      admin: {
        description: "Only input your fixed prompt",
        placeholder: "Only input your fixed prompt",
      },
      required: true,
    },
  ],
};
