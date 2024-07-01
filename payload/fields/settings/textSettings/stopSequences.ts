import { Field } from "payload/types";

export const stopSequences: Field = {
  type: "array",
  name: "stopsequences",
  label: "Stop Sequences",
  fields: [
    {
      type: "text",
      name: "sequence",
      required: true,
    },
  ],
};
