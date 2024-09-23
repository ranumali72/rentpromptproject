"use client";

import * as z from "zod";
import { Box } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import React from "react";
import { formSchema } from "./constants";
import { Form, FormControl, FormField, FormItem } from "@/components/ui/form";
import { SpacesHeading } from "@/components/SpacesHeading";
import Loader from "@/components/Loader";

const Shape = () => {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      prompt: "",
    },
  });

  const isLoading = form.formState.isSubmitting;

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    console.log("sumitted");
  };

  return (
    <>
      <Loader />
      <div className="form">
        <Form {...form}>
          <SpacesHeading
            title="OpenAI shap-e"
            description="Our most advanced 3D generating model."
            icon={Box}
            iconColor="text-violet-500"
          />
          <div className="h-screen">
            <iframe
              src="https://hysts-shap-e.hf.space/?__theme=dark"
              className="container h-full space-iframe flex-grow overflow-hidden px-8 outline-none bg-transparent"
              scrolling="no"
            ></iframe>
          </div>
        </Form>
      </div>
    </>
  );
};

export default Shape;
