import { Field } from "payload/types";

export const seed: Field = {
  name: "seed",
  type: "number",
  label: "Seed",
  admin: {
    description: "Used to seed the output",
    placeholder: "random by default",
  },
  //required: true,
};
