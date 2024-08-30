"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import { Copy, Download } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { extractVariablesInBrackets } from "../../app/utils/extractVariables";
import coinImage from "../../public/img/coin-png.png";

import RunRapp from "./RunRapp";
import { Icons } from "../Icons";
import { User } from "@/server/payload-types";

interface RentFormProps {
  rapp: any;
  user: User;
}

const RentForm = ({ rapp, user }: RentFormProps) => {
  const [output, setOutput] = useState<string | undefined>();
  const [loading, setLoading] = useState<boolean>(true);
  const [spinLoading, setSpinLoading] = useState<boolean>(false);
  // const [user, setUser] = useState<string>("");
  const [imageFile, setImageFile] = useState<File | null>(null);

  const handleOnSubmitImage = async (e: any) => {
    e.preventDefault();
  
    if (!user) {
      toast.error("Please login to use this space");
      return;
    }
  
    if (user?.coinBalance <= rapp.totalCost) {
      toast.error("Insufficient coin balance to Run this rapps");
      return;
    }
  
    setSpinLoading(true);
  
    const formData = new FormData(e.target);
    const formObject: Record<string, any> = Object.fromEntries(
      formData.entries()
    );
  
    try {
      const mediaResponse = await axios.post(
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
  
      const imageUrl: string = mediaResponse.data.doc.url;
  
      if (!imageUrl) {
        toast.error("Unable to upload image. Please retry.");
      }
  
      const runResponse = await axios.post(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/run/${rapp.id}`,
        {
          obj: formObject,
          url: imageUrl,
        }
      );

      if(runResponse.data.includes('"title":"Unauthenticated"') || runResponse.data.includes('"status":401') || runResponse.data.includes('"status":422') || runResponse.data.includes('"status":400') || runResponse.data.includes('"status":429')){
        toast.error("Technical Issue, please try again later");
        setSpinLoading(false);
        return;
      }
  
      try {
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
  
        if (response.ok) {
          toast.success("Rapp Run Successful!");
        } else {
          toast.error(result.message);
        }
      } catch (error) {
        toast.error("An error occurred while running the rapps.");
      }
  
      setOutput(runResponse.data);
    } catch (error) {
      console.error("Error during request:", error);
      toast.error("An error occurred. Please try again.");
    } finally {
      setSpinLoading(false);
    }
  };
  

  const handleOnSubmit = async (e: any) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please login to use this space");
      return;
    }

    if (user?.coinBalance <= rapp.totalCost) {
      toast.error("Insufficient coin balance to Run this rapps");
      return;
    }

    setSpinLoading(true);
    const formData = new FormData(e.target);
    const formObject: Record<string, any> = Object.fromEntries(
      formData.entries()
    );
    try {
      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/run/${rapp.id}`,
        {
          obj: formObject,
        }
      );


      if(res.data.includes('"title":"Unauthenticated"') || res.data.includes('"status":401') || res.data.includes('"status":422') || res.data.includes('"status":400') || res.data.includes('"status":429')){
        toast.error("Technical Issue, please try again later");
        setSpinLoading(false);
        return;
      }

        try {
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

          if (response.ok) {
            toast.success("Rapp Run Successful!");
          } else {
            toast.error(result.message);

            // throw new Error(result.message);
          }
        } catch (error) {
          toast.error(`An error occurred while run the rapp`);
        }
      
      setOutput(res.data);
      setSpinLoading(false);
    } catch (error) {
      console.log(error);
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

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImageFile(e.target.files?.[0] || null);
  };

  const prompt = extractVariablesInBrackets(rapp.prompt).map((variable, i) => (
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
  )); // if (loading)

  // if (loading)
  //   return (
  //     <div className="fixed flex inset-0 items-center justify-center bg-black/[0.2] p-2 backdrop-blur-md z-50 ">
  //       <Icons.logo className="w-[15%] md:w-[10%] lg:w-[5%] fill-white animate-pulse" />
  //     </div>
  //   );

  const computation_cost = rapp.model.cost;
  const commission_cost = rapp.model.commision;
  const rapp_cost = rapp.price;
  const total_cost = computation_cost + commission_cost + rapp_cost;

  return (
    <div>
      <div className="flex justify-between items-center mb-2 px-4">
        <h2 className="text-xl font-bold">Try this Rapp</h2>
      </div>
      <form
        className="flex flex-col"
        onSubmit={rapp.imageinput ? handleOnSubmitImage : handleOnSubmit}
      >
        <div className="bg-indigo-600 px-4">{prompt}</div>

        {rapp.imageinput ? (
          <div className="mb-4 px-4">
            <Label className="block text-lg font-medium ml-1 mb-1">
              {"Image"}:
            </Label>

            <Input
              type="file"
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
                    <img src={output} alt="" className="rounded-lg" />
                  </div>
                ) : null}
              </div>
            ) : (
              <p className="text-2xl font-bold text-center mt-28 animate-pulse">
                {/* The Rapp Price {" "} */}
                Running this rapp will deduct {"  "}
                {total_cost}
                <img
                  src={coinImage.src}
                  alt="Coin"
                  style={{
                    width: "25px",
                    height: "27px",
                    display: "inline",
                    margin: "0px 4px 4px 2px",
                  }}
                />
                {/* will be deducted from your account for
                      this Run. */}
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
          {/* <RunRapp rentproduct={rapp}/> */}
        </div>
      </form>

      {/* {output && (
        <div className="">
          <h2 className="text-lg mt-4 mb-2">Output Section:</h2>
          {rapp.modelType === "text" ? (
            <div className="bg-indigo-500 px-4 py-3 text-sm rounded-lg">{output}</div>
          ) : null}
          {rapp.modelType === "image" ? (
            <div className="bg-indigo-500 rounded-lg">
              <img src={output} alt="" className="rounded-lg"/>
            </div>
          ) : null}
        </div>
      )} */}
    </div>
  );
};

export default RentForm;
