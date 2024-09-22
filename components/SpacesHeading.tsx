"use client";
import React, { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface HeadingProps {
  title: string;
  description: string;
  icon: any;
  iconColor?: string;
  bgColor?: string;
  component?: string;
}

export const SpacesHeading = ({
  title,
  description,
  icon: Icon,
  iconColor,
  bgColor,
  component,
}: HeadingProps) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [iframeHeight, setIframeHeight] = useState(0);

  useEffect(() => {
    const observer = new MutationObserver((mutations) => {
      if (
        mutations.some(
          (m) => m.target === iframeRef.current?.contentDocument?.body
        )
      ) {
        setIframeHeight(
          iframeRef.current?.contentDocument?.body.scrollHeight || 1200
        );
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

  useEffect(() => {
    const intervalId = setInterval(() => {
      if (iframeRef.current) {
        try {
          const newHeight =
            iframeRef.current.contentWindow.document.body.scrollHeight;
          setIframeHeight(newHeight);
        } catch (error) {
          console.error("Cannot access iframe content:", error);
        }
      }
    }, 1000); // Poll every second

    return () => {
      clearInterval(intervalId);
    };
  }, []);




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
      <div className="px-4 pt-4 lg:px-8 flex items-center gap-x-3 mb-8">
        <div className={cn("p-2 w-fit rounded-md", bgColor)}>
          <Icon className={cn("w-10 h-10", iconColor)} />
        </div>
        <div>
          <h2 className="text-3xl font-bold">{title}</h2>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
      {component === "Shape" ? (
        <div
          className={cn(
            "h-[1200px]",
            iframeHeight > 0 && `h-[${iframeHeight}px]`
          )}
        >
          <iframe
            ref={iframeRef}
            src="https://hysts-shap-e.hf.space/?__theme=dark"
            className="container resize-y h-full space-iframe flex-grow overflow-hidden outline-none bg-transparent"
            scrolling="no"
          />
        </div>
      ) : component === "imgen" ? (
        <div className="h-screen">
          <iframe
            ref={iframeRef}
            src="https://google-sdxl.hf.space/?__theme=dark"
            className="container resize-y h-full space-iframe flex-grow overflow-hidden outline-none bg-transparent"
            scrolling="no"
          />
        </div>
      ) : component === "musicgen" ? (
        <div
          className={cn(
            "h-[1400px]",
            iframeHeight > 0 && `h-[${iframeHeight}px]`
          )}
        >
          <iframe
            ref={iframeRef}
            src="https://artificialguybr-stable-audio-open-zero.hf.space/?__theme=dark"
            className="container resize-y h-full space-iframe flex-grow overflow-hidden outline-none bg-transparent"
            scrolling="no"
          />
        </div>
      ) : (
        <div
          className={cn(
            "h-[1400px]",
            iframeHeight > 0 && `h-[${iframeHeight}px]`
          )}
        >
          <iframe
            ref={iframeRef}
            src="https://thudm-cogvideox.hf.space/?__theme=dark"
            className="container resize-y h-full space-iframe flex-grow overflow-hidden outline-none bg-transparent"
            scrolling="no"
          />
        </div>
      )}
    </>
  );
};
