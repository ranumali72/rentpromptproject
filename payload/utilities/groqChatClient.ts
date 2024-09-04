import { ChatGroq } from "@langchain/groq";
import { ChatPromptTemplate } from "@langchain/core/prompts";

interface args {
  userPrompt: string;
  systemPrompt?: string;
  settings: {
    apiKey: string;
    model: string;
    stopSequences?: Array<string>;
    streaming?: boolean;
    temperature?: number; // default 0.7
    maxTokens?: number;
  };
}

export default async function invokeModel(arg: args) {
  try {
    const { userPrompt, systemPrompt, settings } = arg;

    const model = new ChatGroq(settings);

    const prompt = ChatPromptTemplate.fromMessages([
      ["system", `${systemPrompt}`],
      ["human", "{input}"],
    ]);

    const chain = prompt.pipe(model);
    const response = await chain.invoke({
      input: userPrompt,
    });
    return response.content;
  } catch (error) {
    console.log("GroqChatClient", error);
    throw new Error(`Error in Model, Contact admin`);
  }
}
