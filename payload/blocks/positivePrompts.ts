import { Field } from "payload/types";

export const positivePrompt: Field = {
  type: "textarea",
  name: "positivePrompt",
  label: "Positive Prompt",
  admin: {
    description: "Put any variables in [square brackets]",
    placeholder: "a cute minimalistic simple [hedgehog] side profile Clipart",
  },
  required: true,
};
