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

interface ChatLayoutProps {
  defaultLayout: number[] | undefined;
  defaultCollapsed?: boolean;
  navCollapsedSize: number;
  chatId: string;
  setMessages: (messages: Message[]) => void;
}

type MergedProps = ChatLayoutProps & ChatProps;

export function ChatLayout({
  defaultLayout = [60, 120],
  defaultCollapsed = false,
  navCollapsedSize,
  messages,
  input,
  handleInputChange,
  handleSubmit,
  isLoading,
  error,
  stop,
  chatId,
  setSelectedModel,
  loadingSubmit,
  formRef,
  setMessages,
  setInput,
}: MergedProps) {
  const [isCollapsed, setIsCollapsed] = React.useState(defaultCollapsed);
  const [isMobile, setIsMobile] = useState(false);
  const [model, setModel] = useState<any>();
  const [selectedModelId, setSelectedModelId] = useState("66b3ca89c94560d255a7f14d");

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

  useEffect(() => {
    const models = async () => {
      try {
        const res = await fetch(`/api2/models`);
        const getdata = await res.json();
        setModel(getdata.data);
      } catch (err) {
        console.error(err);
      }
    };
    models();
  }, []);

  return (
    <ResizablePanelGroup
      direction="horizontal"
      onLayout={(sizes: number[]) => {
        document.cookie = `react-resizable-panels:layout=${JSON.stringify(
          sizes
        )}`;
      }}
      className="h-full max-h-[660px] mt-[68px]  border-2 rounded-xl border-primary items-stretch"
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

        <div className="relative justify-between group lg:bg-accent/20 lg:dark:bg-card/35 flex flex-col h-full gap-4 p-2 w-full">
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
                  <Icons.logo className="h-4 fill-white stroke-white" />
                )}
                New chat <Pencil size={18} className="shrink-0 w-4 h-4" />
              </div>
            </Button>

            <div className="flex flex-col pt-10 gap-2">
              <p className="pl-4 text-4xl font-medium">Choose a Model</p>
            </div>

            <div className="mt-4">
              <div className="flex flex-col gap-3">
                {model ? (
                  model.map((m) => (
                    <p
                      key={m.id}
                      onClick={() => {
                        setSelectedModel(m.id);
                        setSelectedModelId(m.id);
                      }} // Set selected model ID on click
                      className={cn(
                        "border rounded-md py-2 cursor-pointer text-center flex items-center justify-center",
                        selectedModelId === m.id
                          ? "bg-indigo-900"
                          : "bg-indigo-600 hover:bg-indigo-800"
                      )}
                    >
                      {selectedModelId === m.id && (
                        <Check size={18} className="mr-2 text-white" />
                      )}{" "}
                      {m.name}
                    </p>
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
          setSelectedModel={setSelectedModel}
          messages={messages}
          input={input}
          handleInputChange={handleInputChange}
          handleSubmit={handleSubmit}
          isLoading={isLoading}
          loadingSubmit={loadingSubmit}
          error={error}
          stop={stop}
          formRef={formRef}
          isMobile={isMobile}
          setInput={setInput}
        />
      </ResizablePanel>
    </ResizablePanelGroup>
  );
}
