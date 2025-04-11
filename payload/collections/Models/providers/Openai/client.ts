import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage } from "@langchain/core/messages";

interface OpenaiInputProps {
  apiKey: string;
  model: string;
  prompt: string;
  image?: any;
  settings: {
    maxtokens?: number;
    frequencyPenalty?: number;
    maxConcurrency?: number;
    stopSequences?: Array<string>;
    temperature?: number;
    topP?: number;
    presencePenalty?: number;
  };
}

const runOpenAi = async (args: OpenaiInputProps) => {
  const { apiKey, model, prompt, settings, image } = args;
  const {
    maxtokens,
    frequencyPenalty,
    maxConcurrency,
    presencePenalty,
    stopSequences,
    temperature,
    topP,
  } = settings;

  try {

    if(model === "o3-mini"){
      var config: any = {
        model: model,
        max_completion_tokens: maxtokens || 500,
        apiKey: apiKey,
        frequencyPenalty: frequencyPenalty || 0,
        maxConcurrency: maxConcurrency || 1,
        // temperature: temperature || 0.5,
        topP: topP || 1,
        presencePenalty: presencePenalty || 0,
      };
    }else{
        var config: any = {
        model: model,
        maxTokens: maxtokens || 500,
        apiKey: apiKey,
        frequencyPenalty: frequencyPenalty || 0,
        maxConcurrency: maxConcurrency || 1,
        temperature: temperature || 0.5,
        topP: topP || 1,
        presencePenalty: presencePenalty || 0,
      };
    }
    

    if (stopSequences && stopSequences.length > 0) {
      config.stopSequences = stopSequences;
    }

    const chat = new ChatOpenAI(config);

    const textContent = {
      type: "text",
      text: prompt,
    };
    const imageContent = {
      type: "image_url",
      image_url: {
        url: image,
      },
    };

    let message;
    if (image) {
      message = new HumanMessage({
        content: [textContent, imageContent],
      });
    } else {
      message = new HumanMessage({
        content: [textContent],
      });
    }

    const res = await chat.invoke([message]);
    return {
      result: res.content,
      metadata: res.usage_metadata,
    };
  } catch (e) {
    console.log("Error in the client of OpenAI", e.message);
    return { error: e.message };
  }
};

export default runOpenAi;