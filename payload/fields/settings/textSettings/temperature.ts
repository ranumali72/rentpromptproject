import { Field } from "payload/types";

export const temperature: Field = {
  name: "temperature",
  type: "number",
  label: "Temperature",
  admin: {
    // description: "Used to seed the output",
    placeholder: "set the temperature",
    description: "Temparature must be at most 2",
  },
  // required: true,
};
