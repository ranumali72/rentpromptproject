import { Field } from "payload/types";
import { sampler } from "../../blocks/sampler";
import { promptinstructions } from "../../blocks/promptInstructions";
import { positivePrompt } from "../../blocks/positivePrompts";
import { negativeprompt } from "../../blocks/negativePrompts";

export const musicSettings: Field = {
  type: "blocks",
  name: "musicSettings",
  label: "Settings",
  blocks: [],//[positivePrompt,negativeprompt, promptinstructions],
  admin: {
    condition: (data) => {
      return data.modelType === "music";
    },
  },
};
