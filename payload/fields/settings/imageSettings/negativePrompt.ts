import { Field } from "payload/types";

export const negativePrompt: Field = {
  type: "textarea",
  name: "negativePrompt",
  label: "Negative Prompt",
  // required: true,
  admin: {
    placeholder: "type your prompt here",
    description: "Put any variables in [square brackets]",
  },
};
