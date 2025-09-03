'use client'
import React, { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Send } from "lucide-react";

const BountyShareButton = () =>{

  const [copied, setCopied] = useState(false);
  const copyURLToClipboard = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      toast.message("URL copied")
      setTimeout(() => {
        setCopied(false);
      }, 500); 
    })
  };
  return (
   <> 
     <button 
      onClick={copyURLToClipboard}
      className="bg-card text-primary p-2 hover:bg-primary hover:text-primary-foreground rounded-lg transition-all duration-150"> 
      <Send size={20} />
      </button> 
   </>

  )
}

export default BountyShareButton