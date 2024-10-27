import { Field } from "payload/types";
import { temperature } from "./textSettings/temperature";
import { maxTokens } from "./textSettings/maxtokens";
import { streaming } from "./textSettings/streaming";
import { stopSequences } from "./textSettings/stopSequences";

let arr: string[] = [];
async function name(model: string) {
  const response = await fetch(`/api/models/${model}`, {
    method: "GET",
  });
  const res = await response.json();
  // console.log(res);
  arr = res.settings.text;
  // const array: Array<string> = res.settings.text;
  // array.forEach((ele) => {
  //   if (ele === "systemprompt" && arr.indexOf(systemPrompt) == -1) {
  //     arr.push(systemPrompt);
  //   }
  //   if (ele === "maxtokens" && arr.indexOf(maxTokens) == -1) {
  //     arr.push(maxTokens);
  //   }
  //   if (ele === "mintokens" && arr.indexOf(minTokens) == -1) {
  //     arr.push(minTokens);
  //   }
  //   if (ele === "temperature" && arr.indexOf(temperature) == -1) {
  //     arr.push(temperature);
  //   }
  //   if (ele === "seed" && arr.indexOf(seed) == -1) {
  //     arr.push(seed);
  //   }
  // });
}

export const textGroqSettings: Field = {
  type: "group",
  name: "textgroqsettings",
  label: "Settings",
  fields: [temperature, 
    {
      name: "maxtokens",
      type: "number",
      label: "Max Tokensss",
      
      admin: {
        description: "Maximum tokens to be generatedddd",
        placeholder: "number of tokens",
      },
      
      max: 8000,
    }
    
    , stopSequences, streaming],
  admin: {
    condition: (data) => {
      return data.modelType === "text";
      // if (data.modelType === "text" && data.model) {
      //   name(data.model);
      //   console.log("arr", arr);
      //   return true;s
      // } else {
      //   return false;
      // }
    },
  },
};
