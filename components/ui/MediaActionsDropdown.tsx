"use client"

import { Download, Share2, MoreVertical } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./dropdown-menu"

import { SaveMediaButton } from "../SaveMediaButton";

export function MediaActionsDropdown({
  output,
  mediaType,
  sourceType,
  sourceName,
  user,
  onDownload,
  onShare,
}: {
  output: string
  mediaType: "image" | "video"
  sourceType: "model" | "ai-apps"
  sourceName?: string
  user?: any
 onDownload?: () => void
  onShare: () => void
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <div className="cursor-pointer p-2 bg-indigo-600 hover:bg-yellow-400 rounded-full shadow-md">
          <MoreVertical className="h-4 w-4" />
        </div>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-40">
       {onDownload && mediaType !== "video" && (
          <DropdownMenuItem onClick={onDownload} className="cursor-pointer">
            <Download className="mr-2 h-4 w-4" />
            <span>Download</span>
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onClick={onShare} className="cursor-pointer">
          <Share2 className="mr-2 h-4 w-4" />
          <span>Share</span>
        </DropdownMenuItem>
        <SaveMediaButton
          output={output}
          mediaType={mediaType}
          sourceType={sourceType}
          sourceName={sourceName}
          user={user}
          asDropdownItem
        />
      </DropdownMenuContent>
    </DropdownMenu>
  )
}