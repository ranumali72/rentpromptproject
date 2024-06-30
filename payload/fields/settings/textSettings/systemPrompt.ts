import { Field } from "payload/types";

export const systemPrompt: Field = {
  name: "systemprompt",
  type: "textarea",
  label: "System Prompt",
  admin: {
    placeholder: "give instructions to the model",
    description: "Set context for the model",
  },
  required: true,
};
