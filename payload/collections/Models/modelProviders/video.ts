import { Field } from "payload/types";

export const videoProviders: Field = {
  type: "select",
  name: "video",
  label: "Video Model Providers",
  required: true,
  options: [
    // { value: "huggingface", label: "Hugging Face" },
    { value: "falai", label: "Fal.AI" },
    { value: "replicate", label: "Replicate" },
  ],
  admin: {
    condition: (data) => data.type === "video",
  },
};
