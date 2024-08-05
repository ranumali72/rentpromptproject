import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage } from "@langchain/core/messages";

interface args {
  model: string;
  apiKey: string;
  maxTokens: number;
  prompt: string;
  image: string | null;
}
export default async function invokeModel({
  model,
  apiKey,
  maxTokens,
  prompt,
  image,
}: args) {
  const chat = new ChatOpenAI({
    // model: "gpt-4o-mini-2024-07-18",
    model: model,
    // maxTokens: 1024,
    maxTokens: maxTokens,
    // apiKey: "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",
    apiKey: apiKey,
  });
  const textContent = {
    type: "text",
    // text: "what's in this image",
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

  try {
    const res = await chat.invoke([message]);
    // console.log(res.content);
    return res.content;
  } catch (e) {
    console.log(e);
    return e.message;
  }
}
