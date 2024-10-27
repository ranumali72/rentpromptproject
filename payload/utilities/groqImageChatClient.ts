const Groq = require("groq-sdk");

interface args {
  userPrompt: string;
  systemPrompt?: string;
  image: string | null;
  settings: {
    apiKey: string;
    model: string;
    stopSequences?: Array<string>;
    streaming?: boolean;
    temperature?: number; // default 0.7
    maxTokens?: number;
    top_p?: number;
  };
}

export default async function invokeModel(arg: args) {
  const { userPrompt, systemPrompt, settings, image } = arg;
  const groq = new Groq({ apiKey: settings.apiKey });

  const chatCompletion = await groq.chat.completions.create({
    messages: [
      // {
      //   role: "system",
      //   content: `${systemPrompt}`,
      // },
      {
        role: "user",
        content: [
          {
            type: "text",
            text: `system:${systemPrompt}, user:${userPrompt}`,
          },
          {
            type: "image_url",
            image_url: {
              url: `${image}`,
            },
          },
        ],
      },
    ],
    model: settings.model,
    temperature: settings.temperature,
    max_tokens: settings.maxTokens,
    top_p: settings.top_p,
    stream: settings.streaming,
    stop: null,
  });
  return chatCompletion.choices[0].message.content;
}