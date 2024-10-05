import React, { useState } from "react";
import axios from "axios";
import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { toast } from "sonner";
import { Copy, Download } from "lucide-react";

interface Model {
  id: string;
  name: string;
  description: string;
  type: string;
  cost: number;
  commision: number;
  provider: { text: string; image: string };
  examples: { example: string; id: string }[];
}

const SerializeModel = (model: Model, user: any, id: string) => {
  const [output, setOutput] = useState<string | undefined>();
  const [spinLoading, setSpinLoading] = useState<boolean>(false);
  const [imageFile, setImageFile] = useState<File | null>(null);

  if (!model) {
    return null;
  }

  const handleOnSubmit = async (e) => {
    e.preventDefault();

    if (!user) {
      toast.error("Please login to use this space");
      return;
    }

    if (user.coinBalance <= model.cost) {
      toast.error("Insufficient coin balance to run this model");
      return;
    }

    try {
      setSpinLoading(true);
      toast.loading("Running...");

      // let imageUrl = null;
      // if (model.type === "image" && imageFile) {
      //   const formData = new FormData();
      //   formData.append("file", imageFile);
      //   const res = await axios.post(
      //     `${process.env.NEXT_PUBLIC_SERVER_URL}/api/media`,
      //     formData,
      //     {
      //       headers: {
      //         "Content-Type": "multipart/form-data",
      //       },
      //     }
      //   );
      //   imageUrl = res.data.doc.url;

      //   if (!imageUrl) {
      //     toast.error("Unable to upload image. Please retry.");
      //     return;
      //   }
      // }

      const formData = new FormData(e.target);
      const formObject = Object.fromEntries(formData.entries());

      const { data: runResponse } = await axios.post(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/runModel/${id}`,
        {
          obj: formObject,
        }
      );

      if (runResponse.success === false) {
        toast.error(runResponse.message);
        return;
      }
      ("");

      toast.dismiss();
      console.log("runResponse", runResponse);
      console.log("output", runResponse.output);
      setOutput(runResponse.output);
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
        const response = await axios.get(output, {
          responseType: "blob",
        });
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

  const handleImageFileChange = (e) => {
    setImageFile(e.target.files?.[0] || null);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-white p-6">
      <div className="bg-indigo-600 h-fit min-h-96 border-4 border-muted-foreground text-white py-4 rounded-lg shadow-lg">
        <div className="flex justify-between items-center mb-2 px-4">
          <h2 className="text-xl font-bold">{model.name}</h2>
          <span className="text-sm">Cost: {model.cost} coins</span>
          <span className="text-sm">
            Commission: {model.commision} commission
          </span>
        </div>

        <div className="px-4 mb-4">
          <p>{model.description}</p>
          <p>
            <strong>Model Type:</strong> {model.type}
          </p>
          <p>
            <strong>Provider:</strong>{" "}
            {model.type === "text" ? model.provider.text : model.provider.image}
          </p>
        </div>

        {/* Display Examples */}
        {model.examples.length > 0 && (
          <div className="px-4 mb-4">
            <h4>Examples:</h4>
            {model.examples.map((example, index) => (
              <div
                key={example.id}
                className="mb-2 max-h-20 overflow-hidden overflow-ellipsis p-2 bg-gray-700 rounded-lg"
              >
                <p className="whitespace-pre-wrap break-words">
                  <strong>Example {index + 1}:</strong> {example.example}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <form className="flex flex-col" onSubmit={handleOnSubmit}>
        <div className="mb-4">
          <label className="block text-lg font-medium mb-1">
            Enter Prompt:
          </label>
          <input
            type="text"
            name="prompt"
            className="w-full p-2 bg-indigo-600 rounded-lg text-lg"
            placeholder="Enter your prompt"
            required
          />
        </div>

        {/* {model.type === "image" && (
          <div className="mb-4">
            <label className="block text-lg font-medium mb-1">
              Upload Image:
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageFileChange}
              className="file:rounded-lg file:bg-indigo-600 file:border-none file:text-white"
              required
            />
          </div>
        )} */}

        {/* {model.imageinput ? (
          <div className="mb-4 px-4">
            <Label className="block text-lg font-medium ml-1 mb-1">
              {"Image"}:
            </Label>

            <Input
              type="file"
              name={"image"}
              required={true}
              accept="image/*"
              onChange={handleImageFileChange}
              className="w-full p-2 bg-indigo-600 rounded-lg text-lg"
              placeholder="Add image"
            />
          </div>
        ) : null} */}

        <button
          type="submit"
          disabled={spinLoading}
          className="bg-indigo-700 py-2 px-4 rounded-lg text-lg font-semibold text-white hover:bg-indigo-600"
        >
          {spinLoading ? "Running..." : "Run Model"}
        </button>
      </form>

      <div className="">
        {output ? (
          <div>
            {model.type === "text" ? (
              <div className="text-sm rounded-lg h-fit relative">
                <div className="bg-indigo-600 z-10 w-full absolute">
                  <h2 className="text-lg mt-1 absolute">Output Section:</h2>
                  <div
                    className="absolute mx-2 p-1 right-0 shadow-lg bg-indigo-600 rounded cursor-pointer"
                    onClick={handleCopy}
                  >
                    {spinLoading ? (
                      <div className="loader"></div>
                    ) : (
                      <Copy className="" />
                    )}
                  </div>
                </div>
                <div className="pt-12">
                  <div className="overflow-y-scroll max-h-80 custom-scrollbar">
                    <ReactMarkdown
                      rehypePlugins={[rehypeSanitize]}
                      remarkPlugins={[remarkGfm]}
                    >
                      {output}
                    </ReactMarkdown>
                  </div>
                </div>
              </div>
            ) : null}
            {model.type === "image" ? (
              <div className="rounded-lg relative h-fit">
                <div
                  className="absolute m-2 p-1 right-0 shadow-lg bg-indigo-600 rounded cursor-pointer"
                  onClick={handleDownload}
                >
                  {spinLoading ? (
                    <div className="loader"></div>
                  ) : (
                    <Download className="" />
                  )}
                </div>
                <img src={output} alt="" className="rounded-lg" />
              </div>
            ) : null}
          </div>
        ) : (
          <p className="text-2xl font-bold text-center mt-28 animate-pulse">
            no output yet
          </p>
        )}
      </div>
    </div>
  );
};

export default SerializeModel;
