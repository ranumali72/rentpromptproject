"use client";

import * as z from "zod";
import axios from "axios";
import { ArrowLeft, MessageSquare } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useChat } from '@ai-sdk/react'
import React, { useEffect, useRef, useState } from "react";
import { ChatOllama } from "@langchain/community/chat_models/ollama";
import { ChatLayout } from "@/components/chat/chat-layout";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { SpacesHeading } from "@/components/SpacesHeading";
import {
  ChatCompletionMessage,
  ChatCompletionUserMessageParam,
} from "openai/resources/index.mjs";
import Loader from "@/components/Loader";
import { toast } from "sonner";
import { getSelectedModel } from "@/lib/model-helper";
import { v4 as uuidv4 } from "uuid";
import { AIMessage, HumanMessage } from "@langchain/core/messages";
import { BytesOutputParser } from "@langchain/core/output_parsers";
import { ChatRequestOptions } from "ai";
import Container from "@/components/ui/container";

const Chatgpt = () => {
  const router = useRouter();
  //const [messages, setMessages] = useState<ChatCompletionMessage[]>([]);

  const {
    messages,
    input,
    handleInputChange,
    handleSubmit,
    error,
    stop,
    setMessages,
    setInput,
  } = useChat({
    onResponse: (response) => {
      if (response) {
        setLoadingSubmit(false);
      }
    },
    onError: (error) => {
      setLoadingSubmit(false);
      toast.error("An error occurred. Please try again.");
    },
  });
  const [chatId, setChatId] = React.useState<string>("");
  const [selectedModel, setSelectedModel] =
    React.useState<string>(getSelectedModel());
  const [open, setOpen] = React.useState(false);
  const [ollama, setOllama] = useState<ChatOllama>();
  const env = process.env.NODE_ENV;
  const [loadingSubmit, setLoadingSubmit] = React.useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const [base64Image, setBase64Image] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [modelId, setModelId] = useState('');

  useEffect(() => {
    if (messages.length < 1) {
      // Generate a random id for the chat
      const id = uuidv4();
      setChatId(id);
    }
  }, [messages]);

  React.useEffect(() => {
    if (!isLoading && !error && chatId && messages.length > 0) {
      // Save messages to local storage
      localStorage.setItem(`chat_${chatId}`, JSON.stringify(messages));
      // Trigger the storage event to update the sidebar component
      window.dispatchEvent(new Event("storage"));
    }
  }, [chatId, isLoading, error]);

  const addMessage = (Message: any) => {
    messages.push(Message);
    window.dispatchEvent(new Event("storage"));
    setMessages([...messages]);
  };
  const handleImageUrlChange = (url: string) => {
    setBase64Image(url); // Capture the image URL when it's updated in  chat component
  };

  // Function to handle chatting with Ollama in production (client side)
  const handleSubmitProduction = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    addMessage({ role: "user", content: input, id: chatId });
    setInput("");
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoadingSubmit(true);
    addMessage({ role: "user", content: input, id: `user-${Date.now()}` });
    setInput(""); // Clear input field after submission

    abortControllerRef.current = new AbortController();
    const { signal } = abortControllerRef.current;

    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/runModel/${selectedModel}`,
        {
          obj: { prompt: input },
          url: base64Image,
        },
        { signal }
      );

      if (response.data.success === false) {
        toast.error(response.data.message);
        return;
      }

      const { output } = response.data;
      if(output.error) {
        toast.error("Currently Model are not available, Please try after some time.");
        const emailResponse  = await fetch("/api/model-error-email-sent", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ errorMessage: output.error }),
        });
        return;
      }

      const purchaseResponse = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/purchaseGenerateText`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            modelId: selectedModel,
          }),
        }
      );

      const data = await purchaseResponse.json();

      if (data.status === "success") {
        toast.success("Credits has been deducted for this run");
      }

      if (response.status === 200) {
        let { output } = response.data;

        if (process.env.NEXT_PUBLIC_SERVER_URL === 'https://rentprompts.com' ? selectedModel === '67c960c61312cc2db5915a34'  : selectedModel === '67c959068748b9f360130523') {
          output = output?.result.replace(/<\/?think>/g, ''); 
          output = output.trim(); 
        } 
        else if (modelId === selectedModel){
            output = output
              ? output.filter(Boolean).join(' ')
              : 'No response from model';
        }
        else{
          output = output?.result;
        }
          addMessage({
            role: "assistant",
            content: output,
            id: `assistant-${Date.now()}`,
          });
        
        
        // Store messages in local storage (if needed)
        localStorage.setItem(`chat_${chatId}`, JSON.stringify(messages));
        window.dispatchEvent(new Event("storage"));
      } else {
        throw new Error(response.data.message || "Something went wrong.");
      }
    } catch (error) {
      if (axios.isCancel(error)) {
        console.log("Request canceled:", error.message);
      } else {
        toast.error(
          error.response.data.message || "An error occurred. Please try again."
        );
      }
    } finally {
      setLoadingSubmit(false);
    }
  };
  const handleStop = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort(); // Abort the request
      toast.success("Request has been stopped.");
    }
    stop(); // Call the stop function from the chat context
  };
  const onOpenChange = (isOpen: boolean) => {
    const username = localStorage.getItem("ollama_user");
    if (username) return setOpen(isOpen);

    localStorage.setItem("ollama_user", "Anonymous");
    window.dispatchEvent(new Event("storage"));
    setOpen(isOpen);
  };

     const handleChildData = (childData) => {
      const filterModel = childData.filter((item) => item.name === 'meta/llama-4-maverick-instruct');
      setModelId(filterModel[0]?.id);
    };

  

  return (
    <>
      <Loader />
      <Container>
        <main className="flex h-[calc(90vh)] mx-4 flex-col items-center relative">
          {/* <button
              onClick={() => router.push("/generate")}
              className="flex ml-3 md:ml-10 items-center justify-center w-10 h-10 rounded-full bg-indigo-600 text-white shadow-md hover:bg-indigo-700 transition ease-in-out duration-200 absolute top-20 left-0 md:-left-12 md:top-20"
            >
              <ArrowLeft className="w-5 h-5" />
            </button> */}
          <ChatLayout
            chatId=""
            setSelectedModel={setSelectedModel}
            onImageUrlChange={handleImageUrlChange}
            messages={messages}
            generateType="both"
            input={input}
            handleInputChange={handleInputChange}
            handleSubmit={onSubmit}
            isLoading={isLoading}
            loadingSubmit={loadingSubmit}
            selectedModel={selectedModel}
            error={error}
            sendData={handleChildData}
            stop={handleStop}
            navCollapsedSize={10}
            defaultLayout={[30, 160]}
            formRef={formRef}
            setMessages={setMessages}
            setInput={setInput}
          />
        </main>
      </Container>
    </>
  );
};

export default Chatgpt;
