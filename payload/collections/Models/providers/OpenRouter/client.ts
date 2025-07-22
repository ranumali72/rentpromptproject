import fs from "fs";
import OpenAI, { toFile } from "openai";

interface OpenrouterInputProps {
  apiKey: string;
  model: string;
  prompt: string;
  image?: string | string[];
  settings: {
    maxtokens?: number;
    max_output_tokens?: number;
    max_completion_tokens?: number;
    frequencyPenalty?: number;
    maxConcurrency?: number;
    stopSequences?: Array<string>;
    temperature?: number;
    topP?: number;
    presencePenalty?: number;
  };
  saveImageToFile?: boolean;
  useOpenRouter?: boolean;
  siteUrl?: string;
  siteTitle?: string;
}

const isLocalFilePath = (str: string) => fs.existsSync(str);

const runOpenRouter = async (args: OpenrouterInputProps) => {
  const {
    apiKey,
    model,
    prompt,
    settings,
    image,
    saveImageToFile,
    useOpenRouter = false,
    siteUrl,
    siteTitle,
  } = args;

  const {
    maxtokens,
    max_completion_tokens,
    frequencyPenalty,
    presencePenalty,
    stopSequences,
    temperature,
    topP,
  } = settings;

  try {
    const openai = new OpenAI({
      apiKey,
      baseURL: useOpenRouter ? "https://openrouter.ai/api/v1" : undefined,
      defaultHeaders: useOpenRouter
        ? {
            "HTTP-Referer": siteUrl || "",
            "X-Title": siteTitle || "",
          }
        : undefined,
    });
    console.log("OpenAI/OpenRouter messages: line 62");

    // const messages: any[] = [
    //   {
    //     role: "user",
    //     content: [
    //       { type: "text", text: prompt },
    //     ],
    //   },
    // ];
    console.log("OpenAI/OpenRouter messages: line 71");

     const messages: any[] = [
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: prompt,
                },
                {
                  type: "image_url",
                  image_url: {
                    url: image,
                  },
                },
              ],
            },
          ]

     console.log("OpenAI/OpenRouter messages: line 90");

    // If image is a remote URL or base64
    if (typeof image === "string" && !isLocalFilePath(image)) {
      messages[0].content.push({
        type: "image_url",
        image_url: { url: image },
      });
    }

    console.log("OpenAI/OpenRouter messages: line 98");
    // Build and send request
    const completion = await openai.chat.completions.create({
      model,
      messages,
      temperature: temperature ?? 0.7,
      top_p: topP ?? 1,
      max_tokens: max_completion_tokens ?? 1000,
      frequency_penalty: frequencyPenalty ?? 0,
      presence_penalty: presencePenalty ?? 0,
      stop: stopSequences ?? undefined,
    });

    console.log("OpenAI/OpenRouter response:", completion.choices?.[0]?.message?.content);
    return {
      result: completion.choices?.[0]?.message?.content,
      usage: completion.usage,
    };

  } catch (e: any) {
    console.error("OpenAI/OpenRouter error:", e.message);
    return { error: e.message };
  }
};

export default runOpenRouter;
