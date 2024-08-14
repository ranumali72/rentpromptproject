"use client";

import * as z from "zod";
//import { useState, useEffect } from 'react';
import { ImageIcon} from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import React, { useState, useEffect, useRef } from 'react';

import { formSchema } from "./constants";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { SpacesHeading } from "@/components/SpacesHeading";
import Container from "@/components/ui/container";
import Loader from "@/components/Loader";


const Imgen = () => {

  const [iframeHeight, setIframeHeight] = useState(0);
  const iframeRef = useRef(null);

  useEffect(() => {
    const intervalId = setInterval(() => {
      if (iframeRef.current) {
        try {
          const newHeight = iframeRef.current.contentWindow.document.body.scrollHeight;
          setIframeHeight(newHeight);
        } catch (error) {
          console.error('Cannot access iframe content:', error);
        }
      }
    }, 1000); // Poll every second

    return () => {
      clearInterval(intervalId);
    };
  }, []);

  const handleMouseDown = (e) => {
    const startY = e.clientY;
    const startHeight = iframeHeight;

    const handleMouseMove = (e) => {
      const newHeight = startHeight + (e.clientY - startY);
      setIframeHeight(newHeight);
    };

    const handleMouseUp = () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };




  return (
    <>
    <Loader />
    <Container>
    <div className="flex md:mt-16  flex-col w-11/12 mx-auto">
            <SpacesHeading
                title="FLUX.1-schnell"
                description="Our most advanced image generating model."
                icon={ImageIcon}
                iconColor="text-green-500"
            />
            <div className="h-screen">
            <iframe
              ref={iframeRef}
              src=" https://nymbo-flux-1-schnell.hf.space/?__theme=dark"
              className="container resize-y h-full space-iframe flex-grow overflow-hidden outline-none bg-transparent" 
              scrolling="no"
            /> 
            </div> 
    </div>
    </Container>  
    </>
  )
}


export default Imgen