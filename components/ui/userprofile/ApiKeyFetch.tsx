"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Input } from "../input";
import { Copy, Loader2 } from "lucide-react";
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
      const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/enableApikey`, {method: 'GET', credentials: 'include'});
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
      const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/disableApikey`, {method: 'GET', credentials: 'include'});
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
      const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/newApiKey`, {method: 'GET', credentials: 'include'});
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
    <div className="py-2 w-fit mx-auto">
      {isApiEnabled ? (
        <div>
          <div className="mb-2 w-full flex flex-wrap md:flex-nowrap gap-2 items-center justify-between md:justify-start">
            <Label htmlFor="apiKey" className="whitespace-nowrap text-white mb-1 md:mb-0 order-1">API Key:</Label>
            
            <div className="flex gap-2 shrink-0 mt-0 md:mt-0 order-2 md:order-3">
               <button
                 onClick={generateNewApiKey}
                 disabled={isGenerateLoading || isDisableLoading}
                 className="text-xs font-medium bg-green-600 hover:bg-green-700 text-white px-2 md:px-3 py-0 md:py-2 rounded-md flex items-center justify-center transition-colors disabled:opacity-50 whitespace-nowrap"
               >
                 {isGenerateLoading ? (
                   <Loader2 className="h-4 w-4 animate-spin" />
                 ) : (
                   "Generate New"
                 )}
               </button>
               <button
                 onClick={disableApiKey}
                 disabled={isDisableLoading || isGenerateLoading}
                 className="text-xs font-medium bg-red-600 hover:bg-red-700 text-white px-2 md:px-3 py-0 md:py-2 rounded-md flex items-center justify-center transition-colors disabled:opacity-50 whitespace-nowrap"
               >
                 {isDisableLoading ? (
                   <Loader2 className="h-4 w-4 animate-spin" />
                 ) : (
                   "Disable Key"
                 )}
               </button>
            </div>

            <div className="relative w-full md:w-auto md:flex-1 order-3 md:order-2">
                <Input 
                    id="apiKey" 
                    type="text" 
                    value={apiKey || ""} 
                    readOnly 
                    className="pr-10 bg-slate-800 border-slate-700 text-slate-200"
                />
                <div
                  onClick={copyApiKey}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer p-1 transition-colors"
                  title="Copy API Key"
                >
                  <Copy className="w-4 h-4" />
                </div>
            </div>
            
          </div>
        </div>
      ) : (
        <button
          onClick={enableApiKey}
          disabled={isEnableLoading}
          className="mx-auto text-xs font-medium bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md flex items-center justify-center transition-colors disabled:opacity-50"
        >
          {isEnableLoading ? (
            <>
              Enabling <Loader2 className="ml-2 h-3 w-3 animate-spin" />
            </>
          ) : (
            "Generate API Key"
          )}
        </button>
      )}
    </div>
  );
};

export default ApiKeyFetch;
