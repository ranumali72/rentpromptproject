"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Input } from "../input";
import { Copy, Loader2, Key } from "lucide-react";
import { Label } from "../label";

const ApiKeyFetch = () => {
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [isApiEnabled, setIsApiEnabled] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isEnableLoading, setIsEnableLoading] = useState(false);
  const [isDisableLoading, setIsDisableLoading] = useState(false);
  const [isGenerateLoading, setIsGenerateLoading] = useState(false);

  const fetchApiKey = async () => {
    try {
      // Direct API call, no proxy needed
      const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/getApiKey`, {method: 'GET', credentials: 'include'});
      
      // Handle non-JSON responses (like 404/500 HTML pages) gracefully
      if (!response.ok) {
         try {
             const errorData = await response.json();
             throw new Error(errorData.error || "Failed to fetch API key");
         } catch (e) {
             throw new Error(`Failed to fetch API key: ${response.statusText}`);
         }
      }

      const data = await response.json();

      // Determine if API key is enabled based on the response type
      if (data.message === "API key is not enabled") {
        setIsApiEnabled(false);
        setApiKey(null);
      } else {
        setIsApiEnabled(true);
        setApiKey(data);
      }
    } catch (err: any) {
      // toast.error(err.message || "Error fetching API key");
      console.error("Error fetching API key:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const enableApiKey = async () => {
    try {
      if (isApiEnabled) {
        toast.error("API key is already enabled");
        return;
      }
      setIsEnableLoading(true);
      const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/enableApikey`, {method: 'POST', credentials: 'include'});
      if (!response.ok) throw new Error("Failed to enable API key");

      const data = await response.json();
      setApiKey(data || null);
      setIsApiEnabled(true);
      toast.success("API Key enabled successfully");
    } catch (err: any) {
      toast.error(err.message || "Error enabling API key");
    } finally {
      setIsEnableLoading(false);
    }
  };

  const disableApiKey = async () => {
    try {
      setIsDisableLoading(true);
      const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/disableApikey`, {method: 'POST', credentials: 'include'});
      if (!response.ok) throw new Error("Failed to disable API key");

      setIsApiEnabled(false);
      setApiKey(null);
      toast.success("API Key disabled successfully");
    } catch (err: any) {
      toast.error(err.message || "Error disabling API key");
    } finally {
      setIsDisableLoading(false);
    }
  };

  const generateNewApiKey = async () => {
    try {
      setIsGenerateLoading(true);
      const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/newApiKey`, {method: 'POST', credentials: 'include'});
      if (!response.ok) throw new Error("Failed to generate a new API key");

      const data = await response.json();
      setApiKey(data || null);
      toast.success("New API Key generated successfully");
    } catch (err: any) {
      toast.error(err.message || "Error generating new API key");
    } finally {
      setIsGenerateLoading(false);
    }
  };

  const copyApiKey = async () => {
    if (!apiKey) {
      toast.error("No API key to copy");
      return;
    }
    try {
      await navigator.clipboard.writeText(apiKey);
      toast.success("API key copied to clipboard");
    } catch (err: any) {
      toast.error("Failed to copy API key");
    }
  };

  useEffect(() => {
    fetchApiKey();
  }, []);

  if (isLoading) {
    return <div className="text-center mt-4 text-gray-500">Loading API Key...</div>;
  }

  return (
    <div className="w-full">
      {isApiEnabled ? (
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 w-full">
          {/* Left section: Key icon and masked value */}
          <div className="flex items-center gap-3.5 w-full md:w-auto">
            <div className="w-11 h-11 rounded-xl bg-white/[0.04] border border-white/[0.04] flex items-center justify-center text-white shrink-0 shadow-lg">
              <svg className="w-[22px] h-[22px] text-white" fill="currentColor" viewBox="0 0 16 16">
                <path d="M0 8a4 4 0 0 1 7.465-2H14a.5.5 0 0 1 .354.146l1.5 1.5a.5.5 0 0 1 0 .708l-1.5 1.5a.5.5 0 0 1-.708 0L13 9.207l-.646.647a.5.5 0 0 1-.708 0L11 9.207l-.646.647a.5.5 0 0 1-.708 0L9 9.207l-.646.647A.5.5 0 0 1 8 10h-.535A4 4 0 0 1 0 8m4-3a3 3 0 1 0 2.712 4.285A.5.5 0 0 1 7.163 9h.63l.853-.854a.5.5 0 0 1 .708 0l.646.647.646-.647a.5.5 0 0 1 .708 0l.646.647.646-.647a.5.5 0 0 1 .708 0l.646.647.793-.793-1-1h-6.63a.5.5 0 0 1-.451-.285A3 3 0 0 0 4 5"/>
                <circle cx="4" cy="8" r="1.1" />
              </svg>
            </div>
            
            <div className="flex flex-col">
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                API Key
              </span>
              <span className="text-sm font-mono text-white tracking-wider select-all select-none">
                {apiKey ? `${apiKey.substring(0, 12)}................${apiKey.substring(apiKey.length - 4)}` : "rp_live_••••••••••••••••••••••••••••"}
              </span>
            </div>
          </div>

          {/* Right section: Copy and Action buttons */}
          <div className="flex items-center gap-2.5 ml-auto md:ml-0 shrink-0 w-full md:w-auto justify-end">
            <button
              onClick={copyApiKey}
              className="text-xs font-semibold bg-white/[0.03] hover:bg-white/[0.07] text-slate-200 border border-white/[0.08] hover:border-white/[0.15] px-3.5 py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all shadow-sm active:scale-95 cursor-pointer"
              title="Copy API Key"
            >
              <Copy className="w-3.5 h-3.5 text-slate-400" />
              <span>Copy</span>
            </button>

            <button
              onClick={generateNewApiKey}
              disabled={isGenerateLoading || isDisableLoading}
              className="text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-2 rounded-lg flex items-center justify-center transition-all disabled:opacity-50 active:scale-95 shadow-md shadow-indigo-500/10 cursor-pointer"
            >
              {isGenerateLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                "Generate New"
              )}
            </button>

            <button
              onClick={disableApiKey}
              disabled={isDisableLoading || isGenerateLoading}
              className="text-xs font-semibold bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 px-3.5 py-2 rounded-lg flex items-center justify-center transition-all disabled:opacity-50 active:scale-95 cursor-pointer"
            >
              {isDisableLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                "Disable Key"
              )}
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 w-full">
          <div className="flex items-center gap-3.5 w-full md:w-auto">
            <div className="w-11 h-11 rounded-xl bg-white/[0.04] border border-white/[0.04] flex items-center justify-center text-white shrink-0 shadow-lg">
              <svg className="w-[22px] h-[22px] text-white/60" fill="currentColor" viewBox="0 0 16 16">
                <path d="M0 8a4 4 0 0 1 7.465-2H14a.5.5 0 0 1 .354.146l1.5 1.5a.5.5 0 0 1 0 .708l-1.5 1.5a.5.5 0 0 1-.708 0L13 9.207l-.646.647a.5.5 0 0 1-.708 0L11 9.207l-.646.647a.5.5 0 0 1-.708 0L9 9.207l-.646.647A.5.5 0 0 1 8 10h-.535A4 4 0 0 1 0 8m4-3a3 3 0 1 0 2.712 4.285A.5.5 0 0 1 7.163 9h.63l.853-.854a.5.5 0 0 1 .708 0l.646.647.646-.647a.5.5 0 0 1 .708 0l.646.647.646-.647a.5.5 0 0 1 .708 0l.646.647.793-.793-1-1h-6.63a.5.5 0 0 1-.451-.285A3 3 0 0 0 4 5"/>
                <circle cx="4" cy="8" r="1.1" />
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                API Key
              </span>
              <span className="text-xs md:text-sm font-medium text-slate-400">
                Generate your API key to access RentPrompts services programmatically
              </span>
            </div>
          </div>
          
          <button
            onClick={enableApiKey}
            disabled={isEnableLoading}
            className="text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center justify-center transition-all disabled:opacity-50 active:scale-95 shadow-md shadow-indigo-500/10 cursor-pointer w-full md:w-auto shrink-0"
          >
            {isEnableLoading ? (
              <span className="flex items-center gap-1">
                Enabling <Loader2 className="h-3.5 w-3.5 animate-spin" />
              </span>
            ) : (
              "Generate API Key"
            )}
          </button>
        </div>
      )}
    </div>
  );
};

export default ApiKeyFetch;
