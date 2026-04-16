"use client";
import React, { useState } from "react";
import { toast } from "sonner";
import { Download, Loader2 } from "lucide-react";

const DownloadButton = ({ productFiles, product, userId, type }: any) => {
  const [loading, setLoading] = useState<boolean>(false);

  const downloadFile = async (url: string, filename: string) => {
    if (loading) return;
    setLoading(true);

    try {
      const searchParams = new URLSearchParams(window.location.search);
      const orderId = searchParams.get("orderId");
      
      const effectiveUserId = userId || "guest";
      let downloadUrl = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/downloadFile/${type}/${product.id}/${filename}/${effectiveUserId}`;
      
      if (orderId) {
        downloadUrl += `?orderId=${orderId}`;
      }

      const response = await fetch(downloadUrl);

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.style.display = "none";
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success("Download Successfully");
      setLoading(false);
    } catch (error) {
      toast.error("Failed to download file");
    } finally {
      setLoading(false);
    }
  };

  return (
    
     <>
      <div className="mt-4 flex flex-wrap gap-4">
        {productFiles && (
          <button
            className=" px-6 py-2 rounded-lg font-medium transition-colors bg-[hsl(var(--primary))] hover:bg-[hsl(var(--primary)/0.85)] text-[hsl(var(--primary-foreground))] font-bold py-2 px-4 rounded flex items-center gap-2 transition-colors duration-200"
            onClick={() =>
              downloadFile(productFiles.url, productFiles.filename)
            }
            disabled={loading}
          >
            <Download />
            {loading ? (
              <span className="flex items-center">
                Downloading <Loader2 className="w-5 h-5 ml-2 spin-animation" />
              </span>
            ) : (
              "Download File"
            )}
          </button>
        )}
      </div>
    </>
  );
};

export default DownloadButton;
