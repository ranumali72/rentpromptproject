"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import { toast } from "sonner";
import { Copy, Download } from "lucide-react";
import { Label } from "@radix-ui/react-dropdown-menu";
import { Input } from "@/components/ui/input";
import { useParams } from "next/navigation";

interface Model {
  id: string;
  name: string;
  description: string;
  type: string;
  cost: number;
  commission: number;
  provider: { text: string; image: string };
  examples: { example: string; id: string }[];
}

const ModelDetails = () => {
  const [model, setModel] = useState<Model | null>(null);
  const [output, setOutput] = useState<string | undefined>();
  const [spinLoading, setSpinLoading] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const type = "image";
  const { id } = useParams();

  useEffect(() => {
    if (!id) return;
    const fetchModel = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api2/models/${id}?type=${type}`);
        if (!res.ok) {
          throw new Error("Model not found");
        }
        const data = await res.json();
        setModel(data.data);
        console.log("model", model);
      } catch (error) {
        console.error("Error fetching model:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchModel();
  }, [id, type]);

  const handleOnSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // if (!user) {
    //   toast.error("Please login to use this space");
    //   return;
    // }

    // if (user.coinBalance < (model?.cost || 0)) {
    //   toast.error("Insufficient coin balance to run this model");
    //   return;
    // }

    try {
      setSpinLoading(true);
      toast.loading("Running...");

      const formData = new FormData(e.currentTarget);
      const formObject = Object.fromEntries(formData.entries());

      const { data: runResponse } = await axios.post(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/runModel/${id}`,
        { obj: formObject }
      );

      if (runResponse.success === false) {
        toast.error(runResponse.message);
        return;
      }

      setOutput(runResponse.output);
      toast.dismiss();
    } catch (error) {
      if (error.response) {
        toast.error(error.response.data.message);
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
    if (output) {
      try {
        const response = await axios.get(output, { responseType: "blob" });
        const blob = new Blob([response.data], { type: "image/png" });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "output.png";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      } catch (error) {
        console.error("Download failed: ", error);
      }
    }
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImageFile(e.target.files?.[0] || null);
  };

  if (loading) return <p>Loading...</p>;
  if (!model) return <p>No model found.</p>;
  return (
    <div className="min-h-screen py-10">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 p-6">
        {/* Left Column: Model Information and Form Section */}
        <div className="space-y-6">
          {/* Model Information */}
          <div className="border border-gray-300 rounded-lg p-6 shadow-lg">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-fuchsia-200">
                {model.name}
              </h2>
              <div className="text-sm">
                <span className="block">Cost: {model.cost} coins</span>
                <span>Commission: {model.commission}</span>
              </div>
            </div>

            <div className="mb-6">
              <p className="mb-2">{model.description}</p>
              <p>
                <strong>Model Type:</strong> {model.type}
              </p>
              <p>
                <strong>Provider:</strong>{" "}
                {model.type === "text"
                  ? model.provider.text
                  : model.provider.image}
              </p>
            </div>

            {model.examples.length > 0 && (
              <div className="mb-4">
                <h4 className="text-lg font-semibold">Examples:</h4>
                {model.examples.map((example, index) => (
                  <div
                    key={example.id}
                    className="bg-lavender p-4 rounded-lg mb-2 border border-gray-200 shadow-sm"
                  >
                    <p>
                      <strong>Example {index + 1}:</strong> {example.example}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Form Section */}
          <form
            className="border border-gray-300 rounded-lg p-6 shadow-lg flex flex-col"
            onSubmit={handleOnSubmit}
          >
            <div className="mb-4">
              <label
                className="block text-lg font-medium mb-2"
                htmlFor="prompt"
              >
                Enter Prompt:
              </label>
              <input
                type="text"
                name="prompt"
                id="prompt"
                className="w-full p-3 border border-gray-300 rounded-lg text-lg text-black focus:outline-none focus:ring-2 focus:ring-indigo-400"
                placeholder="Enter your prompt"
                required
              />
            </div>

            {/* Conditional image input */}
            {model.name === "PuLID" && (
              <div className="mb-4">
                <label
                  className="block text-lg font-medium mb-2"
                  htmlFor="image"
                >
                  Image:
                </label>
                <input
                  type="file"
                  name="image"
                  id="image"
                  required={true}
                  accept="image/*"
                  onChange={handleImageFileChange}
                  className="w-full p-3 border border-gray-300 rounded-lg text-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={spinLoading}
              className="bg-indigo-600 py-3 px-6 rounded-lg text-lg font-semibold text-white hover:bg-indigo-500 transition shadow-md"
            >
              {spinLoading ? "Running..." : "Run Model"}
            </button>
          </form>
        </div>

        {/* Right Column: Output Section */}
        <div className="">
          {output ? (
            <div className="border border-gray-300 rounded-lg p-6 shadow-lg relative">
              {model.type === "text" ? (
                <div className="relative">
                  <div
                    className="absolute top-0 right-0 m-2 cursor-pointer p-2 bg-indigo-600 rounded-full"
                    onClick={handleCopy}
                  >
                    {spinLoading ? <div className="loader"></div> : <Copy />}
                  </div>
                  <h2 className="text-lg font-bold mb-4">Output:</h2>
                  <div className="text-sm overflow-y-scroll max-h-80 custom-scrollbar p-4 bg-white rounded-lg">
                    <ReactMarkdown
                      rehypePlugins={[rehypeSanitize]}
                      remarkPlugins={[remarkGfm]}
                    >
                      {output}
                    </ReactMarkdown>
                  </div>
                </div>
              ) : (
                <div className="relative">
                  <div
                    className="absolute top-0 right-0 m-2 cursor-pointer p-2 bg-indigo-600 rounded-full"
                    onClick={handleDownload}
                  >
                    {spinLoading ? (
                      <div className="loader"></div>
                    ) : (
                      <Download />
                    )}
                  </div>
                  <img src={output} alt="Model output" className="rounded-lg" />
                </div>
              )}
            </div>
          ) : (
            <p className="text-center text-2xl font-semibold mt-10">
              No output yet
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
export default ModelDetails;
