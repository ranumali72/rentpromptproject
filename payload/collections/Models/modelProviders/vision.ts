import { Field } from "payload/types";

export const visionProviders: Field = {
  type: "select",
  name: "vision",
  label: "Vision Model Providers",
  required: true,
  options: [
    // { value: "huggingface", label: "Hugging Face" },
    { value: "groq", label: "Groq" },
  ],
  admin: {
    condition: (data) => data.type === "vision",
  },
};
