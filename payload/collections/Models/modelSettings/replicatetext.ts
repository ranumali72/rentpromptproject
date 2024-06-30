import { Field } from "payload/types";

export const replicateTextSettings: Field = {
  type: "select",
  name: "replicatetextsettings",
  label: "Select Text Model Settings",
  options: [
    { label: "Max tokens", value: "maxtokens" },
    { label: "Min Tokens", value: "mintokens" },
    { label: "Temperature", value: "temperature" },
    { label: "Seed", value: "seed" },
    { label: "Stop Sequences", value: "stopsequences" },
    { label: "top_k", value: "top_k" },
    { label: "top_p", value: "top_p" },
    { label: "Length Penalty", value: "length_penalty" },
    { label: "Presense Penalty", value: "presense_penalty" },
  ],
  // required: true,
  hasMany: true,
  admin: {
    condition: (data) =>
      data.type === "text" && data.provider.text === "replicate",
    description: "Add settings to your text model",
  },
};
