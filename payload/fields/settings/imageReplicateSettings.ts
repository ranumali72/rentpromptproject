import { Field } from "payload/types";
import { seed } from "./seed";
import { outputQuality } from "./imageSettings/outputQuality";
import { cfg } from "./imageSettings/cfg";
import { steps } from "./imageSettings/steps";
import { promptStrength } from "./imageSettings/promptStrength";
import { aspectRatio } from "./imageSettings/aspectRatio";
import { outputFormat } from "./imageSettings/outputFormat";

export const imageReplicateSettings: Field = {
  type: "group",
  name: "imagereplicatesettings",
  label: "Settings",
  fields: [
    outputQuality,
    seed,
    cfg,
    steps,
    promptStrength,
    // aspectRatio,
    // outputFormat,
  ],
  admin: {
    condition: (data) => {
      return data.modelType === "image";
    },
  },
};
