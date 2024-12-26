import runChatGroq from "../collections/Models/providers/Groq/client";

interface GetOutputPropts {
  provider: "groq" | "openai" | "replicate";
  apiKey: string;
  modelName: string;
  prompt: string;
  negativePrompt?: string;
  systemPrompt?: string;
  settings?: any;
  image?: any;
  audio?: any;
}

const getOutput = async (props: GetOutputPropts) => {
  const {
    modelName,
    apiKey,
    image,
    audio,
    negativePrompt,
    prompt,
    systemPrompt,
    settings,
    provider,
  } = props;

  let output;
  switch (provider) {
    case "groq": {
      output = await runChatGroq({
        apiKey: apiKey,
        model: modelName,
        prompt: prompt,
        negativePrompt: negativePrompt,
        systemPrompt: systemPrompt,
        settings: settings,
        image: image,
        audio: audio,
      });
      break;
    }
    case "openai":
      // Handle OpenAI integration
      break;
    case "replicate":
      // Handle Replicate integration
      break;
  }
  return output;
};
export default getOutput;
