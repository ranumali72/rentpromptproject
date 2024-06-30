import { Field } from "payload/types";

export const textSettings: Field = {
  type: "select",
  name: "text",
  label: "Select Text Model Settings",
  options: [
    // prompt will be default
    { label: "System Prompt", value: "systemprompt" },
    { label: "Max tokens", value: "maxtokens" },
    { label: "Min Tokens", value: "mintokens" },
    { label: "Temperature", value: "temperature" },
    { label: "Seed", value: "seed" },
  ],
  // required: true,
  hasMany: true,
  admin: {
    condition: (data) => data.type === "text",
    description: "Add settings to your text model",
  },
};
