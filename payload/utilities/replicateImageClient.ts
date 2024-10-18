import Replicate from "replicate";
enum ASRTIO {
  "1:1",
  "16:9",
  "21:9",
  "2:3",
  "3:2",
  "4:5",
  "5:4",
  "9:16",
  "9:21",
}
enum OPFRMT {
  "webp",
  "jpg",
  "png",
}

interface args {
  userPrompt: string;
  negativePrompt?: string;
  face_image: string | null;
  number_of_images: 1;
  settings: {
    apiKey: string;
    model: `${string}/${string}` | `${string}/${string}:${string}`;
    cfg?: number; // default 3.5, max 20 min 0
    seed?: number;
    steps?: number; // default 28 max 28 min 1
    aspect_ratio?: ASRTIO; // default 1:1
    output_format?: OPFRMT;
    output_quality?: number; // default 90 max 100 min 10
    prompt_strength?: number;
    upscale?: number; // default 2 max 10 min 1
    face_upsample?: boolean; //default true
    background_enhance?: boolean; //default true
    codeformer_fidelity?: number; //default 0.5 max 1 min 0
    image?: string | null;
  };
}

export default async function one(arg: args) {
  try {
    const { userPrompt, negativePrompt, face_image, settings } = arg;

    const replicate = new Replicate({ auth: settings.apiKey });
    const input = {
      width: 768,
      height: 768,
      prompt: userPrompt,
      negative_prompt: negativePrompt,
      face_image: face_image,
      number_of_images: 1,
      cfg: settings.cfg,
      seed: settings.seed,
      steps: settings.steps,
      aspect_ratio: settings.aspect_ratio,
      output_format: settings.output_format,
      output_quality: settings.output_quality,
      prompt_strength: settings.prompt_strength,
      image: settings.image,
    };

    const output = await replicate.run(settings.model, {
      input: input,
    });
    return output;
  } catch (error) {
    console.log("ReplicateImageClient", error);
    throw new Error(`Please contact support team`);
  }
}
