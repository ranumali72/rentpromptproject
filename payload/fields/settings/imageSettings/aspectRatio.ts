import { Field } from "payload/types";

export const aspectRatio: Field = {
  type: "select",
  name: "aspect_ratio",
  label: "Aspect Ratio",
  options: [
    { label: "1:1", value: "1_1" },
    { label: "16:9", value: "16_9" },
    { label: "21:9", value: "21_9" },
    { label: "2:3", value: "2_3" },
    { label: "3:2", value: "3_2" },
    { label: "4:5", value: "4_5" },
    { label: "5:4", value: "5_4" },
    { label: "9:16", value: "9_16" },
    { label: "9:21", value: "9_21" },
  ],
};
