import { PayloadHandler } from "payload/config";
import {
  constructTemplate,
  fillTemplate,
} from "../utilities/constructTemplate";
import groqChatClient from "../utilities/groqChatClient";
import replicateChatClient from "../utilities/replicateChatClient";
import replicateImageClient from "../utilities/replicateImageClient";

export const handler: PayloadHandler = async (req, res, next) => {
  const obj = req.body;

  const payload = req.payload;
  const rapp = await payload.findByID({
    collection: "rapps",
    id: req.params.id,
  });

  // const newResult = await payload.findVersions({
  //   collection: "rapps",
  //   where: {
  //     parent: {
  //       equals: req.params.id,
  //     },
  //   },
  // });
  console.log(rapp);

  const template: string = constructTemplate(rapp);
  const filledString = fillTemplate(template, obj);

  let modelOutput;
  if (rapp.modelType === "text") {
    if (rapp.model.provider.text === "groq") {
      // call groq client
      modelOutput = await groqChatClient({
        userPrompt: filledString,
        systemPrompt: rapp.systemprompt,
        settings: {
          // need to add prod logic also
          apiKey: rapp.model.keys.textgroq?.testapikey ?? "",
          model: rapp.model.keys.textgroq?.testname ?? "",

          maxTokens: rapp.textSettings?.maxtokens,
          stopSequences: rapp.textSettings?.stopSequences,
          streaming: rapp.textSettings?.streaming,
          temperature: rapp.textSettings?.temperature,
        },
      });
    }
    if (rapp.model.provider.text === "replicate") {
      // call replicate client
      modelOutput = await replicateChatClient({
        userPrompt: filledString,
        systemPrompt: rapp.systemprompt,
        settings: {
          // need to add prod logic also
          apiKey: rapp.model.keys.textreplicate?.testapikey ?? "",
          model: rapp.model.keys.textreplicate?.testname ?? "/",

          length_penalty: rapp.textSettings?.length_penalty,
          maxTokens: rapp.textSettings?.maxtokens,
          minTokens: rapp.textSettings?.mintokens,
          seed: rapp.textSettings?.seed,
          presense_penalty: rapp.textSettings?.presense_penalty,
          stopSequences: rapp.textSettings?.stopSequences,
          temperature: rapp.textSettings?.temperature,
          top_k: rapp.textSettings?.top_k,
          top_p: rapp.textSettings?.top_p,
        },
      });
    }
  }

  if (rapp.modelType === "image") {
    if (rapp.model.provider.image === "replicate") {
      // call replicate image client
      modelOutput = await replicateImageClient({
        userPrompt: filledString,
        negativePrompt: "",
        settings: {
          // need to add prod logic also
          apiKey: rapp.model.keys.imagereplicate?.testapikey ?? "",
          model: rapp.model.keys.imagereplicate?.testname ?? "/",

          aspect_ratio: rapp.imageSettings?.aspect_ratio,
          cfg: rapp.imageSettings?.cfg,
          output_format: rapp.imageSettings?.output_format,
          output_quality: rapp.imageSettings?.output_quality,
          prompt_strength: rapp.imageSettings?.prompt_strength,
          seed: rapp.imageSettings?.seed,
          steps: rapp.imageSettings?.steps,
        },
      });
    }
  }
  // const modelOutput = await localModelCall(filledString);
  // const modelOutput = await openaiModelCall(filledString);
  res.send(modelOutput);
};
