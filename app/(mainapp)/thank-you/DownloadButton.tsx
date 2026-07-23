"use client";
import React, { useState } from "react";
import { toast } from "sonner";
import { Download, Loader2 } from "lucide-react";

const DownloadButton = ({ productFiles, product, userId, type }: any) => {
  const [loading, setLoading] = useState<boolean>(false);

  const downloadFile = async (url: string, filename: string) => {
    if (loading) return;
    // The secure download URL is built from `filename`; without it the request
    // resolves to `/downloadFile/.../undefined/...` and 404s. Fail clearly.
    if (!filename) {
      toast.error("This purchase has no downloadable file available.");
      return;
    }
    setLoading(true);

    try {
      const searchParams = new URLSearchParams(window.location.search);
      const orderId = searchParams.get("orderId");

      const effectiveUserId = userId || "guest";
      // Encode the filename path segment. The backend does decodeURIComponent on
      // it, so a raw name containing spaces/special chars (uniqueFilename keeps
      // the original base name, e.g. "my report_ab12.zip") would otherwise
      // resolve to the wrong S3 key and 404.
      let downloadUrl = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/downloadFile/${type}/${product.id}/${encodeURIComponent(filename)}/${effectiveUserId}`;

      if (orderId) {
        downloadUrl += `?orderId=${encodeURIComponent(orderId)}`;
      }

      // The backend now checks req.user against the :userId in this URL
      // (closes an impersonation IDOR) — credentials must be sent explicitly
      // since this is a cross-origin request (frontend origin != Payload
      // server origin), or the session cookie never reaches the backend and
      // every download 403s, including the legitimate owner's.
      const response = await fetch(downloadUrl, { credentials: "include" });

      // The proxy returns JSON errors (401/403/404/500). Without this guard the
      // error body was blobbed and "downloaded" as a file while a success toast
      // was still shown — masking every real failure.
      if (!response.ok) {
        let message = "Failed to download file.";
        if (response.status === 404) {
          message = "This file is no longer available. Please contact support.";
        } else if (response.status === 401 || response.status === 403) {
          message = "You don't have access to this file.";
        } else {
          try {
            const err = await response.json();
            message = err?.error || err?.message || message;
          } catch {
            /* non-JSON error body — keep the generic message */
          }
        }
        toast.error(message);
        return;
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.style.display = "none";
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast.success("Download started");
    } catch (error) {
      toast.error("Failed to download file");
    } finally {
      setLoading(false);
    }
  };

  if (!productFiles) return null;

  return (
    <button
      className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-primary to-violet-600 px-6 py-3 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition-all duration-300 hover:shadow-xl hover:shadow-primary/30 disabled:cursor-not-allowed disabled:opacity-60"
      onClick={() => downloadFile(productFiles.url, productFiles.filename)}
      disabled={loading}
    >
      {/* sheen sweep on hover */}
      <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
      {loading ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Preparing your download…</span>
        </>
      ) : (
        <>
          <Download className="h-4 w-4" />
          <span>Download your asset</span>
        </>
      )}
    </button>
  );
};

export default DownloadButton;
