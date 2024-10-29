import { fal } from "@fal-ai/client";

interface FalAIArgs {
  userPrompt: string;
  settings: {
    apiKey: string;
    model: string;
    seed?: number | null;
    steps?: number|1;
    seconds_start?: number;
    seconds_total?: number;
    num_inference_steps?: number;
    guidance_scale?: number;
    num_frames?: number;
    export_fps?: number;
  };
}

export default async function falAIClient(arg: FalAIArgs) {
  const { userPrompt, settings } = arg;
  try {
    fal.config({
      credentials: settings.apiKey,
    });

    // Submit the request to the Fal AI API
    const result = await fal.subscribe(settings.model, {
      input: {
        prompt: userPrompt,
        seed: settings.seed ?? 2,
        num_inference_steps: settings.num_inference_steps || 4,
        guidance_scale: settings.guidance_scale || 7.5,
        num_frames: settings.num_frames || 16,
        export_fps: settings.export_fps || 8,
        seconds_start: 0,
        seconds_total: 30,
        steps: 100,
      },
      // logs: true,
      // onQueueUpdate: (update) => {
      //   if (update.status === "IN_PROGRESS") {
      //     update.logs.map((log) => log.message).forEach(console.log);
      //   }
      // },
    });
    return result.data; // Return the result data containing video URL
  } catch (error) {
    console.error("FalAIClient Error:", error);
    throw new Error(
      "Failed to communicate with Fal AI. Please contact support."
    );
  }
}
