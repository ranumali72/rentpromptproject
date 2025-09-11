"use client";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import axios from "axios";
import { Copy } from "lucide-react";
import { useSetCoinBalance } from "@/lib/userStore";
import Image from "next/image";
import { SpaceModal } from "../SpaceModal";

interface BuyNowPromptProps {
  rapp: Rapp;
  user: User;
  id: string;
}
interface Rapp {
  price: number;
  id: string;
  promptcost: number;
  prompt: string;
  promptpurchase: any;
}

interface User {
  id: string;
  coinBalance: number;
}

// 🔹 Reusable Copyable Section Component
const CopyableSection = ({ label, text }: { label: string; text?: string }) => (
  <div className="mt-4">
    <div className="flex items-center">
      <p className="text-xl font-bold text-neo-foreground">{label}</p>
      <button
        onClick={() =>
          text
            ? navigator.clipboard
                .writeText(text.replace(/[#*_`>-]/g, "").replace(/\n{2,}/g, "\n"))
                .then(() => toast.success("Copied!"))
            : null
        }
        title="Copy"
        className="ml-2 cursor-pointer"
      >
        <Copy size={18} />
      </button>
    </div>
    <p className="text-sm font-semibold">
      {text ? text : <span className="text-slate-300">Not available</span>}
    </p>
  </div>
);

// 🔹 Utility: Download prompt data as .txt
const downloadPromptData = (prompt: any) => {
  let content = '';

  if (prompt?.systemprompt) {
    content += `System Prompt:\n${prompt.systemprompt}\n\n`;
  }
  if (prompt?.prompt) {
    content += `User Prompt:\n${prompt.prompt}\n\n`;
  }
  if (prompt?.negativeprompt) {
    content += `Negative Prompt:\n${prompt.negativeprompt}\n\n`;
  }

  if (prompt?.settings) {
    content += "Settings:\n";
    Object.entries(prompt.settings).forEach(([key, value]) => {
      content += `- ${key}: ${value}\n`;
    });
    content += "\n";
  }

  if (prompt?.modelType === "image" && prompt?.imagesettings) {
    content += "Image Settings:\n";
    content += JSON.stringify(prompt.imagesettings, null, 2) + "\n\n";
  }
  if (prompt?.modelType === "text" && prompt?.textsettings) {
    content += "Text Settings:\n";
    content += JSON.stringify(prompt.textsettings, null, 2) + "\n\n";
  }
  if (prompt?.modelType === "audio" && prompt?.audiosettings) {
    content += "Audio Settings:\n";
    content += JSON.stringify(prompt.audiosettings, null, 2) + "\n\n";
  }

  const blob = new Blob([content], { type: "text/plain" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = `${prompt?.title || "prompt"}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
};

const BuyPrompt = ({ rapp, user, id }: BuyNowPromptProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPromptModalOpen, setPromptIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [promptData, setPromptData] = useState<any>(null);
  const setCoinBalance = useSetCoinBalance();

  const fetchPrompts = async () => {
    try {
      setIsLoading(true);
      const result = await axios.get(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/rapps/getPrompt/${id}`
      );
      setPromptData(result.data?.data || null);
    } catch (error) {
      console.error("Error fetching prompts:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBuyNow = () => {
    if (!user) return toast.error("Please login to Buy Prompt");
    if (user.coinBalance < rapp.price)
      return toast.error("Insufficient Credits to buy the prompt.");
    setIsModalOpen(true);
  };

  const handleViewPrompt = () => {
    if (!user) return toast.error("Please login to view prompt");
    fetchPrompts();
    setPromptIsModalOpen(true);
  };

  const handleConfirmPurchase = async () => {
    try {
      toast.loading("Purchasing...");
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/rapps/purchasePrompt`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ rappId: rapp.id }),
        }
      );
      const result = await response.json();
      toast.dismiss();

      if (response.ok) {
        setIsModalOpen(false);
        toast.success("Prompt purchased successfully!");
        fetchPrompts();
        setPromptIsModalOpen(true);
        // update balance
        const userRes = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`,
          { credentials: "include" }
        );
        if (userRes.ok) {
          const data = await userRes.json();
          setCoinBalance(data.data.coinBalance);
        }
      } else {
        toast.error(result.message);
      }
    } catch {
      toast.error("An error occurred while purchasing the prompt.");
    }
  };

  const purchaseUserIds = rapp?.promptpurchase
    ?.map((purchase) => purchase?.user?.id)
    .filter(Boolean);

  return (
    <>
      {purchaseUserIds?.includes(user?.id) ? (
        <button onClick={handleViewPrompt} className="font-normal text-base">
          View Prompt
        </button>
      ) : (
        <button onClick={handleBuyNow} className="font-semibold text-base">
          Buy Prompt
        </button>
      )}

      {/* Buy Modal */}
      {isModalOpen && (
        <SpaceModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
          <div className="space-y-3 py-2">
            <p className="text-2xl font-bold">
              {rapp.promptcost === 0 ? (
                "This asset is free. Confirm your purchase."
              ) : (
                <>
                  The Prompt Price of {rapp.promptcost}
                  <Image
                    src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                    alt="Coin"
                    width={25}
                    height={27}
                    className="inline mx-1"
                  />
                  credits will be deducted.
                </>
              )}
            </p>
            {errorMessage && <p className="text-red-500">{errorMessage}</p>}
            <div className="pt-6 flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="outline"
                onClick={handleConfirmPurchase}
                className="bg-white text-indigo-800"
              >
                Buy Prompt
              </Button>
            </div>
          </div>
        </SpaceModal>
      )}

      {/* Prompt Reveal Modal */}
     {/* Prompt Reveal Modal */}
{isPromptModalOpen && promptData && (
  <SpaceModal
    isOpen={isPromptModalOpen}
    onClose={() => setPromptIsModalOpen(false)}
  >
    <div className="flex flex-col h-[500px]">
      {/* Scrollable content */}
      <div className="flex-1 overflow-auto no-scrollbar space-y-2 pr-2">
        <CopyableSection label="System Prompt" text={promptData.systemprompt} />
        <CopyableSection label="User Prompt" text={promptData.prompt} />
        <CopyableSection label="Negative Prompt" text={promptData.negativeprompt} />

        {/* Settings */}
        {promptData.settings && (
          <div>
            <CopyableSection
              label="Settings"
              text={JSON.stringify(promptData.settings, null, 2)}
            />
            {Object.entries(promptData.settings).map(([key, val]) => (
              <p key={key} className="text-sm font-semibold">
                {key}: {String(val)}
              </p>
            ))}
          </div>
        )}

        {promptData.modelType === "image" && promptData.imagesettings && (
          <CopyableSection
            label="Image Settings"
            text={JSON.stringify(promptData.imagesettings, null, 2)}
          />
        )}
        {promptData.modelType === "text" && promptData.textsettings && (
          <CopyableSection
            label="Text Settings"
            text={JSON.stringify(promptData.textsettings, null, 2)}
          />
        )}
        {promptData.modelType === "audio" && promptData.audiosettings && (
          <CopyableSection
            label="Audio Settings"
            text={JSON.stringify(promptData.audiosettings, null, 2)}
          />
        )}
      </div>

      {/* Fixed footer with Download button */}
      <div className="mt-4 flex justify-end border-t pt-3">
        <Button onClick={() => downloadPromptData(promptData)}>
          Download
        </Button>
      </div>
    </div>
  </SpaceModal>
)}

    </>
  );
};

export default BuyPrompt;
