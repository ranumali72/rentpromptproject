import { Field } from "payload/types";
import { seed } from "./seed";
import { temperature } from "./textSettings/temperature";
import { maxTokens } from "./textSettings/maxtokens";
import { minTokens } from "./textSettings/mintokens";
import { stopSequences } from "./textSettings/stopSequences";
import { top_k } from "./textSettings/top_k";
import { top_p } from "./textSettings/top_p";
import { lengthPenalty } from "./textSettings/lengthPenalty";
import { presensePenalty } from "./textSettings/presensePenalty";

export const textReplicateSettings: Field = {
  type: "group",
  name: "textreplicatesettings",
  label: "Settings",
  fields: [
    temperature,
    minTokens,
    {
        name: "maxtokens",
        type: "number",
        label: "Max Tokens",
        
        admin: {
          description: "Maximum tokens to be generated",
          placeholder: "number of tokens",
        },
        
        max: 8000,
    },
    seed,
    stopSequences,
    top_k,
    top_p,
    lengthPenalty,
    presensePenalty,
  ],
  admin: {
    condition: (data) => {
      return data.modelType === "text";
    },
  },
};
