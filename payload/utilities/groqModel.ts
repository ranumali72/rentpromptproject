import { ChatGroq } from "@langchain/groq";
import { ChatPromptTemplate } from "@langchain/core/prompts";

export default async function invokeModel(input: string) {
  const model = new ChatGroq({
    apiKey: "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",
  });

  const prompt = ChatPromptTemplate.fromMessages([
    ["system", "You are a helpful assistant"],
    ["human", "{input}"],
  ]);

  const chain = prompt.pipe(model);

  const response = await chain.invoke({
    input: input,
  });

  return response.content;
}
