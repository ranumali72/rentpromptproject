import { ChatOpenAI } from "@langchain/openai";

export default async function invokeModel(input: string) {
  const model = new ChatOpenAI({
    apiKey: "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",
  });

  const res = await model.invoke("Write a song on siddu moosewala");

  return res;
}
