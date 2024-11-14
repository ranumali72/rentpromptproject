"use client";

import React, { useEffect, useState } from "react";

import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { cn } from "@/lib/utils";
import { Sidebar } from "../sidebar";
import { Message, useChat } from "ai/react";
import Chat, { ChatProps } from "./chat";
import ChatList from "./chat-list";
import { HamburgerMenuIcon } from "@radix-ui/react-icons";
import { Button, buttonVariants } from "@/components/ui/button";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { Icons } from "../Icons";
import { Check } from "lucide-react";
import coinImage from "../../public/img/coin-png.png";

interface ChatLayoutProps {
  defaultLayout: number[] | undefined;
  defaultCollapsed?: boolean;
  navCollapsedSize: number;
  chatId: string;
  selectedModel: any;
  generateType: string;
  setMessages: (messages: Message[]) => void;
}

interface Model {
  map(arg0: (m: any) => React.JSX.Element): import("react-i18next").ReactI18NextChild | Iterable<import("react-i18next").ReactI18NextChild>;
  id: string;
  name: string;
  description: string;
  modelType: string;
  cost: number;
  commission: number;
  provider: { text: string; image: string };
  examples: { example: string; id: string }[];
}
type MergedProps = ChatLayoutProps & ChatProps;

export function ChatLayout({
  defaultLayout = [60, 120],
  defaultCollapsed = false,
  navCollapsedSize,
  messages,
  input,
  handleInputChange,
  onImageUrlChange,
  handleSubmit,
  isLoading,
  error,
  stop,
  chatId,
  generateType,
  setSelectedModel,
  selectedModel,
  loadingSubmit,
  formRef,
  setMessages,
  setInput,
}: MergedProps): React.JSX.Element {
  const [isCollapsed, setIsCollapsed] = React.useState(defaultCollapsed);
  const [isMobile, setIsMobile] = useState(false);
  const [model, setModel] = useState<Model>();
  const [selectedModelId, setSelectedModelId] = useState<any>();
  const [fetchedModel, setFetchedModel] = useState<any>(null);

  useEffect(() => {
    if (generateType === "text" || generateType === "vision"|| generateType === "both") { 
      setSelectedModelId("66b3ca89c94560d255a7f14d");
    } else {
      setSelectedModelId(selectedModel);
      setSelectedModel(selectedModel);
      // console.log("selectedModel", selectedModel);
    }
  }, [generateType, selectedModel]);

  useEffect(() => {
    const checkScreenWidth = () => {
      setIsMobile(window.innerWidth <= 1023);
    };

    // Initial check
    checkScreenWidth();

    // Event listener for screen width changes
    window.addEventListener("resize", checkScreenWidth);

    // Cleanup the event listener on component unmount
    return () => {
      window.removeEventListener("resize", checkScreenWidth);
    };
  }, []);

  // useEffect(() => {
  //   const fetchModels = async () => {
  //     try {
  //       const res = await fetch(`/api2/models?type=${generateType}`);
  //       if (!res.ok) {
  //         throw new Error("Network response was not ok");
  //       }
  //       const getdata = await res.json();
  //       setModel(getdata.data);
  //     } catch (err) {
  //       console.error(err);
  //     }
  //   };

  //   if (generateType) {
  //     fetchModels();
  //   }
  // }, [generateType]);

  // for fetching models based on generateType
  useEffect(() => {
    const fetchModels = async () => {
      try {
        let res;
        if (generateType === "image" && selectedModelId) {
          //imagemodels
          res = await fetch(
            `/api2/models/${selectedModelId}?type=${generateType}`
          );
        } else if (generateType === "text" || generateType === "vision"|| generateType === "both") {
          //textmodels + vision
          res = await fetch(`/api2/models?type=${generateType}`);
        }
        if (!res.ok) {
          throw new Error("Network response was not ok");
        }

        const { data } = await res.json();

        if (generateType === "image") {
          setFetchedModel(data);
          // console.log("fetchedModel", data);
        } else {
          setModel(data); // Store the list of models for text
        }
      } catch (err) {
        console.error(err);
      }
    };

    if (generateType) {
      fetchModels();
    }
  }, [generateType, selectedModelId]);

  return (
    <ResizablePanelGroup
      direction="horizontal"
      onLayout={(sizes: number[]) => {
        document.cookie = `react-resizable-panels:layout=${JSON.stringify(
          sizes
        )}`;
      }}
      className="h-full max-h-[660px] mt-[68px]  border bg-indigo-900 rounded-xl border-primary items-stretch md:mt-20"
    >
      <ResizablePanel
        defaultSize={defaultLayout[0]}
        collapsedSize={navCollapsedSize}
        collapsible={true}
        minSize={isMobile ? 0 : 12}
        maxSize={isMobile ? 0 : 16}
        onCollapse={() => {
          setIsCollapsed(true);
          document.cookie = `react-resizable-panels:collapsed=${JSON.stringify(
            true
          )}`;
        }}
        onExpand={() => {
          setIsCollapsed(false);
          document.cookie = `react-resizable-panels:collapsed=${JSON.stringify(
            false
          )}`;
        }}
        className={cn(
          isCollapsed
            ? "min-w-[50px] md:min-w-[70px] transition-all duration-300 ease-in-out"
            : "hidden md:block min-w-[25%]"
        )}
      >
        {/* <Sidebar
          isCollapsed={isCollapsed || isMobile}
          messages={messages}
          isMobile={isMobile}
          chatId={chatId}
          setMessages={setMessages}
        /> */}

        <div className="relative justify-between group lg:bg-indigo-700/70 lg:dark:bg-card/35 flex flex-col h-full gap-4 p-2 w-full">
          <div className=" flex flex-col justify-between p-2 max-h-fit">
            <Button
              onClick={() => {
                // router.push("/");
                // Clear messages
                setMessages([]);
              }}
              variant="ghost"
              className="flex justify-between w-full h-14 text-sm xl:text-lg font-normal items-center "
            >
              <div className="flex gap-3 items-center ">
                {!isCollapsed && !isMobile && (
                  <Icons.logo className="h-5 fill-white stroke-white" />
                )}
                <span className="flex gap-1 items-center ">
                  New chat
                  <Pencil size={18} className="shrink-0 w-4 h-4" />
                </span>
              </div>
            </Button>

            <div className="flex flex-col gap-2">
              <p className="pl-4 text-3xl font-medium">Choose a Model</p>
            </div>

            <div className="mt-4">
              <div className="flex flex-col gap-3 h-74 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-500 scrollbar-track-gray-300">
                {/* Conditionally render based on generateType */}
                {generateType === "image" && fetchedModel ? (
                  <div
                    key={fetchedModel.id}
                    className="border rounded-md py-5 cursor-pointer flex items-center justify-center px-4 transition-colors duration-300 relative bg-indigo-600 hover:bg-indigo-900"
                  >
                    {/* Display model name and description for image generation */}
                    <div className="flex flex-col items-start">
                      <p className="text-white">{fetchedModel.name}</p>
                      <p className="text-gray-300 text-sm">
                        {fetchedModel.description}
                      </p>
                    </div>
                  </div>
                ) : // Map over the models if not generating an image
                model ? (
                  model.map((m) => (
                    <div
                      key={m.id}
                      onClick={() => {
                        setSelectedModel(m.id);
                        setSelectedModelId(m.id);
                      }}
                      className={cn(
                        "border rounded-lg  cursor-pointer flex items-center justify-between  transition-colors duration-300 relative", // Flex to divide left and right
                        selectedModelId === m.id
                          ? "bg-indigo-600"
                          : "bg-indigo-600 hover:bg-indigo-900"
                      )}
                    >
                      {/* Left side: model cost (30% width) */}
                      <div className="w-[40%] flex items-center flex-col justify-start bg-indigo-900 py-2 rounded-lg ">
                        <p className=" text-white px-2 py-1 rounded-md flex gap-1">
                           Cost:<p className="font-bold">{m.cost === 0 ? <span className="text-green-400">Free</span> : (
                            <div className="flex items-center">
                               {m.cost} 
                              <img
                                src={coinImage.src}
                                alt="Coin"
                                style={{ width: "17px", height: "20px" }}
                                className="inline"
                                loading="lazy"
                              />
                            </div>
                          )}</p>
                          
                        </p>
                      </div>
                
                      {/* Right side: model name and checkmark (70% width) */}
                      <div className="w-[60%] flex items-center justify-end">
                        {/* Default content (model name and checkmark) */}
                        <div className={cn(
                            "flex items-center justify-center w-full transition-opacity duration-300",
                            "opacity-100 " // Hide default content on hover
                          )}
                        >
                          {selectedModelId === m.id && (
                            <Check size={18} className="mr-2 text-white" />
                          )}
                          <p className="text-white">{m.name}</p>
                        </div>
                
                        {/* Hover content (only on hover) */}
                        {/* <div
                          className={cn(
                            "absolute inset-0 flex items-center justify-end transition-opacity duration-300 opacity-0",
                            "hover:opacity-100" // Show hover content only for the hovered box
                          )}
                        >
                          <p className="px-2 py-5 flex items-center bg-green-500">
                            {m.cost === 0 ? "Free" : (
                              <div className="flex items-center">
                                {m.cost}
                                <img
                                  src={coinImage.src}
                                  alt="Coin"
                                  style={{ width: "17px", height: "20px" }}
                                  className="inline ml-[2px]"
                                />
                              </div>
                            )}
                          </p>
                        </div> */}
                      </div>
                    </div>
                  ))
                ) : (
                  <p>Loading models...</p>
                )}
                
              </div>
            </div>
          </div>
        </div>
      </ResizablePanel>
      {/* <ResizableHandle className={cn("hidden md:flex")} withHandle /> */}
      <ResizablePanel
        className="h-full w-full flex justify-center"
        defaultSize={defaultLayout[1]}
      >
        <Chat
          chatId={chatId}
          generateType={generateType}
          setSelectedModel={setSelectedModel}
          messages={messages}
          models={model}
          input={input}
          handleInputChange={handleInputChange}
          onImageUrlChange={onImageUrlChange}
          handleSubmit={handleSubmit}
          isLoading={isLoading}
          loadingSubmit={loadingSubmit}
          error={error}
          stop={stop}
          formRef={formRef}
          isMobile={isMobile}
          setInput={setInput}
          model={model}
        />
      </ResizablePanel>
    </ResizablePanelGroup>
  );
}
