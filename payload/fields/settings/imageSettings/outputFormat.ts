import { Field } from "payload/types";

export const outputFormat: Field = {
  type: "select",
  name: "output_format",
  label: "Output Format",
  options: [
    { label: "webp", value: "webp" },
    { label: "jpg", value: "jpg" },
    { label: "png", value: "png" },
  ],
};
