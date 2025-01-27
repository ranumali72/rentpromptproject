"use client";

import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import { Copy, Download, Pencil } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import coinImage from "../../public/img/coin-png.png";
import { User } from "@/server/payload-types";
import RentModal from "./RentModal";
import Link from "next/link";
import { jsPDF } from "jspdf";
import { saveAs } from "file-saver";
// import { Document, Packer, Paragraph, TextRun } from "docx";
import { GrDocumentPdf } from "react-icons/gr";
import { SpaceModal } from "@/components/SpaceModal";
import { FaRegFileWord } from "react-icons/fa";
import ImageWithAspectRatio from "@/components/ImageWithAspectRatio";

interface RentFormProps {
  rapp: any;
  user: User;
}

const RentForm = ({ rapp, user }: RentFormProps) => {
  const [output, setOutput] = useState<string | undefined>();
  const [data, setData] = useState<string | undefined>();
  const [spinLoading, setSpinLoading] = useState<boolean>(false);
  // const [imageFile, setImageFile] = useState<String | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [audioKey, setAudioKey] = useState(0);
  const [videoOutput, setVideoOutput] = useState("");
  const [audioFile, setAudioFile] = useState<string | null>(null);
  const [modelSettings, setModelSettings] = useState<
    Record<string, number | string>
  >({});

  const rappsPurchasesCount = rapp?.purchases?.length;

  const handleOnSubmit = async (e: any) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please login to use this space");
      return;
    }
    if (user.coinBalance <= rapp.totalCost) {
      toast.error("Insufficient Credits to Run this rapps");
      return;
    }
    try {
      setSpinLoading(true);
      toast.loading("Running...");
      let imageUrl = null;
      if (rapp.imageinput) {
        const res = await axios.post(
          `${process.env.NEXT_PUBLIC_SERVER_URL}/api/media`,
          {
            file: imageFile,
          },
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          }
        );
        imageUrl = res.data.doc.url;
        if (!imageUrl) {
          toast.error("Unable to upload image. Please retry.");
          return;
        }
      }

      const formData = new FormData(e.target);
      const formObject: Record<string, any> = Object.fromEntries(
        formData.entries()
      );

      const { data: runResponse } = await axios.post(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/run/${rapp.id}`,
        {
          obj: formObject,
          url: imageUrl,
        }
      );

      if (runResponse.success === false) {
        toast.error(runResponse.message);
        return;
      }

      //audio generation model 
      const { output } = runResponse;


      // Fetch the image from the URL provided in the response
      // const imageUrlFromModel = output;
      // const res = await fetch(imageUrlFromModel);

      // // Check the MIME type of the response
      // const contentType = res.headers.get("content-type");
      // if (!contentType || !contentType.startsWith("image/")) {
      //   toast.error("The server returned an invalid image file.");
      //   console.error("Invalid MIME type:", contentType);
      //   return;
      // }

      // const blob = await res.blob();
      // const reader = new FileReader();
      // reader.onloadend = () => {
      //   const base64Image = reader.result as string;
      //   setOutput(base64Image); // Set the base64 image as the output
      // };
      // reader.readAsDataURL(blob);

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/rappsPurchase/purchaseRapps`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            RappsId: rapp.id,
          }),
        }
      );

      const result = await response.json();
      toast.dismiss();

      if (response.ok) {
        toast.success("Rapp Run Successful and Credits have been deducted.");
      } else {
        toast.error(result.message);
      }
      setData(runResponse.output);
      setVideoOutput(runResponse?.output?.video?.url);
      const newAudioFile = runResponse?.output?.audio_file?.url;
      setAudioFile(newAudioFile);
      setAudioKey((prevKey) => prevKey + 1); 

      setOutput(runResponse.output.result || runResponse.output);
    } catch (error) {
      toast.dismiss();
      console.log("Error caught in catch block:", error); // Check if it enters here

      if (error.response) {
        console.log("Response error:", error.response); // Log error response details
        toast.error(error.response.data.message);
      } else {
        console.error("Error during request:", error);
        toast.error("An error occurred. Please try again.");
      }
    } finally {
      toast.dismiss();
      setSpinLoading(false);
    }
  };

  const handleCopy = () => {
    setSpinLoading(true);
    if (output) {
      navigator.clipboard.writeText(output).then(
        () => {
          toast.success("Output copied to clipboard");
          setSpinLoading(false);
        },
        (err) => {
          toast.error("Failed to copy output");
          console.error("Could not copy text: ", err);
          setSpinLoading(false);
        }
      );
    }
  };

  const [text, setText] = useState("");
  const [showOptions, setShowOptions] = useState(false);

  const handleDownloadPdf = () => {
    const doc = new jsPDF();
    const pageHeight = doc.internal.pageSize.getHeight();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 10;
    const maxWidth = pageWidth - margin * 2;
    const lineHeight = 10;
    let cursorY = margin;
    const lines = doc.splitTextToSize(output, maxWidth);
    lines.forEach((line) => {
      if (cursorY + lineHeight > pageHeight - margin) {
        doc.addPage();
        cursorY = margin;
      }
      doc.text(line, margin, cursorY);
      cursorY += lineHeight;
    });
    doc.save("output.pdf");
    setShowOptions(false);
  };

  const handleDownloadWord = () => {
    const blob = new Blob([output], {
      type: "application/msword",
    });
    saveAs(blob, "output.doc");
    setShowOptions(false);
  };

  const optionsRef = useRef(null);
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (optionsRef.current && !optionsRef.current.contains(event.target)) {
        setShowOptions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleDownload = async () => {
    setSpinLoading(true);
    if (output) {
      try {
        const response = await axios.get(output, { responseType: "blob" });
        const blob = new Blob([response.data], {
          type: response.headers["content-type"] || "image/png",
        });

        const url = window.URL.createObjectURL(blob);

        const link = document.createElement("a");

        const format = modelSettings.output_format || "png";
        link.href = url;
        link.download = `output.${format}`;
        document.body.appendChild(link);
        link.click();
        setSpinLoading(false);
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      } catch (error) {
        toast.error("Download failed: ", error);
        setSpinLoading(false);
      }
    } else {
      toast.error("No output URL provided for download.");
    }
  };

  const handleImageClick = () => {
    setIsModalOpen(true);
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImageFile(e.target.files?.[0] || null);
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    e.target.style.height = "auto"; // Reset height to auto to calculate new height
    e.target.style.height = `${e.target.scrollHeight}px`; // Set the height to the scroll height
  };

  const systemPrompt = rapp?.systemVariables?.map((variable, i) => {
    // Check if the variable is an object or a string
    if (typeof variable === "object" && variable !== null) {
      return (
        <div key={i} className="mb-4">
          <Label className="block text-lg font-medium ml-1 mb-1">{variable.displayName}:</Label>
          <Input
            type="text"
            name={variable.name}
            className="w-full p-2 bg-indigo-600 rounded-lg text-lg"
            placeholder={variable.placeholder || ""}
            required={true}
          />
          <p className="text-sm">{variable.description || ""}</p>
        </div>
      );
    } else if (typeof variable === "string") {
      // Handle the simple string case
      return (
        <div key={i} className="mb-4">
          <Label className="block text-lg font-medium ml-1 mb-1">{variable}:</Label>
          <Input
            type="text"
            name={variable}
            className="w-full p-2 bg-indigo-600 rounded-lg text-lg"
            placeholder={`Enter ${variable}`}
            required={true}
          />
        </div>
      );
    }
    return null; // Return null if variable is neither object nor string
  });
  
  const userPrompt = rapp?.userVariables?.map((variable, i) => {
    if (typeof variable === "object" && variable !== null) {
      return (
        <div key={i} className="mb-4">
          <Label className="block text-sm sm:text-lg font-medium ml-1 mb-1">
            {variable.displayName}:
          </Label>
          <textarea
            name={variable.name}
            className="w-full p-2 bg-indigo-600 border border-white rounded-lg text-lg overflow-hidden"
            placeholder={variable.placeholder || ""}
            required={true}
            rows={1}
            style={{ minHeight: "40px" }}
            onInput={handleTextareaChange}
          />
          <p className="text-sm">{variable.description || ""}</p>
        </div>
      );
    } else if (typeof variable === "string") {
      return (
        <div key={i} className="mb-4">
          <Label className="block text-sm sm:text-lg font-medium ml-1 mb-1">{variable}:</Label>
          <textarea
            name={variable}
            className="w-full p-2 bg-indigo-600 border border-white rounded-lg text-lg overflow-hidden"
            placeholder={`Enter ${variable}`}
            required={true}
            rows={1}
            style={{ minHeight: "40px" }}
            onInput={handleTextareaChange}
          />
        </div>
      );
    }
    return null;
  });
  
  const negativePrompt = rapp?.negativeVariables?.map((variable, i) => {
    if (typeof variable === "object" && variable !== null) {
      return (
        <div key={i} className="mb-4">
          <Label className="block text-lg font-medium ml-1 mb-1">{variable.displayName}:</Label>
          <Input
            type="text"
            name={variable.name}
            className="w-full p-2 bg-indigo-600 rounded-lg text-lg"
            placeholder={variable.placeholder || ""}
            required={true}
          />
          <p className="text-sm">{variable.description || ""}</p>
        </div>
      );
    } else if (typeof variable === "string") {
      return (
        <div key={i} className="mb-4">
          <Label className="block text-lg font-medium ml-1 mb-1">{variable}:</Label>
          <Input
            type="text"
            name={variable}
            className="w-full p-2 bg-indigo-600 rounded-lg text-lg"
            placeholder={`Enter ${variable}`}
            required={true}
          />
        </div>
      );
    }
    return null;
  });
  

  function closeModal(): void {
    setIsModalOpen(false);
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-2 px-4">
        <h2 className="text-xl font-bold">Try this Rapp </h2>
        {user && rapp.creatorId === user?.id && (
          <a
            href={`${process.env.PAYLOAD_PUBLIC_SERVER_URL}/sell/collections/rapps/${rapp.id}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Pencil size={23} />
          </a>
        )}
      </div>
      <form className="flex flex-col" onSubmit={handleOnSubmit}>
        <div className="bg-indigo-600 px-4">{systemPrompt}</div>
        <div className="bg-indigo-600 px-4">{userPrompt}</div>
        <div className="bg-indigo-600 px-4">{negativePrompt}</div>

        {rapp.imageinput ? (
          <div className="mb-4 px-4">
            <Label className="block text-lg font-medium ml-1 mb-1">
              {"Image"}:
            </Label>

            <Input
              type="file"
              required={true}
              name={"image"}
              accept="image/*"
              onChange={handleImageFileChange}
              className="w-full p-2 bg-indigo-600 rounded-lg text-lg"
              placeholder="Add image"
            />
          </div>
        ) : null}
        <div className="w-full text-center px-4">
          <button
            type="submit"
            className=" bg-gradient-to-br from-indigo-700 to-indigo-800 text-white px-10 py-4 mb-2 rounded  w-[300px] mt-4 focus:ring-offset-2 text-center transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-blue-gray-500/20"
          >
            {spinLoading ? <div>Generating...</div> : <div>Generate</div>}
          </button>
        </div>

        <div className="bg-indigo-800 px-4 py-4 min-h-80 h-fit rounded">
  <div>
    {output ? (
      <div>
        {rapp.modelType === "text" ? (
          <div className="text-sm rounded-lg h-fit relative">
            <div className="bg-indigo-600 z-10 w-full absolute">
              <h2 className="text-lg mt-1 absolute">Output Section:</h2>

              <div className="flex items-center justify-end space-x-2 bg-indigo-800">
                <div
                  className="flex items-center mx-2 p-1 right-0 shadow-lg bg-indigo-600 rounded cursor-pointer"
                  onClick={handleCopy}
                >
                  <Copy className="" />
                </div>

                <div
                  className="flex items-center p-1 bp-1 shadow-lg rounded cursor-pointer bg-indigo-600"
                  onClick={() => setShowOptions(!showOptions)}
                >
                  <Download className="text-white" />
                </div>
              </div>

              {showOptions && (
                <div
                  ref={optionsRef}
                  className="absolute right-0 bg-indigo-700 shadow-lg rounded border p-3"
                >
                  <div
                    className="flex items-center space-x-3 cursor-pointer p-2 hover:bg-indigo-600 rounded"
                    onClick={handleDownloadPdf}
                  >
                    <GrDocumentPdf className="text-white" />
                    <span>Download as PDF</span>
                  </div>
                  <div
                    className="flex items-center space-x-3 cursor-pointer p-2 hover:bg-indigo-600 rounded"
                    onClick={handleDownloadWord}
                  >
                    <FaRegFileWord className="text-white" />
                    <span>Download as Word</span>
                  </div>
                </div>
              )}
            </div>
            <div className="pt-12">
              <div className="overflow-x-auto thin-scrollbar">
                <ReactMarkdown
                  rehypePlugins={[rehypeSanitize]}
                  remarkPlugins={[remarkGfm]}
                  className="prose lg:prose-xl text-lg font-medium leading-relaxed break-words"
                >
                  {output}
                </ReactMarkdown>
              </div>
            </div>
          </div>
        ) : null}

        {rapp.modelType === "image" ? (
          <>
            <h1 className="text-xl font-bold mb-4">Output:</h1>
            <div className="relative flex-1">
              <div
                className="absolute top-0 right-0 m-2 cursor-pointer p-2 bg-indigo-600 hover:bg-yellow-400 rounded-full"
                onClick={handleDownload}
              >
                {spinLoading ? <div className="loader"></div> : <Download />}
              </div>

              {/* Image Component */}
              <ImageWithAspectRatio imageSrc={output} />
            </div>
          </>
        ) : null}

          {rapp.modelType === "video" ? (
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
                    <video
                      className="rounded-lg shadow-lg"
                      controls
                      width="640"
                      height="360"
                    >
                      <source
                        src={output}
                        type="video/mp4"
                      />
                      Your browser does not support the video tag.
                    </video>
                  </div>
                ) : null
                }

        {audioFile ? (
          <div className="relative flex flex-col justify-between h-full">
            <div className="relative flex-1">
              <h2 className="text-lg font-semibold text-yellow-400 mb-4">
                Audio Output:
              </h2>
              <audio key={audioKey} controls className="w-full">
                <source src={audioFile} type="audio/mpeg" />
                Your browser does not support the audio tag.
              </audio>
            </div>
          </div>
        ) : null}
      </div>
    ) : (
      <p className="text-2xl font-bold text-center mt-28 animate-pulse">
        Running this rapp will deduct {"  "}
        {rapp?.totalCost}
        <img
          src={coinImage.src}
          alt="Coin"
          style={{
            width: "25px",
            height: "27px",
            display: "inline",
            margin: "0px 4px 4px 2px",
          }}
          loading="lazy"
        />
        from your account.
      </p>
    )}
  </div>
</div>

      </form>

      <RentModal isOpen={isModalOpen} onClose={closeModal}>
        <img
          src={output}
          alt="Output in modal"
          className="w-full h-auto object-contain"
          loading="lazy"
        />
      </RentModal>

    </div>
  );
};

export default RentForm;
