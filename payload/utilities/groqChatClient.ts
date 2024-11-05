import { ChatGroq } from "@langchain/groq";
import { ChatPromptTemplate } from "@langchain/core/prompts";

interface args {
  userPrompt: string;
  systemPrompt?: string;
  image?: string | null;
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
    const { userPrompt, systemPrompt, settings, image } = arg;
    const model = new ChatGroq(settings);

    let prompt;
    if (!image) {
      prompt = ChatPromptTemplate.fromMessages([
        ["system", `${systemPrompt} `],
        ["human", "{input}"],
      ]);
    } else {
      prompt = ChatPromptTemplate.fromMessages([
        ["system", `${systemPrompt} ${image}`],
        ["human", "{input}"],
      ]);
    }

    const chain = prompt.pipe(model);
    const response = await chain.invoke({
      input: userPrompt,
    });

    return response.content;

  } catch (error: any) {
    console.log("GroqChatClient Error:", error);
    console.log("GroqChatClient status eroor:", error.status);
    if (error.response?.status === 413) {
      const message =
        error.response.data?.message ||
        "Request too large. Please reduce the input size and try again.";
      console.error(message);
      throw new Error(message);
    } else {
      throw new Error(
        `An error occurred: ${error.message || "Unknown error"}. Please contact support.`
      );
    }
  }
}
