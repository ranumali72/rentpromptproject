import { Field } from "payload/types";

export const textProviders: Field = {
  type: "select",
  name: "text",
  label: "Text Model Providers",
  required: true,
  options: [
    { value: "groq", label: "Groq" },
    // { value: "huggingface", label: "Hugging Face" },
    { value: "replicate", label: "Replicate" },
    { value: "openai", label: "OpenAI" },
  ],
  admin: {
    condition: (data) => data.type === "text",
  },
};
