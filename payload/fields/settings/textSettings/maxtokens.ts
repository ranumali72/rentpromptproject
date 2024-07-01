import { Field } from "payload/types";

export const maxTokens: Field = {
  name: "maxtokens",
  type: "number",
  label: "Max Tokens",
  admin: {
    description: "Maximum tokens to be generated",
    placeholder: "number of tokens",
  },
  // required: true,
};
