"use client";

import * as z from "zod";
import { useState, useEffect } from 'react';
import axios from "axios";
import { MessageSquare } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import React from 'react'
import { useRouter } from "next/navigation";

import { formSchema } from "./constants";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { SpacesHeading } from "@/components/SpacesHeading";
import { ChatCompletionMessage, ChatCompletionUserMessageParam } from "openai/resources/index.mjs";
import Loader from "@/components/Loader";


const Chatgpt = () => {
    const router = useRouter();
    const [messages, setMessages] = useState<ChatCompletionMessage[]>([]);

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
          prompt: ""
        }
      })

    const isLoading = form.formState.isSubmitting;
    
    const onSubmit = async (values: z.infer<typeof formSchema>) => {
      try {
        const userMessage: ChatCompletionUserMessageParam = { role: "user", content: values.prompt };
        const newMessages = [...messages, userMessage];
        
        const response = await axios.post('/api/llms/chatgpt', { messages: newMessages });
        setMessages((current) => [...current, userMessage, response.data]);
        console.log(messages)

        form.reset();
      } catch (error: any) {
        console.log(error);
          //toast.error("Something went wrong.");
        }
        finally {
        router.refresh();
      }
    }
  return (
    <>
    <Loader />
     <div className='form'>
        <Form {...form}>
            <SpacesHeading
                title="OpenAI ChatGPT"
                description="Our most advanced ChatGPT model."
                icon={MessageSquare}
                iconColor="text-violet-500"
            />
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
          {/* {isLoading && (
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
          </div> */}
        </div>
    </>
  )
}


export default Chatgpt