

"use client";

import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import { Copy, Download, Pencil, Zap, Save, Share2, Sparkles } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { User } from "@/server/payload-types";
import RentModal from "./RentModal";
import Link from "next/link";
import { jsPDF } from "jspdf";
import html2pdf from "html2pdf.js";
import showdown from "showdown";
import { saveAs } from "file-saver";
// import { Document, Packer, Paragraph, TextRun } from "docx";
import { GrDocumentPdf } from "react-icons/gr";
import { SpaceModal } from "@/components/SpaceModal";
import { FaRegFileWord } from "react-icons/fa";
import ImageWithAspectRatio from "@/components/ImageWithAspectRatio";
// import { Textarea } from "../ui/textarea";
import { UpdatedTextArea } from "../ui/updatedTextArea";
import { useSetCoinBalance } from "@/lib/userStore";
import { SaveMediaButton } from "@/components/SaveMediaButton";
import { MediaActionsDropdown } from "@/components/ui/MediaActionsDropdown";
import { cn } from "@/lib/utils";
import Image from "next/image";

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
  const [base64Image, setBase64Image] = useState<string | null>(null);
  const [selectedOptions, setSelectedOptions] = useState<
    Record<string, string | string[]>
  >({});
  const [modelSettings, setModelSettings] = useState<
    Record<string, number | string>
  >({});

  const setCoinBalance = useSetCoinBalance();

  const rappsPurchasesCount = rapp?.purchases?.length;

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImageFile(e.target.files?.[0] || null);
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const ImageUrl = reader.result as string;
        setBase64Image(ImageUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleOnSubmit = async (e: any) => {
  e.preventDefault();
  setOutput('')
  if (!user) {
    toast.error("Please login to use this app");
    return;
  }
  if (user?.coinBalance <= rapp?.totalCost) {
    toast.error("Insufficient Credits to Run this app");
    return;
  }
  try {
    setSpinLoading(true);

    const formData = new FormData(e.target);
    // Add selected options to FormData
    // Convert selected options to a comma-separated string
    Object.entries(selectedOptions).forEach(([name, option]) => {
      if (Array.isArray(option)) {
        formData.append(name, option.join(", ")); // Convert array to comma-separated string
      } else {
        formData.append(name, option); // Single value remains the same
      }
    });

    const formObject: Record<string, any> = Object.fromEntries(
      formData.entries()
    );

    let runResponse;
try {
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/run/${rapp.id}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include', // Include credentials (e.g., cookies) with the request
      body: JSON.stringify({
        obj: formObject,
        url: base64Image || undefined,
      }),
    }
  );
  runResponse = await response.json();
  

  if (!response.ok) {
    if (response.status === 400) {
      throw new Error("Invalid input data. Please check your inputs and try again.");
    }
    if (response.status === 401) {
      throw new Error("Session expired. Please login again.");
    }
    if (response.status === 403) {
      throw new Error("You don't have permission to run this app.");
    }
    if (response.status === 404) {
      throw new Error("The requested app was not found.");
    }
    if (runResponse?.message) {
      throw new Error(runResponse.message);
    }
    throw new Error("Failed to run the app. Please try again later.");
  }
} catch (error) {
  throw error; // Re-throw the error to be handled by the outer try-catch block
}
    if (runResponse.success === false) {
      toast.error(
        runResponse?.message || "App run failed. Please try again."
      );
      return;
    }

    //audio generation model
    const output = runResponse?.data;
    if (output?.error) {
      await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/model-error-email-sent`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ errorMessage: output.error }),
      });
      throw new Error(
        "Currently Model are not available, Please try after some time."
      );
    }

    setSpinLoading(false);
    toast.dismiss();

    if (runResponse.success) {
      toast.success("App Run Successful and Credits have been deducted.");
    } else {
      toast.error(runResponse?.message || "App run failed. Please try again.");
    }

     if (rapp.modelType === "text" || rapp.modelType === "vision") {
      if (['deepseek-r1', 'qwen-2.5-32b'].includes(rapp?.modelName?.toLowerCase())) {
        let output = runResponse.data?.result || runResponse.data;

        output = output.replace(/<\/?think>/g, '');
        output = output.trim();
        setOutput(output);
      } else if (rapp?.modelName.toLowerCase() === "meta/llama-4-maverick-instruct") {
        const textOutput = runResponse.data
          ? runResponse.data.filter(Boolean).join(' ')
          : 'No response from model';
        setOutput(textOutput);
      } else {
        // For other text/vision models, try to get the result from the response
        // The API response structure is: { success: true, output: { result: "..." }, message: "..." }
        let output = runResponse.output?.result || runResponse.data?.result || runResponse.data?.output || runResponse.data;
        
        // If it's an object with a result property, use that
        if (typeof output === 'object' && output !== null) {
          output = output.result || output.output || JSON.stringify(output);
        }
        
        // Clean up the output if it's a string
        if (typeof output === 'string') {
          output = output.replace(/<\/?think>/g, '').trim();
        }
        
        setOutput(output);
      }
    } 
    else if (rapp.modelType === "audio") {
      const newAudioFile = runResponse.data?.audioUrl || runResponse.data?.rawResponse?.data?.audio?.url;
      setAudioFile(newAudioFile);
      setAudioKey((prevKey) => prevKey + 1);
    } else if (rapp.modelType === "video") {
      setVideoOutput(runResponse.data?.imageUrl || runResponse.data?.videoUrl || runResponse.data);
    } else {
      const imageUrl = runResponse.output?.imageUrl || runResponse.data?.imageUrl || runResponse.data;

      const responseimage = await fetch(imageUrl);
      const blob = await responseimage.blob();
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64Image = reader.result as string;
        setOutput(base64Image);
      };
      reader.readAsDataURL(blob);
      setOutput(imageUrl);

    console.log("image url set to:203 ", imageUrl);
    }

    const response = await fetch(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/rappsPurchases/deduct-joules`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: 'include',
        body: JSON.stringify({
          RappsId: rapp.id,
        }),
      }
    );

    const result = await response.json();
    

    try {
      const userRes = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`,
        {
          credentials: "include",
        }
      );

        if (!userRes.ok) {
          throw new Error("Failed to fetch updated user data");
        }

        const data = await userRes.json();
        setCoinBalance(data.data.coinBalance);
      } catch (fetchError) {
        console.error("❌ Error fetching coin balance:", fetchError);
        toast.error("Failed to update balance. Please try again.");
      }


      if (rapp.modelType === "text" || rapp.modelType === "vision") {
        if (rapp?.modelName.toLowerCase() === 'deepseek-r1') {
          let output = runResponse.output?.result || runResponse.output[0];

          output = output.replace(/<\/?think>/g, '');
          output = output.trim();
          setOutput(output);
        }
        else if (rapp?.modelName.toLowerCase() === 'meta/llama-4-maverick-instruct') {
          const textOutput = runResponse.output
            ? runResponse.output.filter(Boolean).join(' ')
            : 'No response from model';
          setOutput(textOutput);
        }
        else {
          setOutput(runResponse.output?.result || runResponse.output[0])
        }
        // setOutput(runResponse.output.result || runResponse.output[0]);
        setData(runResponse.output);
      } else if (rapp.modelType === "audio") {
        const newAudioFile = output.audioUrl || output?.runResponse?.data?.audio?.url;
        console.log("Audio URL from model:", newAudioFile); // Log the URL
        console.log("Model details:", rapp.name);
        setAudioFile(null);
        setAudioFile(newAudioFile);
        setAudioKey((prevKey) => prevKey + 1);
        setOutput(runResponse.output)
      } else if (rapp.modelType === "video") {
        // setVideoOutput(runResponse?.output?.video?.url);
        setVideoOutput(runResponse?.output?.videoUrl);
        setOutput(runResponse.output)

      }

      else {
        // const imageUrl = runResponse.output?.imageUrl || runResponse.output.result || runResponse.output[0] || runResponse.output;
        const imageUrl = runResponse.output?.imageUrl || runResponse.output.result || runResponse.output;
        const responseimage = await fetch(imageUrl);
        const contentType = responseimage.headers.get("content-type");

        const blob = await responseimage.blob();
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64Image = reader.result as string;
          setOutput(base64Image);
        };
        reader.readAsDataURL(blob);
        setOutput(runResponse.output || runResponse.output.result || runResponse.output[0]);
        setData(runResponse.output);
      }


    } catch (error) {
      toast.dismiss();
      console.log("Error caught in catch block:", error); // Check if it enters here

      if (error.response) {
        toast.error(error.response.data.message);
      } else {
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
      // Strip basic markdown symbols like ##, **, *, etc.
      const plainText = output
        .replace(/[#*_`>-]/g, "") // remove markdown symbols
        .replace(/\n{2,}/g, "\n"); // collapse extra line breaks

      navigator.clipboard.writeText(plainText).then(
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
    if (!output) return;

    const converter = new showdown.Converter();
    const html = converter.makeHtml(output);

    const container = document.createElement("div");

    // Create <style> tag for list numbering and append to HEAD of the temporary HTML
    const style = document.createElement("style");
    style.textContent = `
      ol {
        list-style-type: decimal;
        margin-left: 20px;
      }
      ul {
        list-style-type: disc;
        margin-left: 20px;
      }
      li {
        margin-bottom: 5px;
      }
    `;

    const styledHtml = `
      <div style="
        color: black;
        background-color: white;
         padding: 10px 20px;
        max-width: 800px;
        font-family: Arial, sans-serif;
        line-height: 1.6;
      ">
        ${html}
      </div>
    `;

    container.innerHTML = styledHtml;
    container.style.position = "absolute";
    container.style.top = "-9999px";
    document.body.appendChild(container);
    container.appendChild(style); // append style after content is there

    setTimeout(() => {
      const contentToPrint = container.firstElementChild;

      if (!contentToPrint) {
        toast.error("Failed to render content for PDF");
        document.body.removeChild(container);
        return;
      }

      html2pdf()
        .set({
          margin: [15, 10, 15, 10],
          filename: 'output.pdf',
          image: { type: 'jpeg', quality: 1 },
          html2canvas: {
            scale: 2,
            useCORS: true,
            backgroundColor: "#ffffff"
          },
          jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        })
        .from(contentToPrint)
        .save()
        .then(() => {
          document.body.removeChild(container);
          setShowOptions(false);
        });
    }, 300);
  };



  const handleDownloadWord = () => {

    const converter = new showdown.Converter();
    const html = converter.makeHtml(output); // output is your Markdown string

    const header = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' 
            xmlns:w='urn:schemas-microsoft-com:office:word' 
            xmlns='http://www.w3.org/TR/REC-html40'>
      <head><meta charset='utf-8'></head><body>`;
    const footer = `</body></html>`;

    const sourceHTML = header + html + footer;

    const blob = new Blob([sourceHTML], {
      type: "application/msword;charset=utf-8",
    });
    saveAs(blob, "output.doc");
    setShowOptions(false);
  };

  const handleSelectOption = (
    allowMultiple: boolean,
    variableName: string,
    option: string
  ) => {
    setSelectedOptions((prev) => {
      const currentSelection = prev[variableName] || [];

      if (allowMultiple === true) {
        // Toggle the option in the array
        const selectionArray = Array.isArray(currentSelection)
          ? currentSelection
          : [];

        const newSelection = selectionArray.includes(option)
          ? selectionArray.filter((item) => item !== option) // Remove if already selected
          : [...selectionArray, option]; // Add if not selected

        return { ...prev, [variableName]: newSelection };
      } else {
        return { ...prev, [variableName]: option }; // Single select case
      }
    });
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

  const handleDownloadImage = async () => {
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

  const handleShareImage = async () => {
    try {
      const response = await fetch(output); // output is the image src
      const blob = await response.blob();
      const file = new File([blob], "shared-image.jpg", { type: blob.type });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: "Check this out!",
          text: "Here's the image I generated.",
        });
      } else {
        alert("Sharing not supported on this browser.");
      }
    } catch (error) {
      console.error("Error sharing image:", error);
    }
  };


  const handleShareVideo = async () => {
    try {
      const response = await fetch(videoOutput); // videoOutput = base64 or blob URL
      const blob = await response.blob();
      const file = new File([blob], "shared-video.mp4", { type: "video/mp4" });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: "Check out this video!",
          text: "Here's a video I generated.",
        });
      } else {
        alert("Video sharing is not supported on this browser.");
      }
    } catch (error) {
      console.error("Error sharing video:", error);
    }
  };
  const handleDownloadVideo = async () => {
    try {
      // Fetch the video file
      const response = await fetch(videoOutput);
      const blob = await response.blob();

      // Create a download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'downloaded-video.mp4'; // You can customize the filename here

      // Append to the body, click and then remove
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      // Revoke the object URL to free up memory
      window.URL.revokeObjectURL(url);

    } catch (error) {
      console.error("Error downloading video:", error);
      toast.error("Failed to download video");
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
            text: `Check out this audio generated by ${rapp?.name}`,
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


  const handleImageClick = () => {
    setIsModalOpen(true);
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    e.target.style.height = "auto"; // Reset height to auto to calculate new height
    e.target.style.height = `${e.target.scrollHeight}px`; // Set the height to the scroll height
  };

  function closeModal(): void {
    setIsModalOpen(false);
  }

  return (
    <div className="space-y-6 p-4 sm:p-6 min-h-[530px]">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,0.42fr)_minmax(0,0.58fr)] min-h-[510px] items-stretch">
        <form
          className="flex h-full flex-col gap-6 rounded-2xl border-2 border-border bg-card/50 p-4 sm:p-6 shadow-sm backdrop-blur md:border md:border-border/60"
          onSubmit={handleOnSubmit}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-foreground">Input Variables</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Configure the fields below and run the app to generate results.
              </p>
            </div>
            {user && rapp.creatorId === user?.id && (
              <a
                href={`https://rentprompts.ai/dashboard/projects`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border/60 text-muted-foreground transition hover:text-foreground"
              >
                <Pencil size={18} />
              </a>
            )}
          </div>

          <div className="space-y-6">
            {rapp ? (
              <>
                {rapp.systemVariables?.length > 0 && (
                  <div className="space-y-4">
                    {rapp.systemVariables.map((variable, index) => (
                      <div key={index} className="space-y-2">
                        <Label className="block text-sm font-semibold text-foreground">
                          {variable.displayName}
                        </Label>
                        {variable.type === "string" && (
                          <>
                            <UpdatedTextArea
                              name={variable.name}
                              className="w-full rounded-lg border border-border/60 bg-background/40 p-3 text-sm text-foreground placeholder:text-muted-foreground"
                              placeholder={
                                variable.placeholder ||
                                `Enter ${variable.displayName}`
                              }
                              required={true}
                              rows={1}
                            />
                            {variable.description && (
                              <p className="text-xs text-muted-foreground">{variable.description}</p>
                            )}
                          </>
                        )}
                        {variable.type === "number" && (
                          <>
                            <Input
                              type="number"
                              name={variable.name}
                              className="w-full rounded-lg border border-border/60 bg-background/40 p-3 text-sm text-foreground placeholder:text-muted-foreground"
                              placeholder={
                                variable.placeholder ||
                                `Enter ${variable.displayName}`
                              }
                              required={true}
                            />
                            {variable.description && (
                              <p className="text-xs text-muted-foreground">{variable.description}</p>
                            )}
                          </>
                        )}
                        {variable.type === "select" && (
                          <div className="space-y-2">
                            <div className="flex flex-wrap gap-2">
                              {variable.options?.map((option, optionIndex) => {
                                const isSelected = Array.isArray(selectedOptions[variable.name])
                                  ? selectedOptions[variable.name].includes(option)
                                  : selectedOptions[variable.name] === option;
                                return (
                                  <button
                                    key={optionIndex}
                                    type="button"
                                    onClick={() =>
                                      handleSelectOption(
                                        variable.allowMultiple,
                                        variable.name,
                                        option
                                      )
                                    }
                                    className={cn(
                                      "rounded-lg border px-3 py-2 text-sm transition",
                                      isSelected
                                        ? "border-primary bg-primary/20 text-primary"
                                        : "border-border/60 bg-background/40 text-muted-foreground hover:border-primary/60"
                                    )}
                                  >
                                    {option}
                                  </button>
                                );
                              })}
                            </div>
                            {variable.description && (
                              <p className="text-xs text-muted-foreground">{variable.description}</p>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {rapp.userVariables?.length > 0 && (
                  <div className="space-y-4">
                    {rapp.userVariables.map((variable, index) => (
                      <div key={index} className="space-y-2">
                        <Label className="block text-sm font-semibold text-foreground">
                          {variable.displayName}
                        </Label>
                        {variable.type === "string" && (
                          <>
                            <UpdatedTextArea
                              name={variable.name}
                              className="w-full rounded-lg border border-border/60 bg-background/40 p-3 text-sm text-foreground placeholder:text-muted-foreground"
                              placeholder={
                                variable.placeholder ||
                                `Enter ${variable.displayName}`
                              }
                              required={true}
                              rows={1}
                            />
                            {variable.description && (
                              <p className="text-xs text-muted-foreground">{variable.description}</p>
                            )}
                          </>
                        )}
                        {variable.type === "number" && (
                          <>
                            <Input
                              type="number"
                              name={variable.name}
                              className="w-full rounded-lg border border-border/60 bg-background/40 p-3 text-sm text-foreground placeholder:text-muted-foreground"
                              placeholder={
                                variable.placeholder ||
                                `Enter ${variable.displayName}`
                              }
                              required={true}
                            />
                            {variable.description && (
                              <p className="text-xs text-muted-foreground">{variable.description}</p>
                            )}
                          </>
                        )}
                        {variable.type === "select" && (
                          <div className="space-y-2">
                            <div className="flex flex-wrap gap-2">
                              {variable.options?.map((option, optionIndex) => {
                                const isSelected = Array.isArray(selectedOptions[variable.name])
                                  ? selectedOptions[variable.name].includes(option)
                                  : selectedOptions[variable.name] === option;
                                return (
                                  <button
                                    key={optionIndex}
                                    type="button"
                                    onClick={() =>
                                      handleSelectOption(
                                        variable.allowMultiple,
                                        variable.name,
                                        option
                                      )
                                    }
                                    className={cn(
                                      "rounded-lg border px-3 py-2 text-sm transition",
                                      isSelected
                                        ? "border-primary bg-primary/20 text-primary"
                                        : "border-border/60 bg-background/40 text-muted-foreground hover:border-primary/60"
                                    )}
                                  >
                                    {option}
                                  </button>
                                );
                              })}
                            </div>
                            {variable.description && (
                              <p className="text-xs text-muted-foreground">{variable.description}</p>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {rapp.negativeVariables?.length > 0 && (
                  <div className="space-y-4">
                    {rapp.negativeVariables.map((variable, index) => (
                      <div key={index} className="space-y-2">
                        <Label className="block text-sm font-semibold text-foreground">
                          {variable.displayName}
                        </Label>
                        {variable.type === "string" && (
                          <>
                            <UpdatedTextArea
                              name={variable.name}
                              className="w-full rounded-lg border border-border/60 bg-background/40 p-3 text-sm text-foreground placeholder:text-muted-foreground"
                              placeholder={
                                variable.placeholder ||
                                `Enter ${variable.displayName}`
                              }
                              required={true}
                              rows={1}
                            />
                            {variable.description && (
                              <p className="text-xs text-muted-foreground">{variable.description}</p>
                            )}
                          </>
                        )}
                        {variable.type === "number" && (
                          <>
                            <Input
                              type="number"
                              name={variable.name}
                              className="w-full rounded-lg border border-border/60 bg-background/40 p-3 text-sm text-foreground placeholder:text-muted-foreground"
                              placeholder={
                                variable.placeholder ||
                                `Enter ${variable.displayName}`
                              }
                              required={true}
                            />
                            {variable.description && (
                              <p className="text-xs text-muted-foreground">{variable.description}</p>
                            )}
                          </>
                        )}
                        {variable.type === "select" && (
                          <div className="space-y-2">
                            <div className="flex flex-wrap gap-2">
                              {variable.options?.map((option, optionIndex) => {
                                const isSelected = Array.isArray(selectedOptions[variable.name])
                                  ? selectedOptions[variable.name].includes(option)
                                  : selectedOptions[variable.name] === option;
                                return (
                                  <button
                                    key={optionIndex}
                                    type="button"
                                    onClick={() =>
                                      handleSelectOption(
                                        variable.allowMultiple,
                                        variable.name,
                                        option
                                      )
                                    }
                                    className={cn(
                                      "rounded-lg border px-3 py-2 text-sm transition",
                                      isSelected
                                        ? "border-primary bg-primary/20 text-primary"
                                        : "border-border/60 bg-background/40 text-muted-foreground hover:border-primary/60"
                                    )}
                                  >
                                    {option}
                                  </button>
                                );
                              })}
                            </div>
                            {variable.description && (
                              <p className="text-xs text-muted-foreground">{variable.description}</p>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <p className="text-sm text-muted-foreground">Loading input fields…</p>
            )}
          </div>

          {rapp.imageinput ? (
            <div className="space-y-2">
              <Label className="block text-sm font-semibold text-foreground">Image</Label>
              <Input
                type="file"
                required={true}
                name={"image"}
                accept="image/*"
                onChange={handleImageFileChange}
                className="w-full rounded-lg border border-border/60 bg-background/40 p-3 text-sm text-foreground"
                placeholder="Add image"
              />
            </div>
          ) : null}

          <div className="pt-2">
            <button
              type="submit"
              className="group inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-gradient-to-r from-primary to-secondary px-6 py-3 text-base font-semibold text-primary-foreground shadow-lg transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:pointer-events-none disabled:opacity-60"
            >
              {spinLoading ? (
                <span>Generating…</span>
              ) : (
                <>
                  <span className="relative z-10 flex items-center gap-2">
                    <span>Generate</span>
                    <Zap className="h-5 w-5" />
                  </span>
                  <span className="absolute inset-0 rounded-xl bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                </>
              )}
            </button>
          </div>
        </form>

        <div className="flex h-full flex-col rounded-2xl border-2 border-border bg-card/40 p-4 sm:p-6 shadow-sm md:border md:border-border/60">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-xl font-semibold text-foreground">Output Preview</h3>
              <p className="mt-1 text-sm text-muted-foreground">Generated results will appear here after you run the app.</p>
            </div>
          </div>

          <div className="mt-6 flex-1">
            {output ? (
              <div className="flex h-full flex-col space-y-6">
                {rapp.modelType === "text" || rapp.modelType === "vision" ? (
                  <div className="relative rounded-xl border-2 border-border bg-background/50 p-5 md:border md:border-border/60">
                    <div className="mb-4 flex items-center justify-between">
                      <h4 className="text-base font-semibold text-foreground">Output</h4>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border/60 text-muted-foreground transition hover:text-foreground"
                          onClick={handleCopy}
                        >
                          <Copy className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border/60 text-muted-foreground transition hover:text-foreground"
                          onClick={() => setShowOptions(!showOptions)}
                        >
                          <Download className="h-4 w-4" />
                        </button>
                        {showOptions && (
                          <div
                            ref={optionsRef}
                            className="absolute right-5 top-14 w-48 rounded-lg border border-border/60 bg-background/95 p-3 shadow-xl"
                          >
                            <button
                              type="button"
                              className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-sm text-foreground transition hover:bg-background/70"
                              onClick={handleDownloadPdf}
                            >
                              <GrDocumentPdf className="h-4 w-4" />
                              Download PDF
                            </button>
                            <button
                              type="button"
                              className="mt-1 flex w-full items-center gap-2 rounded-md px-2 py-2 text-sm text-foreground transition hover:bg-background/70"
                              onClick={handleDownloadWord}
                            >
                              <FaRegFileWord className="h-4 w-4" />
                              Download Word
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                    <div id="content-to-print" className="max-h-[420px] overflow-auto pr-2 text-sm leading-relaxed">
                      <ReactMarkdown
                        className="prose prose-invert max-w-none"
                        remarkPlugins={[remarkGfm]}
                        components={{
                          a: ({ node, ...props }) => (
                            <a className="text-primary underline" {...props} />
                          ),
                          ul: ({ node, ...props }) => <ul className="list-disc pl-5" {...props} />, 
                          ol: ({ node, ...props }) => <ol className="list-decimal pl-5" {...props} />, 
                          li: ({ node, children, ...props }) => {
                            if (typeof children === "string" && children.startsWith("•")) {
                              return (
                                <li className="flex items-start">
                                  <span className="mr-2">•</span>
                                  <span>{children.replace("•", "").trim()}</span>
                                </li>
                              );
                            }
                            return <li {...props}>{children}</li>;
                          }
                        }}
                      >
                        {output || ""}
                      </ReactMarkdown>
                    </div>
                  </div>
                ) : null}

                {rapp.modelType === "image" ? (
                  <div className="rounded-xl border-2 border-border bg-background/50 p-5 md:border md:border-border/60">
                    <div className="mb-4 flex items-center justify-between">
                      <h4 className="text-base font-semibold text-foreground">Image Output</h4>
                      <MediaActionsDropdown
                        output={output}
                        mediaType="image"
                        sourceType="ai-apps"
                        modelName={rapp?.name}
                        onDownload={handleDownloadImage}
                        onShare={handleShareImage}
                      />
                    </div>
                    <ImageWithAspectRatio imageSrc={output} />
                  </div>
                ) : null}

                {rapp.modelType === "video" ? (
                  <div className="rounded-xl border-2 border-border bg-background/50 p-5 md:border md:border-border/60">
                    <div className="mb-4 flex items-center justify-between">
                      <h4 className="text-base font-semibold text-foreground">Video Output</h4>
                      <MediaActionsDropdown
                        output={videoOutput}
                        mediaType="video"
                        sourceType="ai-apps"
                        modelName={rapp?.name}
                        onDownload={handleDownloadVideo}
                        onShare={handleShareVideo}
                      />
                    </div>
                    <video className="w-full rounded-lg" controls>
                      <source src={videoOutput || output} type="video/mp4" />
                      Your browser does not support the video tag.
                    </video>
                  </div>
                ) : null}

                {rapp.modelType === "audio" ? (
                  <div className="rounded-xl border-2 border-border bg-background/50 p-5 md:border md:border-border/60">
                    <div className="mb-4 flex items-center justify-between">
                      <h4 className="text-base font-semibold text-foreground">Audio Output</h4>
                      <MediaActionsDropdown
                        output={audioFile}
                        mediaType="audio"
                        sourceType="ai-apps"
                        modelName={rapp?.name}
                        onDownload={handleDownloadAudio}
                        onShare={handleShareAudio}
                      />
                    </div>
                    <audio key={audioKey} controls className="w-full" onPlay={(e) => e.stopPropagation()}>
                      <source src={audioFile ?? undefined} type="audio/mpeg" />
                      Your browser does not support the audio tag.
                    </audio>
                  </div>
                ) : null}
              </div>
            ) : (
              <div className="flex h-full min-h-[320px] flex-col items-center justify-center rounded-xl border border-dashed border-border/60 bg-background/40 px-6 py-12 text-center">
                <Sparkles className="h-10 w-10 text-primary" />
                <p className="mt-3 text-base font-semibold text-foreground">Output will be displayed here</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Fill in the inputs on the left and hit Generate to preview the results.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <RentModal isOpen={isModalOpen} onClose={closeModal}>
        <img
          src={output}
          alt="Output in modal"
          className="h-auto w-full object-contain"
          loading="lazy"
        />
      </RentModal>
    </div>
  );
};

export default RentForm;