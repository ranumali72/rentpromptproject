"use client";

import React, { useEffect, useState } from "react";

import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { cn } from "@/lib/utils";
import { Sidebar } from "../sidebar";
import Chat, { ChatProps } from "./chat";
import ChatList from "./chat-list";
import { HamburgerMenuIcon } from "@radix-ui/react-icons";
import { Button, buttonVariants } from "@/components/ui/button";
import { ChevronsUpDown, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { Icons } from "../Icons";
import { Check } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { useParams, useSearchParams } from "next/navigation";
import Image from "next/image";
import { useInfiniteScroll } from "@/app/hooks/useInfiniteScroll";
import { fetchModelsByType } from "@/services/models/modelServices";

interface ChatLayoutProps {
  defaultLayout: number[] | undefined;
  defaultCollapsed?: boolean;
  navCollapsedSize: number;
  chatId: string;
  selectedModel: any;
  generateType: string;
  setMessages: any;
  sendData: any;
}

interface Model {
  map(
    arg0: (m: any) => React.JSX.Element
  ):
    | import("react-i18next").ReactI18NextChild
    | Iterable<import("react-i18next").ReactI18NextChild>;
  id: string;
  name: string;
  description: string;
  mediaCapabilities?: any;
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
  sendData,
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
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const [isCollapsed, setIsCollapsed] = React.useState(defaultCollapsed);
  const [isMobile, setIsMobile] = useState(false);
  const [model, setModel] = useState<Model[]>([]);
  const [selectedModelId, setSelectedModelId] = useState<any>();
  const [fetchedModel, setFetchedModel] = useState<any>(null);
  const [open, setOpen] = useState(false);

  // useEffect(() => {

  //     setSelectedModel('66bf9e21a186c6e3a02b1825');

  // }, [generateType]);

  useEffect(() => {
    if (id) {
      setSelectedModel(Array.isArray(id) ? id[0] : id);
    } else {
      setSelectedModel("66bf9e21a186c6e3a02b1825");
    }
  }, [id, generateType]);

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

  // for fetching models based on generateType
  // useEffect(() => {
  //   const fetchModels = async () => {
  //     try {
  //       let res;
  //       if (generateType === "image" && selectedModelId) {
  //         //imagemodels
  //        // res = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/models/${selectedModelId}?type=${generateType}`
  //         res = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/models`
         
  //         );
  //       } else if (
  //         generateType === "text" ||
  //         generateType === "vision" ||
  //         generateType === "both"
  //       ) {
  //         //textmodels + vision
  //         //res = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/models?type=${generateType}`);
  //         res = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/models`);
  //       }
  //       if (!res.ok) {
  //         throw new Error("Network response was not ok");
  //       }

  //       const { data } = await res.json();
  //       console.log("Fetched models:", data);


  //       sendData(data)
  //       if (generateType === "image") {
  //         setFetchedModel(data);
  //       } else {
  //         setModel(data); // Store the list of models for text
  //       }
  //     } catch (err) {
  //       console.error(err);
  //     }
  //   };

  //   if (generateType) {
  //     fetchModels();
  //   }
  // }, [generateType, selectedModelId]);

    const {
      items: modeldata,
      loading,
      hasMore,
      observerRef,
    } = useInfiniteScroll({
      fetchFn: async (page: number) => {
        const data = await fetchModelsByType("text", page); // pass page + limit
        return {
          data: data.data, // API returns { data, pagination }
          pagination: data.pagination,
        };
      },
    });


  const handleSelect = (id) => {
    setSelectedModel(id);
    setOpen(false); // Close the popover when selecting a model
  };

  useEffect(() => {
    if (id) {
      setSelectedModel(Array.isArray(id) ? id[0] : id);
    } else {
      setSelectedModel("66bf9e21a186c6e3a02b1825");
    }
  }, [id]);

 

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

  // for fetching models based on generateType
  // useEffect(() => {
  //   const fetchModels = async () => {
  //     try {
  //       let res;
  //       if (generateType === "image" && selectedModelId) {
  //         //imagemodels
  //         res = await fetch(
  //           `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api2/models/${selectedModelId}?type=${generateType}`
  //         );
  //       } else if (
  //         generateType === "text" ||
  //         generateType === "vision" ||
  //         generateType === "both"
  //       ) {
  //         //textmodels + vision
  //         res = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/models?type=${generateType}`);
  //       }


  //       if (!res.ok) {
  //         throw new Error("Network response was not ok");
  //       }

  //       const { data } = await res.json();
  //       sendData(data)
  //       if (generateType === "image") {
  //         setFetchedModel(data);
  //       } else {
  //         setModel(data); // Store the list of models for text
  //       }
  //     } catch (err) {
  //       console.error(err);
  //     }
  //   };

  //   if (generateType) {
  //     fetchModels();
  //   }
  // }, [generateType, selectedModelId]);


  return (
<ResizablePanelGroup
  orientation="horizontal"
  onLayoutChange={(layout) => {
    document.cookie = `react-resizable-panels:layout=${JSON.stringify(Object.values(layout))}`;
  }}
  className={cn(
    "h-full max-h-[660px] rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] items-stretch  md:mt-16",
    // react-resizable-panels v4 puts a Panel's className on an inner element, so the
    // sidebar panel's own layout classes are applied from here (targeting its id).
    isCollapsed
      ? "[&>#chat-sidebar]:min-w-[50px] md:[&>#chat-sidebar]:min-w-[70px] [&>#chat-sidebar]:transition-all [&>#chat-sidebar]:duration-300 [&>#chat-sidebar]:ease-in-out"
      : "max-lg:[&>#chat-sidebar]:!hidden [&>#chat-sidebar]:min-w-[25%]"
  )}
>
  <ResizablePanel
    id="chat-sidebar"
    defaultSize={`${defaultLayout[0]}%`}
    collapsedSize={navCollapsedSize === undefined ? undefined : `${navCollapsedSize}%`}
    collapsible={true}
    minSize={isMobile ? "0%" : "12%"}
    maxSize={isMobile ? "0%" : "16%"}
    onResize={(size, _id, prevSize) => {
      // v4 has no onCollapse/onExpand; emulate v2's (which also fired on mount)
      const collapsedAt = navCollapsedSize ?? 0;
      const isNowCollapsed = Math.abs(size.asPercentage - collapsedAt) < 0.001;
      const wasCollapsed =
        prevSize === undefined ? undefined : Math.abs(prevSize.asPercentage - collapsedAt) < 0.001;
      if (isNowCollapsed && wasCollapsed !== true) {
        setIsCollapsed(true);
        document.cookie = `react-resizable-panels:collapsed=${JSON.stringify(true)}`;
      } else if (!isNowCollapsed && wasCollapsed !== false) {
        setIsCollapsed(false);
        document.cookie = `react-resizable-panels:collapsed=${JSON.stringify(false)}`;
      }
    }}
  >
    <div className="relative justify-between group bg-[hsl(var(--card))] dark:bg-card/40 flex flex-col h-full gap-4 p-2 w-full">
      <div className="flex flex-col justify-between p-2 max-h-fit">
        <Button
          onClick={() => setMessages([])}
          variant="ghost"
          className="flex justify-between w-full h-14 text-sm xl:text-lg font-normal items-center"
        >
          <div className="flex gap-3 items-center">
            {!isCollapsed && !isMobile && (
              <Icons.logo className="h-5 fill-[hsl(var(--foreground))] stroke-[hsl(var(--foreground))]" />
            )}
            <span className="flex gap-1 items-center text-[hsl(var(--foreground))]">
              New chat <Pencil size={18} className="shrink-0 w-4 h-4" />
            </span>
          </div>
        </Button>

        <div className="flex flex-col gap-2">
          <p className="pl-4 text-3xl font-medium text-[hsl(var(--foreground))]">
            Choose a Model
          </p>

          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger className="w-full px-4 py-3 bg-[hsl(var(--muted))] rounded-xl text-left flex flex-row justify-between items-center border border-[hsl(var(--border))] text-[hsl(var(--foreground))]">
              {selectedModel
                ? modeldata.find((m) => m.id === selectedModel)?.name || "Select a Model"
                : "Select a Model"}
              <ChevronsUpDown size={18} />
            </PopoverTrigger>

            <PopoverContent
              forceMount
              side="bottom"
              align="start"
              avoidCollisions={true}
              sideOffset={5}
              className="w-full max-h-96 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-500 scrollbar-track-gray-300 xl:min-w-[300px] rounded-xl bg-[hsl(var(--card))] border border-[hsl(var(--border))]"
            >
              {generateType === "image" && fetchedModel ? (
                <div
                  onClick={() => handleSelect(fetchedModel.id)}
                  className="cursor-pointer flex items-center justify-between px-4 py-2 transition-colors duration-300 hover:bg-[hsl(var(--accent)/0.3)] text-[hsl(var(--foreground))] rounded-xl"
                >
                  <div className="flex flex-col items-start">
                    <p>{fetchedModel.name}</p>
                    <p className="text-muted text-sm">{fetchedModel.description}</p>
                  </div>
                  {selectedModel === fetchedModel.id && (
                    <Check size={18} className="text-[hsl(var(--primary))]" />
                  )}
                </div>
              ) : modeldata ? (
                modeldata.map((m) => (
                  <div
                    key={m.id}
                    onClick={() => handleSelect(m.id)}
                    className="cursor-pointer flex items-center justify-between px-4 py-2 transition-colors duration-300 hover:bg-[hsl(var(--accent)/0.3)] w-full rounded-lg"
                  >
                    <div className="flex flex-row items-center gap-2 justify-between w-full text-[hsl(var(--foreground))]">
                      <p className="flex flex-row items-center gap-2">
                        {m.name}
                        {selectedModel === m.id && (
                          <Check size={18} className="text-[hsl(var(--primary))]" />
                        )}
                      </p>
                      <div className="flex items-center text-yellow-400">
                        {m.cost === 0 ? "Free" : `${m.cost.toFixed(2)}`}
                        <Image
                          src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                          alt="Coin"
                          width={17}
                          height={20}
                          className="inline"
                        />
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="px-4 py-2 text-[hsl(var(--foreground))]">Loading models...</p>
              )}
            </PopoverContent>
          </Popover>
        </div>
      </div>
    </div>
  </ResizablePanel>

  <ResizablePanel className="h-full w-full flex justify-center" defaultSize={`${defaultLayout[1]}%`}>
    <Chat
      chatId={chatId}
      generateType={generateType}
      setSelectedModel={setSelectedModel}
      messages={messages}
      models={modeldata}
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
      fetchedModel={fetchedModel}
      selectedModel={selectedModel}
    />
  </ResizablePanel>
</ResizablePanelGroup>

  );
}