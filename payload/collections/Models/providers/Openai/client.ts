import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage } from "@langchain/core/messages";

interface OpenaiInputProps {
  apiKey: string;
  model: string;
  prompt: string;
  image?: any;
  settings: {
    maxTokens?: number;
    frequencyPenalty?: number;
    maxConcurrency?: number;
    stopSequences?: Array<string>;
    temperature?: number;
    topP?: number;
    presencePenalty?: number;
    // streaming?: boolean;
  };
}

const runOpenAi = async (args: OpenaiInputProps) => {
  const { apiKey, model, prompt, settings, image } = args;
  const {
    maxTokens,
    frequencyPenalty,
    maxConcurrency,
    presencePenalty,
    stopSequences,
    temperature,
    topP,
  } = settings;

  try {
    const chat = new ChatOpenAI({
      model: model,
      maxTokens: maxTokens,
      apiKey: apiKey,
      frequencyPenalty: frequencyPenalty,
      maxConcurrency: maxConcurrency,
      stopSequences: stopSequences,
      temperature: temperature,
      topP: topP,
      presencePenalty: presencePenalty,
      //   streaming: true,
    });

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
