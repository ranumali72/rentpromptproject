import { Field } from "payload/types";

export const promptinstructions: Field = {
  name: "promptInstructions",
  type: "textarea",
  label: "Prompt Instructions",
  admin: {
    description: "Any extra tips or examples",
    placeholder: "to increase efficency of the prompt to this",
  },
  required: true,
};
