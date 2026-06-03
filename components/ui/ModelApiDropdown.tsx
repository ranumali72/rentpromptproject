"use client";

import React, { useState, useRef, useEffect } from "react";
import { toast } from "sonner";
import { ChevronDown, Code, BookOpen } from "lucide-react";
import Link from "next/link";
import { useAuthGuard } from "@/app/hooks/use-auth-guard";
import { useRouter } from "next/navigation";

interface ModelApiDropdownProps {
  modelName: string;
}

const getCodeForModel = (modelName: string, lang: string) => {
  const url = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL || 'https://payload.rentprompts.com'}/api/v1/run`;
  
  if (lang === "curl") {
    return `# Get your API key from https://rentprompts.com/profile
curl -X POST "${url}" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: users API-Key YOUR_API_KEY_HERE" \\
  -d '{
    "model": "${modelName}",
    "prompt": "Enter your prompt here.",
    "settings": {
        "temperature": 0.7
    }
  }'`;
  }
  
  if (lang === "python") {
    return `# Get your API key from https://rentprompts.com/profile
import requests
import json

url = "${url}"
api_key = "YOUR_API_KEY_HERE"

payload = {
    "model": "${modelName}",
    "prompt": "Enter your prompt here.",
    "settings": {
        "temperature": 0.7
    }
}

headers = {
    "Content-Type": "application/json",
    "Authorization": f"users API-Key {api_key}"
}

response = requests.post(url, headers=headers, json=payload)
print(response.json())`;
  }
  
  if (lang === "nodejs") {
    return `// Get your API key from https://rentprompts.com/profile
const url = "${url}";
const apiKey = "YOUR_API_KEY_HERE";

async function runAI() {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": \`users API-Key \${apiKey}\`
    },
    body: JSON.stringify({
      model: "${modelName}",
      prompt: "Enter your prompt here.",
      settings: {
        temperature: 0.7
      }
    })
  });

  const data = await response.json();
  console.log(data);
}

runAI();`;
  }
  
  if (lang === "javascript") {
    return `// Get your API key from https://rentprompts.com/profile
const url = "${url}";
const apiKey = "YOUR_API_KEY_HERE";

fetch(url, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": \`users API-Key \${apiKey}\`
  },
  body: JSON.stringify({
    model: "${modelName}",
    prompt: "Enter your prompt here.",
    settings: {
      temperature: 0.7
    }
  })
})
.then(response => response.json())
.then(data => console.log(data))
.catch(error => console.error('Error:', error));`;
  }
  
  return "";
};

const ModelApiDropdown = ({ modelName }: ModelApiDropdownProps) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const { requireAuth } = useAuthGuard();
  const router = useRouter();

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const keyHandler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    document.addEventListener("keydown", keyHandler);
    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("keydown", keyHandler);
    };
  }, []);

  const copyCode = async (lang: string) => {
    const code = getCodeForModel(modelName, lang);
    try {
      await navigator.clipboard.writeText(code);
      toast.success(`Code copied to clipboard!`);
    } catch {
      const el = document.createElement("textarea");
      el.value = code;
      el.style.position = "fixed";
      el.style.opacity = "0";
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      toast.success("Code copied!");
    }
    setOpen(false);
  };

  return (
    <div className="relative w-full" ref={containerRef}>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label="Run with API"
        className="flex w-full items-center justify-between px-5 py-2 text-[13px] font-semibold rounded-xl border border-border bg-background hover:bg-secondary/50 hover:text-foreground transition-all duration-300 shadow-sm whitespace-nowrap"
      >
        <span className="flex items-center gap-2">
           <Code className="h-4 w-4 text-primary" /> Run with API
        </span>
        <ChevronDown className="h-4 w-4 opacity-60" />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-full min-w-[200px] rounded-xl border border-border bg-popover shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 z-50 p-1.5 space-y-0.5">
          <div className="px-3 pb-2 pt-1 mb-1 border-b border-border/50">
            <p className="text-[10px] text-muted-foreground leading-snug">
              Get your API key from <button onClick={() => { if (requireAuth("signin")) router.push("/profile"); }} className="text-primary hover:underline font-medium">Account Settings</button>
            </p>
          </div>
          <button
            onClick={() => copyCode("curl")}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm text-muted-foreground hover:bg-accent hover:text-foreground transition-colors font-medium text-left"
          >
            <Code className="w-4 h-4 opacity-70" /> Copy cURL
          </button>
          <button
            onClick={() => copyCode("python")}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm text-muted-foreground hover:bg-accent hover:text-foreground transition-colors font-medium text-left"
          >
            <Code className="w-4 h-4 opacity-70" /> Copy Python
          </button>
          <button
            onClick={() => copyCode("nodejs")}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm text-muted-foreground hover:bg-accent hover:text-foreground transition-colors font-medium text-left"
          >
            <Code className="w-4 h-4 opacity-70" /> Copy Node.js
          </button>
          <button
            onClick={() => copyCode("javascript")}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm text-muted-foreground hover:bg-accent hover:text-foreground transition-colors font-medium text-left"
          >
            <Code className="w-4 h-4 opacity-70" /> Copy JavaScript
          </button>
          
          <div className="h-px bg-border my-1.5 mx-2" />
          
          <Link href="/apidocs" target="_blank" className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm text-muted-foreground hover:bg-accent hover:text-foreground transition-colors font-medium">
            <BookOpen className="w-4 h-4 opacity-70" /> API docs
          </Link>
        </div>
      )}
    </div>
  );
};

export default ModelApiDropdown;
