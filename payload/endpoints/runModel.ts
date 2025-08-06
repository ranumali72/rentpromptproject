import { PayloadHandler } from "payload/config";
import getOutput from "../utilities/runClients";
import { Model } from "@/server/payload-types";
import replaceVariables from "../utilities/replaceVariables";

export const handler: PayloadHandler = async (req, res) => {
  const {
    obj,
    // url,
    promptValues,
    negativeValues,
    systemValues,
    url,
  }: {
    obj: any;
    // url: string | null;
    promptValues: any;
    negativeValues: any;
    systemValues: any;
    url: any;
  } = req.body;
  const payload = req.payload;
  const id = req.params.id;
  const urls = req.headers.referer || "";
  const isDashboard = urls.includes("/livepreview/rapps");
  const isStoreFront = urls.includes("/rent");
   const stream = 'true'

  if (!id) {
    return res.status(400).send({ success: false, message: "Missing id" });
  }
  // let image = null;
  // if (url) {
  //   image = url;
  // }

  try {
    const rapp = await payload.findByID({
      collection: "rapps",
      id: id,
    });

    const model = rapp.model as Model;
    const price = model.cost + (model.commision ?? 0) + (rapp.price ?? 0);
    if (isDashboard) {
      if (req.user.coinBalance < price) {
        return res
          .status(400)
          .json({ message: "Insufficient balance, Please recharge" });
      }
    }

    if (isStoreFront) {
      if (price > req.user.coinBalance) {
        return res
          .status(400)
          .json({ message: "Insufficient balance, Please recharge" });
      }
    }

    const prompt = replaceVariables(rapp.prompt ?? "", obj ?? {});
    const negativePrompt = replaceVariables(
      rapp.negativeprompt ?? "",
      negativeValues ?? {}
    );
    const systemPrompt = replaceVariables(
      rapp.systemprompt ?? "",
      systemValues ?? {}
    );

    let apiKey = "";
    let modelName = "";
    let awsAccessKeyId = ''
    let awsSecretAccessKey = ''
    let awsRegion = ''

    console.log("rapp runmodel line 77");

    if (model.provider === "openai") {
      apiKey =
        (rapp?.key === "prod"
          ? model.prodkeys?.openai?.apikey
          : model.testkeys?.openai?.apikey) ?? "";
      modelName =
        (rapp?.key === "prod"
          ? model.prodkeys?.openai?.modelname
          : model.testkeys?.openai?.modelname) ?? "";
    } else if (model.provider === "groq") {
      apiKey =
        (rapp.key === "prod"
          ? model.prodkeys?.groq?.apikey
          : model.testkeys?.groq?.apikey) ?? "";
      modelName =
        (rapp.key === "prod"
          ? model.prodkeys?.groq?.modelname
          : model.testkeys?.groq?.modelname) ?? "";
    } else if (model.provider === "replicate") {
      apiKey =
        (rapp.key === "prod"
          ? model.prodkeys?.replicate?.apikey
          : model.testkeys?.replicate?.apikey) ?? "";
      modelName =
        (rapp.key === "prod"
          ? model.prodkeys?.replicate?.modelname
          : model.testkeys?.replicate?.modelname) ?? "";
    } else if (model.provider === "falai") {
      apiKey =
        (rapp.key === "prod"
          ? model.prodkeys?.falai?.apikey
          : model.testkeys?.falai?.apikey) ?? "";
      modelName =
        (rapp.key === "prod"
          ? model.prodkeys?.falai?.modelname
          : model.testkeys?.falai?.modelname) ?? "";
    }
    else if (model.provider === "runway") {
      apiKey =
        (rapp.key === "prod"
          ? model.prodkeys?.runway?.apikey
          : model.testkeys?.runway?.apikey) ?? "";
      modelName =
        (rapp.key === "prod"
          ? model.prodkeys?.runway?.modelname
          : model.testkeys?.runway?.modelname) ?? "";
    }
     else if (model.provider === "openrouter") {
      apiKey =
        (rapp.key === "prod"
          ? model.prodkeys?.openrouter?.apikey
          : model.testkeys?.openrouter?.apikey) ?? "";
      modelName =
        (rapp.key === "prod"
          ? model.prodkeys?.openrouter?.modelname
          : model.testkeys?.openrouter?.modelname) ?? "";
    }
    else if(model.provider === 'aws'){
        // Handle AWS Bedrock configuration
        const awsConfig = rapp.key === 'prod' ? model.prodkeys?.aws : model.testkeys?.aws
        
        if (!awsConfig) {
          return Response.json({ success: false, error: 'AWS configuration not found' }, { status: 400 })
        }
        modelName = awsConfig.modelname
        awsRegion = awsConfig.awsRegion
        awsAccessKeyId = awsConfig.awsAccessKeyId ?? ''
        awsSecretAccessKey = awsConfig.awsSecretAccessKey ?? ''
        apiKey = '' // AWS doesn't use traditional API key
      }

    const output = await getOutput({
      modelName: modelName,
      apiKey: apiKey,
      provider: model.provider,
      prompt: prompt,
      negativePrompt: negativePrompt,
      systemPrompt: systemPrompt,
      promptText: prompt,
      promptImage : url,
      settings: rapp.settings ?? {},
      image: url,
        // AWS specific fields
          awsAccessKeyId: awsAccessKeyId,
          awsSecretAccessKey: awsSecretAccessKey,
          awsRegion: awsRegion,
         // jsonOutput: jsonOutput,
    });

    // Handle streaming responses for OpenAI and AWS
// if (model.provider === 'openai' || model.provider === 'aws') {
//   // These providers return ReadableStream for streaming
//   if (output instanceof ReadableStream) {
//     return new Response(output, {
//       headers: { 
//         'Content-Type': 'text/event-stream',
//         'Cache-Control': 'no-cache',
//         'Connection': 'keep-alive'
//       },
//     });
//   }
  
//   // Non-streaming response - should be a string
//   if (typeof output === 'string') {
//     return Response.json(
//       { success: true, message: 'Model run successfully', data: output },
//       { status: 200 },
//     )
//   }
  
//   // Handle legacy object format from old OpenAI client
//   if (output && typeof output === 'object' && 'result' in output) {
//     return Response.json(
//       { success: true, message: 'Model run successfully', data: output.result },
//       { status: 200 },
//     )
//   }
// }

// Handle other providers (Groq, Replicate, etc.)
if (output && (output as any).error) {
  return Response.json({ success: false, error: (output as any).error }, { status: 400 })
}

    res.status(200).send({
      success: true,
      output: output,
      message: "Model run successfully",
    });
  } catch (error) {
    console.log("Error in runModel", error);
    res.status(500).send({ success: false, message: error.message });
  }
};
