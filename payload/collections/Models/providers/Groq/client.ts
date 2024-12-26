import Groq from "groq-sdk";
import fs from "fs";

interface ChatGroqInputProps {
  apiKey: string;
  model: string;
  prompt: string;
  systemPrompt?: string;
  negativePrompt?: string;
  image?: any;
  audio?: any;
  settings: {
    temperature?: number;
    maxTokens?: number;
    seed?: number;
    stopSequences?: Array<string>;
    // streaming?: boolean;
    frequency_penalty?: number;
    presence_penalty?: number;
    top_p?: number;
    maxRetries?: number;
  };
}

// const key = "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";
// const textmodel = "llama3-8b-8192";
// const imagemodel = "llama-3.2-11b-vision-preview";
// const negativeprompt = "What's not in this image?";
// const image =
//   "https://encrypted-tbn1.gstatic.com/images?q=tbn:ANd9GcSZhYCuEkzmA0V4faXsxhUKoiVhJDaVVIiVeNF8N-ZNnie3PkXVZ646xQqobKBAniuL9EvkvwT9QMwG1cD8V78MUw";

const runChatGroq = async (args: ChatGroqInputProps) => {
  const {
    apiKey,
    model,
    settings,
    audio,
    image,
    prompt,
    negativePrompt,
    systemPrompt,
  } = args;
  const {
    maxTokens,
    temperature,
    seed,
    stopSequences,
    frequency_penalty,
    presence_penalty,
    top_p,
    maxRetries,
    // streaming,
  } = settings;
  try {
    const groq = new Groq({ apiKey: apiKey, maxRetries: maxRetries });

    let result, metadata;
    if (audio) {
      const transcriptions = await groq.audio.transcriptions.create({
        // audio
        file: fs.createReadStream("./audio.mp3"),
        model: "whisper-large-v3",
        prompt: prompt,
        temperature: temperature,
      });

      result = transcriptions.text;
    } else {
      if (image) {
        const res = await groq.chat.completions.create({
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: negativePrompt,
                },
                {
                  type: "image_url",
                  image_url: {
                    url: `data:image/jpeg;base64,${image}`,
                  },
                },
              ],
            },
          ],
          model: model,
          temperature: temperature,
          max_tokens: maxTokens,
          seed: seed,
          stop: stopSequences,
          frequency_penalty: frequency_penalty,
          presence_penalty: presence_penalty,
          top_p: top_p,
          //   stream: streaming,
          // need to add more settings
        });

        result = res.choices[0].message.content;
        metadata = res.usage;
      } else {
        const res = await groq.chat.completions.create({
          messages: [
            {
              role: "system",
              content: systemPrompt,
            },
            {
              role: "user",
              content: prompt,
            },
          ],
          model: model,
          temperature: temperature,
          max_tokens: maxTokens,
          seed: seed,
          stop: stopSequences,
          frequency_penalty: frequency_penalty,
          presence_penalty: presence_penalty,
          top_p: top_p,
          //   stream: streaming,
          // need to add more settings
        });

        result = res.choices[0].message.content;
        metadata = res.usage;
      }
    }

    return {
      result: result,
      metadata: metadata,
    };
  } catch (e) {
    console.log("Error in the client of groq", e.message);
    return { error: e.message };
  }
};
export default runChatGroq;
