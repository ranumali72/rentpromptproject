import { Field } from "payload/types";
import { positivePrompt } from "../../blocks/positivePrompts";
import { promptinstructions } from "../../blocks/promptInstructions";
import { negativeprompt } from "../../blocks/negativePrompts";

export const textSettings: Field = {
  type: "group",
  name: "textSettings",
  // add system prompt
  fields: [positivePrompt, negativeprompt, promptinstructions],
  admin: {
    condition: (data) => {
      return data.modelType === "text";
    },
  },
};
