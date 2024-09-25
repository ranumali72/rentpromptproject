import { PayloadHandler } from "payload/config";
import groqChatClient from "../utilities/groqChatClient";
import replicateChatClient from "../utilities/replicateChatClient";
import replicateImageClient from "../utilities/replicateImageClient";
import openAIModelCall from "../utilities/openaiModel";
import { fillTemplate } from "../utilities/constructTemplate";

export const runModelHandler: PayloadHandler = async (req, res) => {
  const { obj, url }: { obj: any; url: string | null } = req.body;
  const {prompt}=obj
  console.log("runModelHandler obj", obj,);
  const payload = req.payload;
  const id = req.params.id;
  const referer = req.headers.referer || "";
  const isDashboard = referer.includes("/livepreview/models");
  const isStoreFront = referer.includes("/rent");

  if (!id) {
    return res.status(400).send({ success: false, message: "Missing id" });
  }

  let image = url || null;

  try {
    const model: any = await payload.findByID({
      collection: "models",
      id,
    });
    console.log("model from api", model);
    let modelOutput;
    
    // Handle different model types (text or image)
    if (model.type === "text") {
      // Process text models based on the provider
      if (model.provider.text === "groq") {
        modelOutput = await groqChatClient({
          userPrompt: prompt,
          systemPrompt: model.systemPrompt,
          settings: {
            apiKey: model.keys.textgroq?.testApiKey ?? "",
            model: model.keys.textgroq?.testName ?? "",
            maxTokens: model.textReplicateSettings?.maxTokens,
            stopSequences: model.textReplicateSettings?.stopSequences,
            streaming: model.textReplicateSettings?.streaming,
            temperature: model.textReplicateSettings?.temperature,
          },
        });
      } else if (model.provider.text === "replicate") {
        modelOutput = await replicateChatClient({
          userPrompt: prompt,
          systemPrompt: model.systemPrompt,
          settings: {
            apiKey: model.keys.textReplicate?.testApiKey ?? "",
            model: model.keys.textReplicate?.testName ?? "",
            length_penalty: model.textreplicatesettings?.length_penalty,
            maxTokens: model.textReplicateSettings?.maxTokens,
            minTokens: model.textReplicateSettings?.minTokens,
            seed: model.textReplicateSettings?.seed,
            presense_penalty: model.textreplicatesettings?.presense_penalty,
            stopSequences: model.textReplicateSettings?.stopSequences,
            temperature: model.textReplicateSettings?.temperature,
            top_k: model.textreplicatesettings?.top_k,
            top_p: model.textreplicatesettings?.top_p,
          },
        });
      } else if (model.provider.text === "openai") {

        modelOutput = await openAIModelCall({
          apiKey: model.keys.textopenai?.testapikey ?? "",
          model: model.keys.textopenai?.testname ?? "",
          prompt: prompt,
          maxTokens: model.textReplicateSettings?.maxTokens || 1024,
          image: image,
        });
      }
    } else if (model.modelType === "image") {
      // Process image models based on the provider
      if (model.provider.image === "replicate") {
        modelOutput = await replicateImageClient({
          userPrompt: prompt,
          negativePrompt: model.negativePrompt,
          settings: {
            apiKey: model.keys.imageReplicate?.testApiKey ?? "",
            model: model.keys.imageReplicate?.testName ?? "",
            aspect_ratio: model.imagereplicatesettings?.aspect_ratio ?? "1:1",
            output_format: model.imagereplicatesettings?.output_format,

            output_quality: model.imageReplicateSettings?.outputQuality,
            prompt_strength: model.imagereplicatesettings?.prompt_strength,

            seed: model.imageReplicateSettings?.seed,
            steps: model.imageReplicateSettings?.steps,
            image: image,
          },
        });
      }
    }
console.log('modeloutput',modelOutput)
    // Return success with the model output
    res.status(200).send({
      success: true,
      output: modelOutput,
      message: "Model run successfully",
    });
  } catch (error) {
    console.error("Error in runModelHandler:", error);
    res.status(500).send({ success: false, message: error.message });
  }
};
