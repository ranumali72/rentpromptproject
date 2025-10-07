'use client'
import * as React from "react";

import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { ChevronDownIcon, ChevronUpIcon } from "lucide-react";
import { useRef } from "react";

export interface UpdatedTextAreaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

const UpdatedTextArea = React.forwardRef<HTMLTextAreaElement, UpdatedTextAreaProps>(
  ({ className, value, onChange, ...props }, ref) => {
    const [isExpanded, setIsExpanded] = React.useState(true);
    const [shouldShowToggle, setShouldShowToggle] = React.useState(false);

    const textareaRef = useRef<HTMLTextAreaElement | null>(null);

    const defaultLineHeight = 24;
    const paddingVertical = 20;
    const minHeight = `${defaultLineHeight + paddingVertical}px`;

    const checkOverflow = () => {
      if (textareaRef.current) {
        const { scrollHeight } = textareaRef.current;
        setShouldShowToggle(scrollHeight > parseInt(minHeight));
      }
    };

    const adjustHeight = () => {
      if (textareaRef.current) {
        if (isExpanded) {
          textareaRef.current.style.height = "auto";
          textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
        } else {
          textareaRef.current.style.height = minHeight;
        }
      }
    };

    React.useEffect(() => {
      adjustHeight();
      checkOverflow();
    }, [value, isExpanded]);

    return (
      <motion.div
        className="relative p-[2px] rounded-lg transition duration-300 group/input"
      >
        <textarea
          className={cn(
            `relative flex w-full border-none shadow-input file:border-1 file:bg-muted-foreground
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
            minHeight: minHeight,
          }}
          ref={(el) => {
            textareaRef.current = el;
            if (typeof ref === "function") {
              ref(el);
            } else if (ref) {
              (
                ref as React.MutableRefObject<HTMLTextAreaElement | null>
              ).current = el;
            }
          }}
          value={value}
          onChange={(e) => {
            if (onChange) onChange(e);
            checkOverflow();
            adjustHeight();
          }}
          {...props}
        />

        {shouldShowToggle && (
          <button
            type="button"
            onClick={() => {
              setIsExpanded((prev) => !prev);
              adjustHeight();
            }}
            className="absolute bottom-2 right-2 flex items-center bg-slate-300 text-black font-bold rounded-sm"
          >
            {isExpanded ? (
              <ChevronUpIcon className="w-4 h-4 font-bold" />
            ) : (
              <ChevronDownIcon className="w-4 h-4 font-bold" />
            )}
          </button>
        )}
      </motion.div>
    );
  }
);

UpdatedTextArea.displayName = "UpdatedTextArea";

export { UpdatedTextArea };
