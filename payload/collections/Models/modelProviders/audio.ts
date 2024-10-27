import { Field } from "payload/types";

export const audioProviders: Field = {
  type: "select",
  name: "audio",
  label: "Audio Model Providers",
  required: true,
  options: [
    { value: "falai", label: "Fal.AI" },
  ],
  admin: {
    condition: (data) => data.type === "audio",
  },
};
