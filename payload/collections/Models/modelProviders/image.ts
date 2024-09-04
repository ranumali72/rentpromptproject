import { Field } from "payload/types";

export const imageProviders: Field = {
  type: "select",
  name: "image",
  label: "Image Model Providers",
  required: true,
  options: [
    // { value: "huggingface", label: "Hugging Face" },
    { value: "replicate", label: "Replicate" },
  ],
  admin: {
    condition: (data) => data.type === "image",
  },
};
