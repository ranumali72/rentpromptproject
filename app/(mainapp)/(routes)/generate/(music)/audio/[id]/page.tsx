"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import { toast } from "sonner";
import { ArrowLeft, Copy, Download, Zap, Save } from "lucide-react";
import { Label } from "@radix-ui/react-dropdown-menu";
import { Input } from "@/components/ui/input";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import ModelSettings from "@/components/ModelSettings"; // Import your ModelSettings component
import ImageUploader from "@/components/ui/ImageUploader";
import { Textarea } from "@/components/ui/textarea";
import { useSetCoinBalance } from "@/lib/userStore";
import { SaveMediaButton } from "@/components/SaveMediaButton";
import { MediaActionsDropdown } from "@/components/ui/MediaActionsDropdown";
import Image from "next/image";

interface Model {
  settings: any;
  id: string;
  name: string;
  description: string;
  type: string;
  organization: string;
  cost: number;
  commission: number;
  enablePrompt: boolean;
  imageinput: boolean;
  provider: string;
  examples: { example: string; id: string }[];
  replicatetextsettings: string[];
  // Note: `replicateimagesettings` is now part of `settings`
}

const ModelDetails = () => {
  const [model, setModel] = useState<Model | null>(null);
  const [output, setOutput] = useState<string | undefined>();
  const [spinLoading, setSpinLoading] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const type = "audio";
  const { id } = useParams();
  const [base64Image, setBase64Image] = useState<string | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [settingsValues, setSettingsValues] = useState({});
  const [prompt, setPrompt] = React.useState("");

  const [audioFile, setAudioFile] = useState<string | null>(null);
  const toggleAdvancedSettings = () => setShowAdvanced(!showAdvanced);
  const router = useRouter();
  const [audioKey, setAudioKey] = useState(0);
  const [modelSettings, setModelSettings] = useState<
    Record<string, number | string>
  >({});

  const setCoinBalance = useSetCoinBalance();

  useEffect(() => {
    if (!id) return;
    const fetchModel = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/models/getModelById/${id}`);
        if (!res.ok) {
          throw new Error("Model not found");
        }
        const data = await res.json();
        setModel(data.data);
        const initialSettings = getInitialSettings(
          data.data.settings.ModelAudioFalSettings
        );

        setModelSettings(initialSettings);
      } catch (error) {
        console.error("Error fetching model:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchModel();
  }, [id, type]);

  const getInitialSettings = (settings) => {
    const initialSettings = {};

    for (const [key, group] of Object.entries(settings)) {
      // Get the first key in each group as the initial setting
      const firstKey = Object.keys(group)[0];
      initialSettings[key] = group[firstKey];
    }

    return initialSettings;
  };

  const handleOnSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAudioFile(null)

    try {
      setSpinLoading(true);
      const formData = new FormData(e.currentTarget);
      const formObject = Object.fromEntries(formData.entries());
      const finalModelSetting = modelSettings ? modelSettings : model.settings;
      const { data: runResponse } = await axios.post(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/runModel/${id}`,
        { obj: formObject, settings: finalModelSetting, url: base64Image }, 
        { withCredentials: true}
      );

      if (runResponse.success === false || runResponse.audio_file === null) {
        toast.error(runResponse.message);
        return;
      }
      const { output } = runResponse;

      if (output.error) {
        toast.error("Currently Model are not available, Please try after some time.");
        const emailResponse = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/model-error-email-sent`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: 'include',
          body: JSON.stringify({ errorMessage: output.error }),
        });
        return;
      }

      //const newAudioFile = output.audioUrlm || output;
      const newAudioFile =
        output.audioUrl || output?.rawResponse?.data?.audio?.url;
      setAudioFile(null);
      setAudioFile(newAudioFile);
      setAudioKey((prevKey) => prevKey + 1);
      setSpinLoading(false);

      const purchaseResponse = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/purchaseGenerateText`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: 'include',
          body: JSON.stringify({
            modelId: id,
          }),
        }
      );

      const data = await purchaseResponse.json();

      try {
        const userRes = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`, {
          credentials: "include",
        });

        if (!userRes.ok) {
          throw new Error("Failed to fetch updated user data");
        }

        const data = await userRes.json();
        setCoinBalance(data.data.coinBalance);
      } catch (fetchError) {
        console.error("❌ Error fetching coin balance:", fetchError);
        toast.error("Failed to update balance. Please try again.");
      }

      if (data.status === "success" && model.cost > 0) {
        toast.success("Credits has been deducted for this run");
      }
      if (data.status === "success" && model.cost === 0) {
        toast.success("Model run successfully");
      }

      setOutput(runResponse.output);
      toast.dismiss();
    } catch (error) {
      setSpinLoading(false);
      if (error.response) {
        toast.error("Failed to communicate with model. Please contact support.");
      } else {
        toast.error("An error occurred. Please try again.");
      }
    } finally {
      setSpinLoading(false);
    }
  };

  const handleCopy = () => {
    if (output) {
      navigator.clipboard.writeText(output).then(
        () => {
          toast.success("Output copied to clipboard");
        },
        (err) => {
          toast.error("Failed to copy output");
          console.error("Could not copy text: ", err);
        }
      );
    }
  };
  const handleDownload = async () => {
    if (audioFile) {
      try {
        // Assume `output` is the URL to the audio file
        const response = await axios.get(audioFile, { responseType: "blob" });
        const blob = new Blob([response.data], {
          type: "audio/wav", // Adjust MIME type if necessary
        });

        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "output.wav"; // Specify the default download file name
        document.body.appendChild(link);
        link.click();

        document.body.removeChild(link);
        window.URL.revokeObjectURL(url); // Clean up
      } catch (error) {
        toast.error("Download failed: " + error.message);
      }
    } else {
      toast.error("No output URL provided for download.");
    }
  };

  const handleDownloadAudio = async () => {
    if (!audioFile) {
      toast.error("No audio file available to download");
      return;
    }

    try {
      let downloadUrl = audioFile;
      let blob; // To hold the blob for cleanup if needed

      // Handle blob URLs (from MediaRecorder etc.)
      if (audioFile.startsWith('blob:')) {
        const response = await fetch(audioFile);
        blob = await response.blob();
        downloadUrl = window.URL.createObjectURL(blob);
      }
      // Handle external URLs - we need to fetch them first to force download
      else if (audioFile.startsWith('http')) {
        const response = await fetch(audioFile);
        blob = await response.blob();
        downloadUrl = window.URL.createObjectURL(blob);
      }

      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `audio-output-${Date.now()}.${blob?.type.includes('mp3') ? 'mp3' : 'wav'}`;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();

      // Cleanup
      setTimeout(() => {
        document.body.removeChild(link);
        if (downloadUrl.startsWith('blob:')) {
          window.URL.revokeObjectURL(downloadUrl);
        }
      }, 100);


    } catch (error) {
      toast.error("Failed to download audio");
      console.error("Download error:", error);
    }
  };
  const handleShareAudio = async () => {
    if (audioFile) {
      try {
        if (navigator.share) {
          // First fetch the audio file as a blob
          const response = await fetch(audioFile);
          const blob = await response.blob();

          // Create a File object from the blob
          const file = new File([blob], 'audio-output.wav', { type: 'audio/wav' });

          // Share the file
          await navigator.share({
            title: 'Audio Output',
            text: `Check out this audio generated by ${model?.name}`,
            files: [file],
          });
        } else {
          // Fallback for browsers that don't support the Web Share API
          await navigator.clipboard.writeText(audioFile);
          toast.success("Audio link copied to clipboard");
        }
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error("Share error:", error);
          toast.error("Failed to share audio");
        }
      }
    } else {
      toast.error("No audio file available to share");
    }
  };



  const handleSettingsChange = (
    updatedSettings: Record<string, number | string>
  ) => {
    setModelSettings(updatedSettings);
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImageFile(e.target.files?.[0] || null);
  };

  if (loading) return <p className="text-center mt-20 md:mt-32">Loading...</p>;
  if (!model) return <p>No model found.</p>;

  return (
    <>
      <div className="min-h-screen py-10">
        {/* Navigate Back Button */}

        <div className="flex justify-start max-w-6xl mx-auto mt-7">
          <button
            onClick={() => router.push("/generate/audio")}
            className="text-white px-3 bg-indigo-700 py-2 my-1 ml-4 rounded-lg shadow-md hover:bg-indigo-600 transition-all duration-200"

          // className="flex ml-3 lg:ml-20 md:mt-12 items-center justify-center w-10 h-10 rounded-full bg-indigo-600 text-white shadow-md hover:bg-indigo-700 transition ease-in-out duration-200"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        </div>
        <div className="max-w-6xl mx-auto grid gap-8 p-3 md:p-6">
          {/* Full-width Model Information */}
          {/* Main Container with Background */}

          {/* Model Information Section */}
          <div className="border border-indigo-500 rounded-lg p-3 md:p-6 shadow-xl bg-indigo-700">
            <div className="flex flex-col md:flex-row justify-between items-start gap-2 mb-4">
              <h1 className="text-3xl font-extrabold text-white capitalize">
                {model.organization}/{model.name}
              </h1>
              <div className="text-base bg-indigo-600 px-3 py-2 rounded-md shadow-md">
                <span className="mb-1 flex items-center">
                  Cost :
                  {model.cost === 0 ? (
                    <span className="font-bold text-yellow-300 text-xl ml-1">
                      Free
                    </span>
                  ) : (
                    <>
                      <span className="font-bold text-yellow-300 text-xl ml-1 flex items-center">
                        {model.cost}
                        <Image
                          src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                          alt="Coin"
                          width={17}
                          height={20}
                          className="inline ml-[1px] mt-[3px]"
                        />
                      </span>
                      <span className="text-lg ml-1 mt-[3px]">credits</span>
                    </>
                  )}
                </span>
              </div>
            </div>
            <p className="text-lg text-gray-300 mb-4 first-letter:uppercase">
              {model.description}
            </p>
            <p className="text-base mb-2">
              <strong>Model Type:</strong>
              <div className=" px-2 py-[2px] rounded-md w-fit inline ml-2 bg-indigo-600 uppercase">
                {" "}
                {model.type}
              </div>
            </p>
            <p className="text-base">
              <strong>Model Provider:</strong>
              <div className=" px-2 py-[2px]  rounded-md w-fit inline ml-2 bg-indigo-600 uppercase">
                {model.provider}
              </div>
            </p>

            {/* Highlight Examples Section */}
            {model.examples.length > 0 && (
              <div className="mt-6">
                <h4 className="text-lg font-semibold text-yellow-400">
                  Examples:
                </h4>
                <div className="flex flex-col md:flex-row gap-1 md:gap-2">
                  {model.examples.map((example, index) => (
                    <div
                      key={example.id}
                      className="bg-indigo-600 text-white p-4 mt-3 rounded-md border border-indigo-500 w-fit"
                    >
                      <p>
                        <strong className="text-yellow-400">
                          Example {index + 1}:
                        </strong>{" "}
                        {example.example}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          {/* Form and Output Section in Two-Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Form Section */}
            <form
              className="border border-indigo-500 rounded-lg p-3 md:p-6 shadow-xl bg-indigo-700"
              onSubmit={handleOnSubmit}
            >
              {model.enablePrompt && (
                <div className="mb-4">
                  <label
                    className="block text-lg font-semibold mb-2 text-yellow-300"
                    htmlFor="prompt"
                  >
                    Enter Prompt:
                  </label>
                  <Textarea
                    name="prompt"
                    id="prompt"
                    className=" text-white bg-indigo-600 border-indigo-500 focus:outline-none focus:ring-2 focus:ring-purple-400"
                    // className="w-full p-3 bg-indigo-600 border border-indigo-400 rounded-lg text-lg text-white focus:outline-none focus:ring-2"
                    placeholder="Type your prompt here..."
                    required
                    value={prompt} // Bind state
                    onChange={(e) => {
                      setPrompt(e.target.value); // Update state
                    }}
                    style={{ overflow: "hidden", resize: "none" }}
                    rows={5}
                  />
                </div>
              )}

              {model.imageinput && (
                <ImageUploader model={model} setBase64Image={setBase64Image} />
              )}

              {/* Advanced Settings */}
              {model?.settings?.length > 0 ? (
                <div className="mb-4">
                  <button
                    type="button"
                    onClick={toggleAdvancedSettings}
                    className="w-full py-2 px-4 bg-yellow-400 text-indigo-700 font-semibold rounded-lg"
                  >
                    {showAdvanced
                      ? "Hide Advanced Settings"
                      : "Show Advanced Settings"}
                  </button>
                </div>
              ) : (
                <div className="py-2">
                  ▶ This model does not support settings.
                </div>
              )}

              {/* Dynamically render the provider-specific settings */}
              {showAdvanced && model.settings.length > 0 && (
                <ModelSettings
                  settings={model?.settings}
                  model={model}
                  onSettingsChange={handleSettingsChange}
                  showAdvancedSettings={showAdvanced}
                />
              )}

              <button
                type="submit"
                disabled={spinLoading}
                className={`w-full py-3 mt-4 rounded-lg text-lg font-semibold text-white 
                bg-gradient-to-r from-amber-500 to-pink-500 hover:bg-gradient-to-4 hover:from-amber-600 hover:to-pink-600 hover:bg-purple-700
                transition-all ease-in-out shadow-lg ${spinLoading ? 'opacity-60' : 'opacity-100'}`}
              >
                {spinLoading ? (
                  "Generating..."
                ) : (
                  <div className="flex items-center justify-center text-center space-x-2">
                    <span>Generate</span>
                    <Zap className="fill-yellow-500 stroke-2 w-6 h-6" />
                  </div>
                )}
              </button>
            </form>

            {/* Output Section */}
            <div className="border border-indigo-500 rounded-lg p-3 md:p-6  shadow-xl bg-indigo-700 flex flex-col justify-between min-h-40 lg:h-full">
              {audioFile ? (
                <div className="relative flex flex-col justify-between h-full">
                  <div className="relative flex-1">
                    <div className="flex items-center justify-between w-full mb-2">
                      <h2 className="text-lg font-semibold text-yellow-400 mr-4">
                        Output:
                      </h2>
                      <MediaActionsDropdown
                        output={audioFile}
                        mediaType="audio"
                        sourceType="model"
                        modelName={model?.name}
                        onDownload={handleDownloadAudio}
                        onShare={handleShareAudio}
                      />
                    </div>

                    <audio key={audioKey} controls className="w-full">
                      <source src={audioFile} type="audio/mpeg" />
                      Your browser does not support the audio tag.
                    </audio>
                  </div>
                </div>
              ) : (spinLoading ? (
                    <div className='border border-gray-400 h-full relative rounded-lg flex flex-col justify-center items-center'>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="w-10 h-10 text-indigo-300 animate-sparkle"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3z" />
                      </svg>
                      <p className="text-indigo-200 text-sm mt-2 animate-pulse">
                        Generating output...
                      </p>
                    </div>
                  ) : (
                    <div className='border border-gray-400 h-full justify-center items-center relative rounded-lg flex flex-col'>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="w-10 h-10 text-indigo-300"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3z" />
                        <path d="M5 19l.5 1.5L7 21l-1.5.5L5 23l-.5-1.5L3 21l1.5-.5L5 19zM19 17l.5 1.5L21 19l-1.5.5L19 21l-.5-1.5L17 19l1.5-.5L19 17z" />
                      </svg>
                      <p className="text-gray-400 text-sm mt-2">
                        Output will be displayed here.
                      </p>
                    </div>
                  ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ModelDetails;
