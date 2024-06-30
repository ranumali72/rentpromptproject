import { Field } from "payload/types";

export const minTokens: Field = {
  name: "mintokens",
  type: "number",
  label: "Min Tokens",
  admin: {
    description: "Minumum tokens to be generated",
    placeholder: "number of tokens",
  },
  // required: true,
};
