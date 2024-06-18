import { Block } from "payload/types";

export const variablePrompt: Block = {
  slug: "variablePrompt",
  labels: {
    singular: "variable prompt",
    plural: "variable prompts",
  },
  fields: [
    {
      name: "variablePrompt",
      type: "textarea",
      label: "Write your variable Prompt here",
      admin: {
        description: "Only input your variable prompt",
        placeholder: "Only input your variable prompt",
      },
      required: true,
    },
  ],
};
