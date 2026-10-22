"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";
import { Upload, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface UploadFieldProps {
  /** Text shown when nothing is selected, e.g. "Add image". */
  label: string;
  /** Selected file name(s); replaces the label when set. */
  value?: string;
  accept?: string;
  multiple?: boolean;
  loading?: boolean;
  disabled?: boolean;
  error?: boolean;
  id?: string;
  className?: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

/**
 * Compact dashed-pill file input — the same field the AI app run form uses
 * ("Add image" / "Add video" / "Upload document"). Use it for plain file
 * inputs so uploads look identical across the platform.
 */
const UploadField = forwardRef<HTMLInputElement | null, UploadFieldProps>(
  ({ label, value, accept, multiple, loading, disabled, error, id, className, onChange }, ref) => {
    const inputRef = useRef<HTMLInputElement>(null);
    useImperativeHandle(ref, () => inputRef.current as HTMLInputElement);

    return (
      <>
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          onChange={onChange}
          className="hidden"
        />
        <button
          type="button"
          disabled={disabled || loading}
          onClick={() => inputRef.current?.click()}
          className={cn(
            "w-full flex items-center gap-2 px-3 py-2 rounded-xl border border-dashed bg-background text-xs text-white transition-all hover:border-primary/50 disabled:opacity-60 disabled:cursor-not-allowed",
            error ? "border-red-500" : "border-border",
            className,
          )}
        >
          {loading ? (
            <Loader2 className="w-3.5 h-3.5 shrink-0 animate-spin" />
          ) : (
            <Upload className="w-3.5 h-3.5 shrink-0 text-white" />
          )}
          <span className="truncate">{value || label}</span>
        </button>
      </>
    );
  },
);
UploadField.displayName = "UploadField";

export default UploadField;
