"use client";

import React, { useEffect } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";

import { Button } from "../ui/button";
import { CaretSortIcon, HamburgerMenuIcon, CheckIcon } from "@radix-ui/react-icons";
import { Sidebar } from "../sidebar";
import { Message } from "ai/react";
import { toast } from "sonner";
import coinImage from "../../public/img/coin-png.png";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChatTopbarProps {
  setSelectedModel: React.Dispatch<React.SetStateAction<string>>;
  isLoading: boolean;
  chatId?: string;
  messages: Message[];
  model: any;
  models: any;
}
 


export default function ChatTopbar({
  setSelectedModel,
  isLoading,
  chatId,
  messages,
  model, 
  models
}: ChatTopbarProps) {
  // const [models, setModels] = React.useState<string[]>([]);

  const [open, setOpen] = React.useState(false);
  const [currentModel, setCurrentModel] = React.useState<string | null>(null);
  const [selectedModelId, setSelectedModelId] = React.useState(
    "66b3ca89c94560d255a7f14d"
  );
  // useEffect(() => {
  //   setCurrentModel(getSelectedModel());

  //   const env = process.env.NODE_ENV;

  //   const fetchModels = async () => {
  //     try {
  //       if (env === "production") {
  //         const fetchedModels = await fetch(process.env.NEXT_PUBLIC_OLLAMA_URL + "/api/tags");
  //         const json = await fetchedModels.json();
  //       const apiModels = json.models.map((model: any) => model.name);
  //       setModels([...apiModels]);
  //       } else {
  //         const fetchedModels = await fetch("/api/tags");
  //         const json = await fetchedModels.json();
  //       const apiModels = json.models.map((model: any) => model.name);
  //       setModels([...apiModels]);
  //       }
  //     } catch (error) {
  //       console.error("Error fetching models:", error);
  //       toast.error("Failed to fetch models. Please try again later.");
  //     }
  //   };

  //   fetchModels();
  // }, []);

  const handleModelChange = (model: string) => {
    setCurrentModel(model);
    setSelectedModel(model);
    if (typeof window !== "undefined") {
      localStorage.setItem("selectedModel", model);
    }
    setOpen(false);
  };

  return (
    <div className="w-full flex px-4 py-6  items-center justify-between lg:justify-center ">
      <Sheet>
        <SheetTrigger>
          <HamburgerMenuIcon className="lg:hidden w-5 h-5" />
        </SheetTrigger>
        <SheetContent side="left">
          <Sidebar
            chatId={chatId || ""}
            isCollapsed={false}
            isMobile={false}
            messages={messages}
            setMessages={function (messages: Message[]): void {
              // throw new Error("Function not implemented.");
              toast.error("Function not implemented.");
            }}
          />
        </SheetContent>
      </Sheet>

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            disabled={isLoading}
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-[300px] rounded-xl justify-between md:hidden"
          >
            {currentModel || "Select model"}
            <CaretSortIcon className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[300px] p-3 pl-5">
          {model ? (
            model.map((singleModel) => (
              <div
                key={singleModel.id}
                // variant="ghost"
                className="w-full flex items-center pl-5 p-2 relative"
                onClick={() => {
                  setSelectedModel(singleModel.id);
                  setCurrentModel(singleModel.name);
                }}
              >
                {currentModel === singleModel.name && (
                  <CheckIcon className="absolute -left-2 h-6 w-6 text-white" />
                )}
                {singleModel.name} 
                {currentModel === singleModel.name && (
                  <div className="absolute right-2 flex items-center">{singleModel.cost === 0 ? <span className="text-green-400">Free</span> : <>{singleModel.cost} <img
                  src={coinImage.src}
                  alt="Coin"
                  style={{ width: "17px", height: "20px" }}
                  className="inline ml-[2px]"
                  loading="lazy"
                /></>} </div>
                )}
               
              </div>
            ))
          ) : (
            <p>Loading models...</p>
          )}
        </PopoverContent>
      </Popover>
    </div>
  );
}
