"use client";

import * as z from "zod";
import axios from "axios";
import { ArrowLeft, MessageSquare } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Message, useChat } from "ai/react";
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

  // useEffect(() => {
  //   if (env === "production") {
  //     const newOllama = new ChatOllama({
  //       baseUrl: process.env.NEXT_PUBLIC_OLLAMA_URL || "http://localhost:11434",
  //       model: selectedModel,
  //     });
  //     setOllama(newOllama);
  //   }

  //   if (!localStorage.getItem("ollama_user")) {
  //     setOpen(true);
  //   }
  // }, [selectedModel]);

  const addMessage = (Message: any) => {
    messages.push(Message);
    window.dispatchEvent(new Event("storage"));
    setMessages([...messages]);
  };
  const handleImageUrlChange = (url: string) => {
    // console.log("url", url);
    setBase64Image(url); // Capture the image URL when it's updated in  chat component
  };

  // Function to handle chatting with Ollama in production (client side)
  const handleSubmitProduction = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    addMessage({ role: "user", content: input, id: chatId });
    setInput("");

    // if (ollama) {
    //   try {
    //     const parser = new BytesOutputParser();

    //     const stream = await ollama
    //       .pipe(parser)
    //       .stream(
    //         (messages as Message[]).map((m) =>
    //           m.role == "user"
    //             ? new HumanMessage(m.content)
    //             : new AIMessage(m.content)
    //         )
    //       );

    //     const decoder = new TextDecoder();

    //     let responseMessage = "";
    //     for await (const chunk of stream) {
    //       const decodedChunk = decoder.decode(chunk);
    //       responseMessage += decodedChunk;
    //       setLoadingSubmit(false);
    //       setMessages([
    //         ...messages,
    //         { role: "assistant", content: responseMessage, id: chatId },
    //       ]);
    //     }
    //     addMessage({ role: "assistant", content: responseMessage, id: chatId });
    //     setMessages([...messages]);

    //     localStorage.setItem(`chat_${chatId}`, JSON.stringify(messages));
    //     // Trigger the storage event to update the sidebar component
    //     window.dispatchEvent(new Event("storage"));
    //   } catch (error) {
    //     toast.error("An error occurred. Please try again.");
    //     setLoadingSubmit(false);
    //   }
    // }
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoadingSubmit(true);
    // console.log("submitting", e);
    // Add user's message to the chat
    addMessage({ role: "user", content: input, id: `user-${Date.now()}` });
    setInput(""); // Clear input field after submission

    abortControllerRef.current = new AbortController();
    const { signal } = abortControllerRef.current;

    try {
      // Send the input and the base64 image to the API endpoint

      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/runModel/${selectedModel}`,
        {
          obj: { prompt: input },
          url: base64Image,
        },
        { signal }
      );
      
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
      
      if(data.status === "success"){
        toast.success("Credits has been deducted for this run")
      }

      if (response.status === 200) {
        const { output } = response.data;

        // Add assistant's response to the chat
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
    // setMessages([...messages]);

    // // Prepare the options object with additional body data, to pass the model.
    // const requestOptions: ChatRequestOptions = {
    //   options: {
    //     body: {
    //       selectedModel: selectedModel,
    //     },
    //   },
    // };

    // if (env === "production") {
    //   handleSubmitProduction(e);
    // } else {
    //   // Call the handleSubmit function with the options
    //   handleSubmit(e, requestOptions);
    // }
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

  // const onSubmit = async (values: z.infer<typeof formSchema>) => {
  //   try {
  //     const userMessage: ChatCompletionUserMessageParam = { role: "user", content: values.prompt };
  //     const newMessages = [...messages, userMessage];

  //     const response = await axios.post('/api/llms/chatgpt', { messages: newMessages });
  //     setMessages((current) => [...current, userMessage, response.data]);
  //     console.log(messages)

  //     form.reset();
  //   } catch (error: any) {
  //     console.log(error);
  //       //toast.error("Something went wrong.");
  //     }
  //     finally {
  //     router.refresh();
  //   }
  // }
  return (
    <>
      <Loader />
      <Container>
        {/* <div className='form'>
        <Form {...form}>            
            <form 
              onSubmit={form.handleSubmit(onSubmit)} 
              className="
                rounded-lg 
                border 
                w-full 
                p-4 
                px-3 
                md:px-6 
                focus-within:shadow-sm
                grid
                grid-cols-12
                gap-2
              "
            >
                <FormField
                    name="prompt"
                    render={({ field }) => (
                        <FormItem className="col-span-12 lg:col-span-10">
                            <FormControl className="m-0 p-0">
                                <Input
                                    className="border-2 border-gray-200 px-2 focus-visible:ring-0 focus-visible:ring-transparent"
                                    disabled={isLoading} 
                                    placeholder="Create tabular structure of given data" 
                                {...field}
                                />
                            </FormControl>
                        </FormItem>
                    )}
                />
              <Button className="col-span-12 lg:col-span-2 w-full" type="submit" disabled={isLoading} size="icon">
                Generate
              </Button>
            </form>
        </Form>
         <div className="px-12 space-y-2 mt-4">
          <div className="flex flex-col-reverse gap-y-4">
          {messages.map((message) => (
            <div key={message.content}>
              {message.content}
            </div>
            ))}  
          </div>        
        </div> 
          {isLoading && (
            <div className="p-8 rounded-lg w-full flex items-center justify-center bg-muted">
              <Loader />
            </div>
          )}
          {messages.length === 0 && !isLoading && (
            <Empty label="No conversation started." />
          )}
          <div className="flex flex-col-reverse gap-y-4">
            {messages.map((message) => (
              <div 
                key={message.content} 
                className={cn(
                  "p-8 w-full flex items-start gap-x-8 rounded-lg",
                  message.role === "user" ? "bg-white border border-black/10" : "bg-muted",
                )}
              >
                {message.role === "user" ? <UserAvatar /> : <BotAvatar />}
                <p className="text-sm">
                  {message.content}
                </p>
              </div>
            ))}
          </div>
        </div> */}
        <div className="flex justify-start mt-8">
            <button
              onClick={() => router.push("/generate")}
              className="flex ml-3 md:ml-10 items-center justify-center w-10 h-10 rounded-full bg-indigo-600 text-white shadow-md hover:bg-indigo-700 transition ease-in-out duration-200"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          </div>
        <main className="flex h-[calc(90vh)] mx-4 flex-col items-center">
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
            selectedModel=""
            error={error}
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
