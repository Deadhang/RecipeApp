"use client"

import { ExternalLink } from "lucide-react"
import { getDriveEmbedUrl, getDriveViewUrl } from "@/lib/drive-utils"

interface PdfViewerProps {
  fileId: string
}

export function PdfViewer({ fileId }: PdfViewerProps) {
  const embedUrl = getDriveEmbedUrl(fileId)
  const viewUrl = getDriveViewUrl(fileId)

  return (
    <div className="space-y-2">
      <div className="relative w-full overflow-hidden rounded-lg border bg-muted" style={{ paddingBottom: "75%" }}>
        <iframe
          src={embedUrl}
          className="absolute inset-0 h-full w-full"
          allow="autoplay"
          title="Recipe PDF"
        />
      </div>
      <a
        href={viewUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ExternalLink className="h-3.5 w-3.5" />
        Open in Google Drive
      </a>
    </div>
  )
}
