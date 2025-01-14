import { PayloadHandler } from "payload/config";
import groqChatClient from "../utilities/groqChatClient";
import replicateChatClient from "../utilities/replicateChatClient";
import replicateImageClient from "../utilities/replicateImageClient";
import openAIModelCall from "../utilities/openaiModel";
import { PayloadRequest } from "payload/types";
import { User } from "../../server/payload-types";
import groqImageChatClient from "../utilities/groqImageChatClient";
import falAIClient from "../utilities/falChatClient";
import replicateVedioClient from "../utilities/replicateVedioClient";
import { negativePrompt } from "../fields/settings/imageSettings/negativePrompt";

export const runModelHandler: PayloadHandler = async (
  req: PayloadRequest,
  res
) => {
  const {
    obj,
    url,
    settings,
  }: { obj: any; url: string | null; settings: any } = req.body;
  const { user }: { user: User } = req;

  const { prompt } = obj;
  // console.log("runModelHandler obj", obj);
  // console.log("runModelHandler settings", settings);
  const payload = req.payload;
  const id = req.params.id;
  const referer = req.headers.referer || "";
  const isDashboard = referer.includes("/livepreview/models");
  const isStoreFront = referer.includes("/rent");

  if (!id) {
    return res.status(400).send({ success: false, message: "Missing id" });
  }

  if (!user) {
    return res
      .status(400)
      .json({ success: false, message: "Please login to run" });
  }

  // let image = url || null;
  let image = null;
  if (url) {
    image = url;
  }
  try {
    const model: any = await payload.findByID({
      collection: "models",
      id,
    });
    // console.log("model in runModelHandler", model);
    const cost = model.cost + model.commision;

    if (user.coinBalance < cost) {
      return res.status(403).send({
        success: false,
        message: "Insufficient credits, please recharge",
      });
    }
    // Utility to convert aspect ratio from 'x_y' to 'x:y'
    const formatAspectRatio = (ratio) => ratio.replace("_", ":");

    let modelOutput;

    // Handle different model types (text or image)
    if (model.type === "text") {
      // Process text models based on the provider
      if (model.provider.text === "groq" ) {
        if (image) {
          modelOutput = await groqImageChatClient({
            userPrompt: prompt,
            //systemPrompt: rapp.systemprompt,
            image: image,
            settings: {
              apiKey: model.keys.textgroq?.testapikey ?? "",
              model: model.keys.textgroq?.testname ?? "",
              // maxTokens: model.textreplicatesettings?.maxtokens,
              // stopSequences: model.textreplicatesettings?.stopSequences,
              // streaming: model.textreplicatesettings?.streaming,
              // temperature: model.textreplicatesettings?.temperature,
            },
          });
        } else {
          // call groq client
          modelOutput = await groqChatClient({
            userPrompt: prompt,
           // systemPrompt: rapp.systemprompt,
            settings: {
              // need to add prod logic also
              apiKey: model.keys.textgroq?.testapikey ?? "",
              model: model.keys.textgroq?.testname ?? "",

              // maxTokens: rapp.textreplicatesettings?.maxtokens,
              // stopSequences: rapp.textreplicatesettings?.stopSequences,
              // streaming: rapp.textreplicatesettings?.streaming,
              // temperature: rapp.textreplicatesettings?.temperature,
            },
          },
          )}
      } else if (model.provider.text === "replicate") {
        modelOutput = await replicateChatClient({
          userPrompt: prompt,
          // systemPrompt: model.systemPrompt,
          settings: {
            apiKey: model.keys.textReplicate?.testapikey ?? "",
            model: model.keys.textReplicate?.testname ?? "",
            // length_penalty: model.textreplicatesettings?.length_penalty,
            // maxTokens: model.textReplicateSettings?.maxTokens,
            // minTokens: model.textReplicateSettings?.minTokens,
            // seed: model.textReplicateSettings?.seed,
            // presense_penalty: model.textreplicatesettings?.presense_penalreplicatevideosettingsty,
            // stopSequences: model.textReplicateSettings?.stopSequences,
            // temperature: model.textReplicateSettings?.temperature,
            // top_k: model.textreplicatesettings?.top_k,
            // top_p: model.textreplicatesettings?.top_p,
          },
        });
      } else if (model.provider.text === "openai") {
        modelOutput = await openAIModelCall({
          apiKey: model.keys.textopenai?.testapikey ?? "",
          model: model.keys.textopenai?.testname ?? "",
          prompt: prompt,
          // maxTokens: model.textReplicateSettings?.maxTokens || 1024,
          image: image,
        });
      }
    } 
    else if(model.type==="vision"){
      if (image) {
        modelOutput = await groqImageChatClient({
          userPrompt: prompt,
          //systemPrompt: rapp.systemprompt,
          image: image,
          settings: {
            apiKey: model.keys.visiongroq?.testapikey ?? "",
            model: model.keys.visiongroq?.testname ?? "",
            // maxTokens: model.textreplicatesettings?.maxtokens,
            // stopSequences: model.textreplicatesettings?.stopSequences,
            // streaming: model.textreplicatesettings?.streaming,
            // temperature: model.textreplicatesettings?.temperature,
          },
        });
      } 
      else{
        modelOutput = await groqChatClient({
          userPrompt: prompt,
          // systemPrompt: rapp.systemprompt,
          settings: {
            // need to add prod logic also
            apiKey: model.keys.visiongroq?.testapikey ?? "",
            model: model.keys.visiongroq?.testname ?? "",

            // maxTokens: rapp.textreplicatesettings?.maxtokens,
            // stopSequences: rapp.textreplicatesettings?.stopSequences,
            // streaming: rapp.textreplicatesettings?.streaming,
            // temperature: rapp.textreplicatesettings?.temperature,
          },
        },
        )
      }
    }
    else if (model.type === "image") {
      // console.log("here");
      // Process image models based on the provider
      if (model.provider.image === "replicate") {
        modelOutput = await replicateImageClient({
          userPrompt: prompt,
          face_image: image ?? "", // Ensure this property is provided
          number_of_images: 1,
          settings: {
            apiKey: model.keys.imagereplicate?.testapikey ?? "",
            model: model.keys.imagereplicate?.testname ?? "",
            aspect_ratio: formatAspectRatio(settings?.aspect_ratio ?? "1_1"), // Convert here
            output_format: settings?.output_format??"jpg",
            output_quality: settings?.outputQuality,
            prompt_strength: settings?.prompt_strength,
            seed: settings?.seed,
            steps: settings?.steps,
            upscale: settings?.upscale??2,
            face_upsample: settings?.face_upsample??true,
            background_enhance: settings?.background_enhance??true,
            codeformer_fidelity: settings?.codeformer_fidelity??0.5,
            image: image,
          },
        });
      }
    } 
    else if(model.type==="video"){
      // if(model.provider.video==="falai"){
      //   modelOutput = await falAIClient({
      //     userPrompt: prompt,
      //     settings: {
      //       apiKey: model.keys.videofalai?.testapikey ?? "",
      //       model: model.keys.videofalai?.testname ?? "",
      //       seconds_start: settings?.seconds_start,
      //       seconds_total: settings?.seconds_end,
      //       seed: settings?.seed,
      //     },
      //   });
      // }
      // else if(model.provider.video === "replicate" ){
        modelOutput = await replicateVedioClient({
          Prompt: prompt,
          //negative_prompt : negative_prompt,
          image :image,
          settings: {
            apiKey: model.keys.videoreplicate?.testapikey ?? "",
            model: model.keys.videoreplicate?.testname ?? "",
            steps: 30,
            seeds : 1,
            cfg: 3,
            length: 97,
            target_size: 640,
            aspect_ratio: formatAspectRatio(settings?.aspect_ratio ?? "16:9"),
          },
        });
        }
    //}
    else if(model.type==="audio"){
      if(model.provider.audio==="falai"){
        modelOutput = await falAIClient({
          userPrompt: prompt,
          settings: {
            apiKey: model.keys.audiofalai?.testapikey ?? "",
            model: model.keys.audiofalai?.testname ?? "",
            seconds_start: settings?.seconds_start??0,
            seconds_total: settings?.seconds_total??30,
            steps: settings?.steps??100,
          },
        });
      }
    }
    //console.log("modeloutput \n", modelOutput);
    // Return success with the model output
    res.status(200).send({
      success: true,
      output: modelOutput,
      message: "Model run successfully",
    });
  } 
  
  
  catch (error) {
    console.error("Error in runModelHandler:", error);
    res.status(500).send({ success: false, message: error.message });
  }
};
