"use client";

import { VideoIcon} from "lucide-react";
import React, { useEffect, useRef, useState } from 'react'
import { SpacesHeading } from "@/components/SpacesHeading";
import Container from "@/components/ui/container";
import Loader from "@/components/Loader";
import { cn } from "@/lib/utils";

const Video = () =>  {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [iframeHeight, setIframeHeight] = useState(0);
  useEffect(() => {
    const observer = new MutationObserver((mutations) => {
      if (mutations.some(m => m.target === iframeRef.current?.contentDocument?.body)) {
        setIframeHeight(iframeRef.current?.contentDocument?.body.scrollHeight || 1400);
      }
    });
    if (iframeRef.current) {
      const targetNode = iframeRef.current.contentDocument?.body;
      if (targetNode) {
        observer.observe(targetNode, { childList: true, subtree: true });
      }
    }
    return () => observer.disconnect();
  }, []);
  return (
    <>
      <Loader />
      <Container>
        <div className="flex md:mt-16  flex-col w-11/12 mx-auto">
          <SpacesHeading
            title="CogVideoX-2B"
            description="Our most advanced video generating model."
            icon={VideoIcon}
            iconColor="text-yellow-500"
          />
          {/* Dynamically update height using cn */}
          <div className={cn('h-[1400px]', iframeHeight > 0 && `h-[${iframeHeight}px]`)}> 
            <iframe
              ref={iframeRef}
              src="https://thudm-cogvideox.hf.space/?__theme=dark"
              className="container resize-y h-full space-iframe flex-grow overflow-hidden outline-none bg-transparent"
              scrolling="no"
            />
          </div>
        </div>
      </Container>
    </>
  );
};

export default Video