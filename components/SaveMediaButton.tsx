"use client";

import { useState, useCallback } from "react";
import { toast } from "sonner";
import { Bookmark, Loader2 } from "lucide-react";
import { StoragePurchaseModal } from "./StoragePurchaseModal";
import { DropdownMenuItem } from "./ui/dropdown-menu";
import { useUser } from "@/app/context/UserContext";


interface SaveMediaButtonProps {
  output: string;
  mediaType: "image" | "video" | "audio";
  sourceType: "model" | "ai-apps";
  modelName?: string;
  user?: any;
  setUser?: (user: any) => void;
  className?: string;
  buttonProps?: React.ButtonHTMLAttributes<HTMLButtonElement>;
  asDropdownItem?: boolean;
  onSuccessfulSave?: () => void;
}

export const SaveMediaButton = ({
  output,
  mediaType,
  sourceType,
  modelName = "Unknown Source",
  user,
  setUser,
  className = "",
  buttonProps = {},
  onSuccessfulSave,
  asDropdownItem = false,
  
}: SaveMediaButtonProps) => {
  const [showStorageModal, setShowStorageModal] = useState(false);
  const [storageModalKey, setStorageModalKey] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const { refreshUser } = useUser();
  const MAX_SIZE_MB = 10;

  const handleStoragePurchaseSuccess = (newLimit: number) => {
    console.log(`New storage limit: ${newLimit}MB`);
  };

  const getFileExtension = () => {
    switch (mediaType) {
      case "image": return "png";
      case "video": return "mp4";
      case "audio": 
        return output.includes("data:audio/wav") ? "wav" : "mp3";
      default: return "";
    }
  };

  
  const getMimeType = () => {
    switch (mediaType) {
      case "image": return "image/png";
      case "video": return "video/mp4";
      case "audio": 
        return output.includes("data:audio/wav") ? "audio/wav" : "audio/mpeg";
      default: return "";
    }
  };

  const handleSaveMedia = useCallback(async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!output) {
      toast.error(`No ${mediaType} to save`);
      return;
    }

    if (isSaving) return;

    try {
      setIsSaving(true);

      // Check if URL is an R2/external URL that needs proxy
      let fetchUrl = output;
      if (output.includes('rentprompts.com') || output.includes('pub-') || output.includes('r2.')) {
        fetchUrl = `/api/download-proxy?url=${encodeURIComponent(output)}`;
      }

      // Convert to blob via proxy if needed
      const response = await fetch(fetchUrl);
      if (!response.ok) throw new Error("Failed to fetch media file");
      
      const blob = await response.blob();
      const sizeInMB = blob.size / (1024 * 1024);

      if (sizeInMB > MAX_SIZE_MB) {
        toast.error(`File size must be less than ${MAX_SIZE_MB}MB.`);
        return;
      }

      // Create FormData
      const formData = new FormData();
      const fileExtension = getFileExtension();
      const mimeType = getMimeType();
      
      const file = new File([blob], `generated-${mediaType}-${Date.now()}.${fileExtension}`, { 
        type: mimeType 
      });

      formData.append("file", file);
      formData.append("source", sourceType);

      // Upload media
      const uploadResponse = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/media?depth=0`, {
        method: "POST",
        body: formData,
        credentials:'include'
      });

      if (!uploadResponse.ok) {
        const errorData = await uploadResponse.json();
        throw new Error(errorData.message || `Failed to upload ${mediaType}`);
      }

      const mediaData = await uploadResponse.json();

      // Save to myassets
      const saveResponse = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/myaiassets?depth=0`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: 'include',
        body: JSON.stringify({
          media: mediaData.doc.id,
          mediaType,
          source: sourceType,
          modelName,
          generatedFrom: 'marketplace'
        }),
      });

      if (!saveResponse.ok) {
        const errorText = await saveResponse.text();
        
        if (errorText.includes("You reached maximum limit") || 
            errorText.includes("Something went wrong")) {
          setStorageModalKey(prev => prev + 1);
          setShowStorageModal(true);
          return;
        }

        throw new Error(errorText || `Failed to save ${mediaType}`);
      }
      toast.success(`${mediaType.charAt(0).toUpperCase() + mediaType.slice(1)} saved successfully!`);
       if (onSuccessfulSave) {
        onSuccessfulSave();
      }
      // Update user data globally
      await refreshUser();
      
      if (user && setUser) {
        // Fallback for backwards compatibility
        const updatedUser = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`).then(res => res.json());
        setUser(updatedUser.user || updatedUser.data);
      }

    } catch (error) {
      console.error(`Error saving ${mediaType}:`, error);
      
      if (!error.message.includes("maximum limit") && 
          !error.message.includes("Something went wrong")) {
        toast.error(error.message || `Failed to save ${mediaType}`);
      }
    } finally {
      setIsSaving(false);
    }
  }, [output, mediaType, sourceType, modelName, user, setUser, isSaving]);


   if (asDropdownItem) {
    return (
      <>
        <DropdownMenuItem 
          onClick={handleSaveMedia}
          disabled={isSaving}
          className={`cursor-pointer ${isSaving ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <Bookmark className="mr-2 h-4 w-4" />
          <span>Save</span>
          {isSaving && <Loader2 className="ml-2 h-4 w-4 spin-animation" />}
        </DropdownMenuItem>
        
        <StoragePurchaseModal
          key={storageModalKey}
          isOpen={showStorageModal}
          onClose={() => setShowStorageModal(false)}
          onPurchaseSuccess={handleStoragePurchaseSuccess}
        />
      </>
    );
  }


  return (
    <>
      <button
        {...buttonProps}
        onClick={handleSaveMedia}
        disabled={isSaving}
        className={`cursor-pointer focus:outline-none transition-all ${
          isSaving ? 'opacity-50 cursor-not-allowed' : ''
        } ${className}`}
        aria-label={`Save ${mediaType}`}
        title={isSaving ? "Saving..." : "Save"}
      >
        {isSaving ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          buttonProps?.children || <Bookmark className="h-4 w-4" />
        )}
      </button>

      <StoragePurchaseModal
        key={storageModalKey}
        isOpen={showStorageModal}
        onClose={() => setShowStorageModal(false)}
        onPurchaseSuccess={handleStoragePurchaseSuccess}
      />
    </>
  );
};

