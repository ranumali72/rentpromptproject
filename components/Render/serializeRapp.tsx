import React, { useState } from "react";
import axios from "axios";
import { extractVariablesInBrackets } from "../../app/utils/extractVariables";
import Description from "../Description";
import Images from "../Images";
import Model from "../Model";
import ModelType from "../ModelType";
import Name from "../Name";
import Price from "../Price";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { toast } from "sonner";
import { Copy, Download, Play } from "lucide-react";
import Skeleton from "../Skeleton/index";

interface Rapp {
  id: string;
  name: string;
  description: string;
  price: number;
  image: Object;
  modelType: string;
  prompt: string;
  model: { name: string } | null;
}

const SerializeRapp = (children: Rapp, id: string): React.ReactNode => {
  const [output, setOutput] = useState<string | undefined>();

  if (!children) {
    return null;
  }

  const prompt = extractVariablesInBrackets(children.prompt).map(
    (variable, i) => (
      <div key={i} className="mb-4">
        <Label className="block text-md font-medium ml-1">{variable}:</Label>
        <Input
          type="text"
          name={variable}
          className="w-full p-2 bg-indigo-600 rounded-lg"
          required={true}
        />
      </div>
    )
  );

  const handleOnSubmit = async (e: any) => {
    e.preventDefault();
              const formData = new FormData(e.target);
              const formObject = Object.fromEntries(formData.entries());
              try {
                const res = await axios.post(`/api/run/${id}`, formObject);
                setOutput(res.data);
              } catch (e: any) {
                console.log(e);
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
          responseType: 'blob',
        });
        const blob = new Blob([response.data], { type: 'image/png' });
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


  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-white p-6">
      <div className="bg-indigo-800 h-fit border-2 border-indigo-600 text-white px-6 py-4 rounded-lg shadow-lg">
        <div className="flex flex-col mb-4">
          <Images />
          <Name name={children.name} />
          <Description description={children.description} />
        </div>
        <div className="flex items-center mb-4">
          <ModelType modelType={children.modelType} />
          <Model model={children.model?.name || "Unknown ID"} />
        </div>
        <Skeleton />
      </div>
      <div>
        <div className="bg-indigo-600 h-fit min-h-96 border-4 border-muted-foreground text-white py-4 rounded-lg shadow-lg">
        <div className="flex justify-between items-center mb-2 px-4">
        <h2 className="text-xl font-bold">Try this Rapp</h2>
      </div>
      <form className="flex flex-col" onSubmit={handleOnSubmit}>
        <div className="bg-indigo-600 px-4">{prompt}</div>
        <div className="bg-indigo-800 px-4 py-4 min-h-80 h-fit rounded">
          <div className="">
            {output && (
              <div>
                {children.modelType === "text" ? (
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
                {children.modelType === "image" ? (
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
           <div className="flex flex-row gap-2 items-center">
            Run for
            <div className="price">
            <Price price={children.price} />
          </div>
           </div>
          </button>
          
        </div>
      </form>
        </div>
        {/* {output && (
          <div className="bg-indigo-800 mt-4 h-fit border-2 border-indigo-600 text-white px-6 py-4 rounded-lg shadow-lg">
            <h2 className="text-lg mb-2">Output Section:</h2>{" "}
            {children.modelType === "text" ? (
              <div className="bg-indigo-500 px-4 py-3 rounded-lg">{output}</div>
            ) : null}
            {children.modelType === "image" ? (
              <div className="bg-indigo-500 px-4 py-3 rounded-lg">
                <img src={output} alt="" />
              </div>
            ) : null}
          </div>
        )} */}
      </div>
    </div>
  );
};

export default SerializeRapp;
