import { PayloadHandler } from "payload/config";

import { User } from "../../server/payload-types";
import getOutput from "../utilities/runClients";
import { PayloadRequest } from "payload/types";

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

  console.log("obj:", obj)

  const { prompt, key, negativePrompt, systemPrompt , promptText, promptImage } = obj;
  const payload = req.payload;
  const id = req.params.id;
  const referer = req.headers.referer || "";
  const isDashboard = referer.includes("/livepreview/models");
  const isStoreFront = referer.includes("/rent");
  const stream = 'true'

  if (!id) {
    return res.status(400).send({ success: false, message: "Missing id" });
  }

  if (!user) {
    return res
      .status(400)
      .json({ success: false, message: "Please login to run" });
  }

  // let image = url || null;
  console.log("hitting1")
  let image = null;
  if (url) {
    image = url;
  }
  try {
    const model = await payload.findByID({
      collection: "models",
      id,
    });
    const cost = model.cost + model.commision;

    if (user.coinBalance < cost) {
      return res.status(403).send({
        success: false,
        message: "Insufficient credits, please recharge",
      });
    }

    let apiKey = "";
    let modelName = "";
     let awsAccessKeyId = ''
    let awsSecretAccessKey = ''
    let awsRegion = ''

    if (model.provider === "openai") {
      apiKey =
        (key === "prod"
          ? model.prodkeys?.openai?.apikey
          : model.testkeys?.openai?.apikey) ?? "";
      modelName =
        (key === "prod"
          ? model.prodkeys?.openai?.modelname
          : model.testkeys?.openai?.modelname) ?? "";
    } else if (model.provider === "groq") {
      apiKey =
        (key === "prod"
          ? model.prodkeys?.groq?.apikey
          : model.testkeys?.groq?.apikey) ?? "";
      modelName =
        (key === "prod"
          ? model.prodkeys?.groq?.modelname
          : model.testkeys?.groq?.modelname) ?? "";
    } else if (model.provider === "replicate") {
      apiKey =
        (key === "prod"
          ? model.prodkeys?.replicate?.apikey
          : model.testkeys?.replicate?.apikey) ?? "";
      modelName =
        (key === "prod"
          ? model.prodkeys?.replicate?.modelname
          : model.testkeys?.replicate?.modelname) ?? "";
    } else if (model.provider === "falai") {
      apiKey =
        (key === "prod"
          ? model.prodkeys?.falai?.apikey
          : model.testkeys?.falai?.apikey) ?? "";
      modelName =
        (key === "prod"
          ? model.prodkeys?.falai?.modelname
          : model.testkeys?.falai?.modelname) ?? "";
    }
    else if (model.provider === "runway") {
      apiKey =
        (key === "prod"
          ? model.prodkeys?.runway?.apikey
          : model.testkeys?.runway?.apikey) ?? "";
      modelName =
        (key === "prod"
          ? model.prodkeys?.runway?.modelname
          : model.testkeys?.runway?.modelname) ?? "";
    }
     else if (model.provider === "openrouter") {
      apiKey =
        (key === "prod"
          ? model.prodkeys?.openrouter?.apikey
          : model.testkeys?.openrouter?.apikey) ?? "";
      modelName =
        (key === "prod"
          ? model.prodkeys?.openrouter?.modelname
          : model.testkeys?.openrouter?.modelname) ?? "";
    }
    else if(model.provider === 'aws'){
      const awsConfig = key === 'prod' ? model.prodkeys?.aws : model.testkeys?.aws
      
      if (!awsConfig) {
        return Response.json({ success: false, error: 'AWS configuration not found' }, { status: 400 })
      }
      
      modelName = awsConfig.modelname
      awsRegion = awsConfig.awsRegion
      awsAccessKeyId = awsConfig.awsAccessKeyId ?? ''
      awsSecretAccessKey = awsConfig.awsSecretAccessKey ?? ''
    }
console.log("hitting 2")
    const modelOutput = await getOutput({
      modelName,
      apiKey,
      provider: model.provider, 
      prompt,
      promptText,
      promptImage,
      negativePrompt,
      systemPrompt,
      settings: model.type === "text" || model.type === "vision" ? {} : settings,
      image,
       // AWS specific fields
      awsAccessKeyId: awsAccessKeyId,
      awsSecretAccessKey: awsSecretAccessKey,
      awsRegion: awsRegion,
    });

         // Handle streaming responses for OpenAI and AWS
// if (model.provider === 'openai' || model.provider === 'aws') {
//   // These providers return ReadableStream for streaming
//   if (modelOutput instanceof ReadableStream) {
//     return new Response(modelOutput, {
//       headers: { 
//         'Content-Type': 'text/event-stream',
//         'Cache-Control': 'no-cache',
//         'Connection': 'keep-alive'
//       },
//     });
//   }
  
//   // Non-streaming response - should be a string
//   if (typeof modelOutput === 'string') {
//     return Response.json(
//       { success: true, message: 'Model run successfully', data: modelOutput },
//       { status: 200 },
//     )
//   }
  
//   // Handle legacy object format from old OpenAI client
//   if (modelOutput && typeof modelOutput === 'object' && 'result' in modelOutput) {
//     return Response.json(
//       { success: true, message: 'Model run successfully', data: modelOutput.result },
//       { status: 200 },
//     )
//   }
// }

// Handle other providers (Groq, Replicate, etc.)
if (modelOutput && (modelOutput as any).error) {
  return Response.json({ success: false, error: (modelOutput as any).error }, { status: 400 })
}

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
