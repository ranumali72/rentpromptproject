import { Field } from "payload/types";
import { sampler } from "../../blocks/sampler";
import { promptinstructions } from "../../blocks/promptInstructions";
import { positivePrompt } from "../../blocks/positivePrompts";
import { negativeprompt } from "../../blocks/negativePrompts";

export const imageSettings: Field = {
  type: "blocks",
  name: "imageSettings",
  label: "Settings",
  blocks: [],//[positivePrompt,negativeprompt, promptinstructions, sampler],
  admin: {
    condition: (data) => {
      return data.modelType === "image";
    },
  },
};

// 1 every model
// 2 done (5 configs)
// 3 kuch bhi code nhi
