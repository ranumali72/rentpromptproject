import {  Field } from "payload/types";

export const negativeprompt: Field = {
  type: "textarea",
  name: "negativePrompt",
  label: "Negative Prompt",
  admin: {
    description: "Put any variables in [square brackets]",
    placeholder: "a cute minimalistic simple [hedgehog] side profile Clipart",
  },
  required: true,
};
