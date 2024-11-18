"use client";

import React, { useState } from "react";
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

interface RentFormProps {
  rapp: any;
  user: User;
}

const RentForm = ({ rapp, user }: RentFormProps) => {
  const [output, setOutput] = useState<string | undefined>();
  const [spinLoading, setSpinLoading] = useState<boolean>(false);
  // const [imageFile, setImageFile] = useState<String | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  const rappsPurchasesCount = rapp?.purchases?.length;
  // const rappsPurchasesCount = (rapp?.purchases as string[])?.length ?? 0;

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

        // if (!imageFile) {
        //   toast.error("Unable to upload image. Please retry.");
        //   return;
        // }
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

      setOutput(runResponse.output);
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

  const handleDownload = async () => {
    setSpinLoading(true);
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
        setSpinLoading(false);
      } catch (error) {
        console.error("Download failed: ", error);
        setSpinLoading(false);
      }
    }
  };

  const handleImageClick = () => {
    setIsModalOpen(true);
  };
  // const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  //   e.preventDefault();
  //   const file = e.target.files?.[0] || null;
  //   if (file) {
  //     const reader = new FileReader();
  //     reader.onloadend = () => {
  //       const base64String = reader.result as string;
  //       setImageFile(base64String);
  //     };
  //     reader.readAsDataURL(file);
  //   } else {
  //     setImageFile(null);
  //   }
  // };
  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImageFile(e.target.files?.[0] || null);
  };

  const systemPrompt = rapp.systemVariables.map((variable, i) => (
    <div key={i} className="mb-4">
      <Label className="block text-lg font-medium ml-1 mb-1">{variable}:</Label>
      <Input
        type="text"
        name={variable}
        className="w-full p-2 bg-indigo-600 rounded-lg text-lg"
        placeholder="Enter keyword"
        required={true}
      />
    </div>
  ));

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    e.target.style.height = "auto"; // Reset height to auto to calculate new height
    e.target.style.height = `${e.target.scrollHeight}px`; // Set the height to the scroll height
  };
  const userPrompt = rapp.userVariables.map((variable, i) => (
    <div key={i} className="mb-4">
      <Label className="block text-sm sm:text-lg font-medium ml-1 mb-1">
        {variable}:
      </Label>
      <textarea
        // type="text"
        name={variable}
        className="w-full p-2 bg-indigo-600  border border-white rounded-lg text-lg overflow-hidden"
        placeholder="Enter keyword"
        required={true}
        rows={1}
        style={{ minHeight: "40px" }}
        onInput={handleTextareaChange}
      />
    </div>
  ));
  const negativePrompt = rapp.negativeVariables.map((variable, i) => (
    <div key={i} className="mb-4">
      <Label className="block text-lg font-medium ml-1 mb-1">{variable}:</Label>
      <Input
        type="text"
        name={variable}
        className="w-full p-2 bg-indigo-600 rounded-lg text-lg"
        placeholder="Enter keyword"
        required={true}
      />
    </div>
  ));

  function closeModal(): void {
    setIsModalOpen(false);
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-2 px-4">
        <h2 className="text-xl font-bold">Try this Rapp</h2>
        {rapp.creatorId === user?.id && (
          <Link
            href={`${process.env.PAYLOAD_PUBLIC_SERVER_URL}/sell/collections/rapps/${rapp.id}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Pencil size={23} />
          </Link>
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

        <div className="bg-indigo-800 px-4 py-4 min-h-80 h-fit rounded">
          <div className="">
            {output ? (
              <div>
                {rapp.modelType === "text" ? (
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
                      <div className="overflow-y-scroll max-h-80 custom-scrollbar p-2 rounded-lg shadow-md">
                        <ReactMarkdown
                          rehypePlugins={[rehypeSanitize]}
                          remarkPlugins={[remarkGfm]}
                          className="prose lg:prose-xl text-lg font-medium leading-relaxed"
                        >
                          {output}
                        </ReactMarkdown>
                      </div>
                    </div>
                  </div>
                ) : null}
                {rapp.modelType === "image" ? (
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
                    <img
                      src={output}
                      alt=""
                      className="rounded-lg cursor-pointer"
                      onClick={handleImageClick}
                       loading="lazy"
                    />
                  </div>
                ) : null}
              </div>
            ) : (
              <p className="text-2xl font-bold text-center mt-28 animate-pulse">
                Running this rapp will deduct {"  "}
                {rapp.totalCost}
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
        <div className="w-full text-center">
          <button
            type="submit"
            className="bg-gradient-to-br from-indigo-700 to-indigo-800 text-white py-4 px-8 rounded w-fit mt-4 focus:ring-offset-2 text-center transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-blue-gray-500/20 focus:scale-[1.02] focus:opacity-[0.85] focus:shadow-none active:scale-100 active:opacity-[0.85] active:shadow-none"
          >
            {spinLoading ? <div>Running...</div> : <div>Run</div>}
          </button>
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
