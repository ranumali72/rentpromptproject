'use client'
import * as React from "react";

import { cn } from "@/lib/utils";
import { useRef, useCallback, useEffect } from "react";

export interface UpdatedTextAreaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

const UpdatedTextArea = React.forwardRef<HTMLTextAreaElement, UpdatedTextAreaProps>(
  ({ className, value, onChange, ...props }, ref) => {
    const textareaRef = useRef<HTMLTextAreaElement | null>(null);

    const adjustHeight = useCallback(() => {
      if (!textareaRef.current) return;
      const element = textareaRef.current;
      element.style.height = "auto";
      element.style.height = `${element.scrollHeight}px`;
    }, []);

    useEffect(() => {
      adjustHeight();
    }, [adjustHeight, value]);

    return (
      <textarea
        className={cn(
          `flex w-full border-none shadow-input file:border-1 file:bg-muted-foreground
          file:text-sm file:font-medium placeholder:text-muted-foreground
          focus-visible:outline-none focus-visible:ring-[2px] focus-visible:ring-muted-foreground
          disabled:cursor-not-allowed disabled:opacity-50
          dark:shadow-[0px_0px_1px_1px_var(--neutral-700)]
          p-4 bg-white border border-slate-300 rounded-lg text-lg placeholder:text-base placeholder:opacity-70`,
          className
        )}
        style={{
          overflow: "hidden",
          resize: "none",
          minHeight: "48px",
        }}
        ref={(el) => {
          textareaRef.current = el;
          if (typeof ref === "function") {
            ref(el);
          } else if (ref) {
            (ref as React.MutableRefObject<HTMLTextAreaElement | null>).current = el;
          }
        }}
        value={value}
        onChange={(e) => {
          if (onChange) onChange(e);
          adjustHeight();
        }}
        {...props}
      />
    );
  }
);

UpdatedTextArea.displayName = "UpdatedTextArea";

export { UpdatedTextArea };
