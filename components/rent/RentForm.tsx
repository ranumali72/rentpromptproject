"use client";

import { extractVariablesInBrackets } from "@/app/utils/extractVariables";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import axios from "axios";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Copy, Download, Play } from "lucide-react";
import RunRapp from "./RunRapp";

interface RentFormProps {
  rapp: any;
}

const RentForm = ({ rapp }: RentFormProps) => {
  const [output, setOutput] = useState<string | undefined>();
  const [loading, setLoading] = useState<boolean>(true);
  const [user, setUser] = useState<string>("");
  const [imageFile, setImageFile] = useState<File | null>(null);

  //----------------- Fetching Logged in User -----------------
  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/api/users/me`)
      .then((res) => res.json())
      .then((data) => {
        if (!data) {
          setLoading(false);
        } else {
          console.log(data);
          setUser(data?.user?.id);
        }
      });
  }, []);

  const handleOnSubmitImage = (e: any) => {
    e.preventDefault();

    if (!user) {
      toast.error("Please login to use this space");
      return;
    }

    const formData = new FormData(e.target);
    const formObject = Object.fromEntries(formData.entries());

    axios
      .post(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/media`,
        {
          file: imageFile,
        },
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      )
      .then((mediaResponse) => {
        console.log("media response:", mediaResponse);
        console.log("Response data:", mediaResponse.data);

        const imageUrl = mediaResponse.data.doc.url;

        console.log("Extracted image URL:", imageUrl);

        if (!imageUrl) {
          throw new Error("Image URL is undefined");
        }

        return axios.post(
          `${process.env.NEXT_PUBLIC_SERVER_URL}/api/run/${rapp.id}`,
          {
            obj: formObject,
            url: imageUrl,
          }
        );
      })
      .then((runResponse) => {
        setOutput(runResponse.data);
      })
      .catch((error) => {
        console.error("Error during request:", error);
        toast.error("An error occurred. Please try again.");
      });
  };
  const handleOnSubmit = async (e: any) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please login to use this space");
      return;
    }
    const formData = new FormData(e.target);
    const formObject = Object.fromEntries(formData.entries());
    try {
      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/run/${rapp.id}`,
        {
          obj: formObject,
          url: "",
        }
      );
      setOutput(res.data);
    } catch (error) {
      console.log(error);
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
      />
    </div>
  ));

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
            {output && (
              <div>
                {rapp.modelType === "text" ? (
                  <div className="text-sm rounded-lg h-fit relative">
                    <div className="bg-indigo-600 z-10 w-full absolute">
                      <h2 className="text-lg mt-1 absolute">Output Section:</h2>
                      <div
                        className="absolute mx-2 p-1 right-0 shadow-lg bg-indigo-600 rounded cursor-pointer"
                        onClick={handleCopy}
                      >
                        <Copy className="" />
                      </div>
                    </div>
                    <div className="pt-12 ">
                      <div className="overflow-y-scroll no-scrollbar max-h-80">
                        {output}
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
                      <Download className="" />
                    </div>
                    <img src={output} alt="" className="rounded-lg" />
                  </div>
                ) : null}
              </div>
            )}
          </div>
        </div>
        <div className="w-full text-center">
          <button
            type="submit"
            className="bg-gradient-to-br from-indigo-700 to-indigo-800 text-white py-4 px-8 rounded w-fit mt-4 focus:ring-offset-2 text-center transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-blue-gray-500/20 focus:scale-[1.02] focus:opacity-[0.85] focus:shadow-none active:scale-100 active:opacity-[0.85] active:shadow-none"
          >
            <Play className="fill-white" />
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
