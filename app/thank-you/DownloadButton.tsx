

'use client'
import { Icons } from '@/components/Icons';
// components/DownloadButton.jsx
import React, { useState } from 'react';
import { toast } from 'sonner';

const DownloadButton = ({ productFiles, product, userId}:any) => {
  const [loading, setLoading] = useState<boolean>(true);
  const downloadFile = (url, filename) => {

    fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/api2/downloadFile/${product.id}/${filename}/${userId}`)
      .then(response => response.blob())
      .then(blob => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        setLoading(false);
      })
      .catch(() => {toast('Failed to download file'), setLoading(false);});
  };

  if (loading)
    return (
      <div className="fixed flex inset-0 items-center justify-center bg-black/[0.2] p-2 backdrop-blur-md z-50 ">
        <Icons.logo className="w-[15%] md:w-[10%] lg:w-[5%] fill-white animate-pulse" />
      </div>
    );

  return (
    <div>
      <h2 className="text-lg font-bold text-gray-200">Download Files:</h2>
      <div className="mt-4 flex flex-wrap gap-4">
        {productFiles && (
          <button
            className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
            onClick={() => downloadFile(productFiles.url, productFiles.filename)}
          >
            Download File
          </button>
        )}
      </div>
    </div>
  );
};

export default DownloadButton;
