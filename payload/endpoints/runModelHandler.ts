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

  const { prompt, key, negativePrompt, systemPrompt } = obj;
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
    const model = await payload.findByID({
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

    const apiKey =
      (key === "prod"
        ? model.prodkeys?.groq?.apikey
        : model.testkeys?.groq?.apikey) ?? "";
    const modelName =
      (key === "prod"
        ? model.prodkeys?.groq?.modelname
        : model.testkeys?.groq?.modelname) ?? "";

    const modelOutput = await getOutput({
      modelName: modelName,
      apiKey: apiKey,
      provider: model.provider,
      prompt: prompt,
      negativePrompt: negativePrompt,
      systemPrompt: systemPrompt,
      settings: settings,
      image: image,
    });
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
