import { PayloadHandler } from "payload/config";
import { fillTemplate } from "../utilities/constructTemplate";
import groqChatClient from "../utilities/groqChatClient";
import replicateChatClient from "../utilities/replicateChatClient";
import replicateImageClient from "../utilities/replicateImageClient";
import openAIModelCall from "../utilities/openaiModel";
import groqImageChatClient from "../utilities/groqImageChatClient";
import falAIClient from "../utilities/falChatClient";
import replicateVedioClient from "../utilities/replicateVedioClient";
import { vedioReplicateSettings } from "../fields/settings/vedioReplicateSettings";

export const handler: PayloadHandler = async (req, res) => {
  const { obj, url }: { obj: any; url: string | null } = req.body;
  const payload = req.payload;
  const id = req.params.id;
  const urls = req.headers.referer || "";
  const isDashboard = urls.includes("/livepreview/rapps");
  const isStoreFront = urls.includes("/rent");

  if (!id) {
    return res.status(400).send({ success: false, message: "Missing id" });
  }
  let image = null
  if (url) {
    image = url
  }
  try {
    const rapp: any = await payload.findByID({
      collection: "rapps",
      id: id,
    });

    if (isDashboard) {
      const price = rapp.computationcost + rapp.commission;
      if (req.user.coinBalance < price) {
        return res
          .status(400)
          .json({ message: "Insufficient balance, Please recharge" });
      }
    } 

    if (isStoreFront) {
      if (rapp.totalCost > req.user.coinBalance) {
        return res
          .status(400)
          .json({ message: "Insufficient balance, Please recharge" });
      }
    }
    

    const filledString = fillTemplate(rapp.prompt ?? "", obj);

    let modelOutput;
    if (rapp.modelType === "text") {
      if (rapp.model.provider.text === "groq") {
        if (image) {
          modelOutput = await groqImageChatClient({
            userPrompt: filledString,
            systemPrompt: rapp.systemprompt,
            image: image,
            settings: {
              apiKey: rapp.model.keys.textgroq?.testapikey ?? "",
              model: rapp.model.keys.textgroq?.testname ?? "",
              maxTokens: rapp.textreplicatesettings?.maxtokens,
              stopSequences: rapp.textreplicatesettings?.stopSequences,
              streaming: rapp.textreplicatesettings?.streaming,
              temperature: rapp.textreplicatesettings?.temperature,
            },
          });
        } else {
          // call groq client
          modelOutput = await groqChatClient({
            userPrompt: filledString,
            systemPrompt: rapp.systemprompt,
            settings: {
              // need to add prod logic also
              apiKey: rapp.model.keys.textgroq?.testapikey ?? "",
              model: rapp.model.keys.textgroq?.testname ?? "",

              maxTokens: rapp.textreplicatesettings?.maxtokens,
              stopSequences: rapp.textreplicatesettings?.stopSequences,
              streaming: rapp.textreplicatesettings?.streaming,
              temperature: rapp.textreplicatesettings?.temperature,
            },
          });
        }
        //   },
        // });
      } else if (rapp.model.provider.text === "replicate") {
        // call replicate client
        modelOutput = await replicateChatClient({
          userPrompt: filledString,
          systemPrompt: rapp.systemprompt,
          settings: {
            // need to add prod logic also
            apiKey: rapp.model.keys.textreplicate?.testapikey ?? "",
            model: rapp.model.keys.textreplicate?.testname ?? "",

            length_penalty: rapp.textreplicatesettings?.length_penalty,
            maxTokens: rapp.textreplicatesettings?.maxtokens,
            minTokens: rapp.textreplicatesettings?.mintokens,
            seed: rapp.textreplicatesettings?.seed,
            presense_penalty: rapp.textreplicatesettings?.presense_penalty,
            stopSequences: rapp.textreplicatesettings?.stopSequences,
            temperature: rapp.textreplicatesettings?.temperature,
            top_k: rapp.textreplicatesettings?.top_k,
            top_p: rapp.textreplicatesettings?.top_p,
          },
        });
      } else if (rapp.model.provider.text === "openai") {
        modelOutput = await openAIModelCall({
          apiKey: rapp.model.keys.textopenai?.testapikey ?? "",
          image: image,
          maxTokens: 1024,
          model: rapp.model.keys.textopenai?.testname ?? "",
          prompt: filledString,
        });
      }
    } else if (rapp.modelType === "image") {
      if (rapp.model.provider.image === "replicate") {
        modelOutput = await replicateImageClient({
          userPrompt: filledString,
          negativePrompt: rapp.negativeprompt,
          face_image: image  ,
          number_of_images : 1 ,
          settings: {
            // need to add prod logic also
            apiKey: rapp.model.keys.imagereplicate?.testapikey ?? "",
            model: rapp.model.keys.imagereplicate?.testname ?? "",
            aspect_ratio: rapp.imagereplicatesettings?.aspect_ratio ?? "1:1",
            cfg: rapp.imagereplicatesettings?.cfg,
            output_format: rapp.imagereplicatesettings?.output_format ?? "jpg",
            output_quality: rapp.imagereplicatesettings?.output_quality,
            prompt_strength: rapp.imagereplicatesettings?.prompt_strength,
            seed: rapp.imagereplicatesettings?.seed,
            steps: rapp.imagereplicatesettings?.steps,
            image: image,
          },
        });
      }
    } else if(rapp.modelType==="video"){
      //fal vedio model is not working 
      // if(rapp.model.provider.video==="replicate"){
        modelOutput = await replicateVedioClient({
          Prompt: rapp.prompt,
          // negative_prompt : "low quality, worst quality, deformed, distorted, watermark" ,
          image : image , 
          settings: {
            apiKey: rapp.model.keys.videoreplicate?.testapikey ?? "",
            model: rapp.model.keys.videoreplicate?.testname ?? "",
            aspect_ratio: rapp.vedioReplicateSettings?.aspect_ratio ?? "16:9",
            steps: 50,
            seeds : rapp.vedioReplicateSettings?.seeds,
            cfg: rapp?.vedioReplicateSettings?.cfg ?? "3",
            length: 129,
            target_size: rapp?.vedioReplicateSettings?.target_size ?? "640",
          },
        });
    }
    else if(rapp.modelType==="audio"){
      if(rapp.model.provider.audio==="falai"){
        modelOutput = await falAIClient({
          userPrompt: rapp.prompt,
          settings: {
            apiKey: rapp.model.keys.audiofalai?.testapikey ?? "",
            model: rapp.model.keys.audiofalai?.testname ?? "",
            steps: rapp.ModelAudioFalSettings?.steps??100,
            seconds_start:rapp.ModelAudioFalSettings?.seconds_start??0,
            seconds_total:rapp.ModelAudioFalSettings?.seconds_total??30,
            // num_inference_steps: rapp.falaudiosettings?.num_inference_steps || 4,
            // guidance_scale: rapp.falaudiosettings?.guidance_scale || 7.5,
            // num_frames: rapp.falaudiosettings?.num_frames || 16,
            // export_fps: rapp.falaudiosettings?.export_fps || 8,
          },
        });
      }
    }
    res.status(200).send({
      success: true,
      output: modelOutput,
      message: "Model run successfully",
    });
  } catch (error) {
    console.log("Error in runModel", error);
    res.status(500).send({ success: false, message: error.message });
  }
};
