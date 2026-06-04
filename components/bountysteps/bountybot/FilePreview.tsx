import React from 'react'
import Image from 'next/image'
import { X, FileText, File as FileIcon, Presentation, FileSpreadsheet, ExternalLink, Loader2 } from 'lucide-react'

interface FilePreviewProps {
  file: {
    filename: string
    url?: string
    loading?: boolean
    id?: number | string
  }
  onRemove?: () => void
  isUploading?: boolean
  variant?: 'input' | 'message-user' | 'message-bot'
}

export default function FilePreview({ file, onRemove, isUploading = false, variant = 'input' }: FilePreviewProps) {
  const isLoading = isUploading || file.loading
  const isMessage = variant.startsWith('message')
  const isUserMessage = variant === 'message-user'
  const hasUrl = !!file.url && !isLoading

  const ext = file.filename?.split('.').pop()?.toLowerCase() || ''

  const getFileStyle = (): { label: string; icon?: React.ReactNode; isImage?: boolean } => {
    switch (ext) {
      case 'pdf':
        return { label: 'PDF', isImage: true }
      case 'doc':
      case 'docx':
        return { label: 'DOC', icon: <FileText size={20} className="text-blue-300" /> }
      case 'ppt':
      case 'pptx':
        return { label: 'PPT', icon: <Presentation size={20} className="text-orange-400" /> }
      case 'xls':
      case 'xlsx':
        return { label: 'XLS', icon: <FileSpreadsheet size={20} className="text-emerald-400" /> }
      case 'txt':
        return { label: 'TXT', icon: <FileText size={20} className="text-muted-foreground" /> }
      default:
        return { label: 'FILE', icon: <FileIcon size={20} className="text-muted-foreground" /> }
    }
  }

  const fileStyle = getFileStyle()

  if (!isMessage) {
    return (
      <div className="mx-3 my-1 flex items-center gap-3 w-fit animate-in slide-in-from-bottom-2 fade-in duration-200">
        <div className="flex items-center justify-center rounded-lg h-9 w-9 overflow-hidden shrink-0 bg-accent p-1.5 shadow-sm">
          {isLoading ? (
            <Loader2 size={18} className="text-muted-foreground animate-spin" />
          ) : fileStyle.isImage ? (
            <div className="relative w-full h-full">
              <Image
                alt="pdf"
                src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/PDF-icon.svg.webp`}
                fill
                className="object-contain"
              />
            </div>
          ) : (
            <div className="flex w-full h-full items-center justify-center">
              {fileStyle.icon}
            </div>
          )}
        </div>

        <div className="flex flex-col overflow-hidden max-w-[200px]">
          <span className="text-sm font-medium truncate text-foreground">
            {file.filename || 'Uploading…'}
          </span>
          {isLoading ? (
            <span className="text-xs text-muted-foreground">Please wait…</span>
          ) : (
            <span className="text-xs text-muted-foreground">Ready to send</span>
          )}
        </div>

        {onRemove && (
          <button
            onClick={(e) => {
              e.stopPropagation()
              onRemove()
            }}
            disabled={isLoading}
            className={`p-1 rounded-full transition-colors ${
              isLoading
                ? 'opacity-50 cursor-not-allowed text-muted-foreground'
                : 'hover:bg-accent text-muted-foreground hover:text-foreground'
            }`}
            aria-label="Remove file"
          >
            <X size={14} />
          </button>
        )}
      </div>
    )
  }

  const chipContent = (
    <>
      <div
        className={`flex items-center justify-center rounded-lg h-10 w-10 overflow-hidden shrink-0 ${
          isUserMessage ? 'bg-white/15 p-2' : 'bg-background shadow-sm p-2 border border-border'
        }`}
      >
        {isLoading ? (
          <Loader2 size={18} className="text-muted-foreground animate-spin" />
        ) : fileStyle.isImage ? (
          <div className="relative w-full h-full">
            <Image
              alt="pdf"
              src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/PDF-icon.svg.webp`}
              fill
              className="object-contain"
            />
          </div>
        ) : (
          <div className="flex w-full h-full items-center justify-center">
            {fileStyle.icon}
          </div>
        )}
      </div>

      <div className="flex flex-col overflow-hidden min-w-0 flex-1">
        <span className="text-sm font-medium truncate text-foreground leading-tight">
          {file.filename || 'Uploading…'}
        </span>
        {isLoading ? (
          <span className="text-xs text-muted-foreground mt-0.5">Please wait…</span>
        ) : hasUrl ? (
          <span className={`text-xs mt-0.5 ${isUserMessage ? 'text-indigo-200/80' : 'text-primary'}`}>
            Open {fileStyle.label}
          </span>
        ) : (
          <span className="text-xs text-muted-foreground mt-0.5">{fileStyle.label} file</span>
        )}
      </div>

      {hasUrl && (
        <ExternalLink
          size={14}
          className={`shrink-0 ml-1 transition-opacity opacity-60 group-hover:opacity-100 ${
            isUserMessage ? 'text-indigo-200' : 'text-primary'
          }`}
        />
      )}
    </>
  )

  if (hasUrl) {
    return (
      <a
        href={file.url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => e.stopPropagation()}
        title={`Open ${file.filename} in a new tab`}
        className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 max-w-[280px] transition-all duration-150 cursor-pointer select-none ${
          isUserMessage
            ? 'bg-white/10 hover:bg-white/20 border border-white/15 hover:border-indigo-300/40 hover:shadow-[0_0_12px_rgba(99,102,241,0.25)]'
            : 'bg-accent hover:bg-accent/80 border border-border hover:border-primary/30'
        }`}
      >
        {chipContent}
      </a>
    )
  }

  return (
    <div
      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 max-w-[280px] ${
        isUserMessage
          ? 'bg-white/10 border border-white/10'
          : 'bg-accent border border-border'
      }`}
    >
      {chipContent}
    </div>
  )
}
