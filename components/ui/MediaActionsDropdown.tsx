"use client"

import { Download, Share2, MoreVertical, ImagePlus } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./dropdown-menu"
import { useRef, useState } from "react"
import { SaveMediaButton } from "../SaveMediaButton";
import { track } from "@/lib/analytics";

export function MediaActionsDropdown({
  output,
  mediaType,
  sourceType,
  sourceName,
  modelName,
  user,
  onDownload,
  onShare,
  onUseAsInput,
}: {
  output: string
  mediaType: "image" | "video"| "audio";
  sourceType: "model" | "ai-apps"
  modelName?: string
  sourceName?: string
  user?: any
 onDownload?: () => void
  onShare: () => void
  onUseAsInput?: () => void
})
{
  const [open, setOpen] = useState(false);
  const isSharingRef = useRef(false);

  const handleSuccessfulSave = () => {
    setOpen(false); // Close dropdown after save
  };

  const handleDownload = () => {
    track('OUTPUT_DOWNLOADED', { output_type: mediaType, source: sourceType, model_name: modelName });
    onDownload?.();
  };

  const handleShare = () => {
    // Guard against double-firing from event bubbling / Radix re-render
    if (isSharingRef.current) return;
    isSharingRef.current = true;
    setOpen(false);
    // Defer until the dropdown has fully closed so the system share sheet
    // is not confused by the still-open Radix portal overlay.
    track('OUTPUT_SHARED', { output_type: mediaType, source: sourceType, model_name: modelName });
    setTimeout(() => {
      onShare();
      // Reset guard after the share sheet has had time to open
      setTimeout(() => { isSharingRef.current = false; }, 1000);
    }, 80);
  };

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <div className="cursor-pointer p-2  hover:bg-primary hover:bg-primary/80 rounded-full shadow-md">
          <MoreVertical className="h-4 w-4" />
        </div>
      </DropdownMenuTrigger>
      <DropdownMenuContent 
        className="w-40"
        align="end" // This makes it align to the right edge
        sideOffset={5} // Optional: adds small spacing from trigger
      >
        <DropdownMenuItem onClick={handleDownload} className="cursor-pointer">
          <Download className="mr-2 h-4 w-4" />
          <span>Download</span>
        </DropdownMenuItem>
        <DropdownMenuItem
          className="cursor-pointer"
          onSelect={(e) => {
            e.preventDefault(); // prevent Radix auto-close racing with our manual close
            handleShare();
          }}
        >
          <Share2 className="mr-2 h-4 w-4" />
          <span>Share</span>
        </DropdownMenuItem>
        {/* Save requires an account — only show when the user is logged in */}
        {user && (
          <SaveMediaButton
            output={output}
            mediaType={mediaType}
            sourceType={sourceType}
            modelName={modelName}
            user={user}
            asDropdownItem
            onSuccessfulSave={handleSuccessfulSave}
          />
        )}
        {mediaType === "image" && onUseAsInput && (
          <DropdownMenuItem onClick={onUseAsInput} className="cursor-pointer">
            <ImagePlus className="mr-2 h-4 w-4" />
            <span>Image as an input</span>
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}