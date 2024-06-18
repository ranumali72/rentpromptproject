import { Block } from "payload/types";

export const sampler: Block = {
  slug: "sampler",
  fields: [
    {
      name: "prompt",
      type: "select",
      label: "Sampler",
      options: [
        {
          label: "DP Sampler",
          value: "dp",
        },
        {
          label: "xyz Sampler",
          value: "xyz",
        },
        {
          label: "abc Sampler",
          value: "abc",
        },
      ],
      required: true,
    },
  ],
};
