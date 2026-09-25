import React, { useState } from "react";
import Image from "next/image";
import { Check, Image as ImageIcon, Search } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { PopoverContent } from "@/components/ui/popover";
import { getImageInputMode } from "./imageInputRequirement";

interface Model {
  id: string;
  name: string;
  cost: number;
  baseImageRate?: number;
  costPerSecond?: number;
  mediaCapabilities?: any;
  organizationImage?: Array<{ url: string }>;
}

// Commission is baked into rate fields by the backend.
// For usage-rate models (baseImageRate / costPerSecond), model.cost is the raw base and
// the commission-inclusive price lives in the rate field. Use this everywhere.
const effectiveCost = (m: Model) =>
  m.baseImageRate ?? m.costPerSecond ?? m.cost;

interface ModelDropdownProps {
  models: Model[];
  selectedModels: Model[];
  base64Image: string | null;
  onToggleModel: (model: Model) => void;
  align?: "start" | "end" | "center";
  freeGenerationsRemaining?: number;
}

export const ModelDropdown: React.FC<ModelDropdownProps> = ({
  models,
  selectedModels,
  base64Image,
  onToggleModel,
  align = "start",
  freeGenerationsRemaining = 0,
}) => {
  const [searchTerm, setSearchTerm] = useState("");

  // Filter models based on search term
  const filteredModels = models.filter((model) =>
    model.name.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  // Helper function to extract image URL from different data structures
  const getModelImageUrl = (model: Model): string => {
    const imageArray = Array.isArray(model.organizationImage)
      ? model.organizationImage
      : model.organizationImage
        ? [model.organizationImage]
        : [];

    const validImages = imageArray
      .map((img: any) =>
        typeof img === "string" ? img : img?.image?.url || img?.url || img,
      )
      .filter(Boolean);

    return (
      validImages[0] ||
      `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/placeholder-09.webp`
    );
  };

  return (
    <PopoverContent
      className="p-0 w-[300px] z-50"
      align={align}
      sideOffset={12}
    >
      <div className="flex flex-col max-h-[300px]">
        <div className="flex items-center border-b px-3 py-2">
          <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
          <input
            type="text"
            placeholder="Search models..."
            className="flex h-8 w-full rounded-md bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="overflow-y-auto p-2 scrollbar-hide">
          <div className="text-xs font-medium text-muted-foreground px-2 py-1.5 mb-1">
            Available Models
          </div>
          {filteredModels.length === 0 ? (
            <div className="py-6 text-center text-sm">No models found.</div>
          ) : (
            filteredModels.map((model) => {
              const isSelected = selectedModels.find((m) => m.id === model.id);
              const supportsImage =
                model?.mediaCapabilities?.image?.acceptsInput ||
                model?.mediaCapabilities?.image?.optional;
              const imageMode = getImageInputMode(model);
              const isImageDisabled = base64Image && !supportsImage;
              const isFreeTrialLocked =
                freeGenerationsRemaining > 0 && effectiveCost(model) > 5;
              // Only visually disable for image-incompatibility.
              // Free-trial-locked models look normal but show a toast on click.
              const isDisabled = !!isImageDisabled;

              const tooltipText = isImageDisabled
                ? "This model doesn't accept image input"
                : "";

              return (
                <div
                  key={model.id}
                  onClick={() => {
                    if (isDisabled) return;
                    if (isFreeTrialLocked) {
                      toast.error(
                        "You can't use this model on free trial. Only models costing 5 coins or less are available.",
                        { duration: 4000 },
                      );
                      return;
                    }
                    onToggleModel(model);
                  }}
                  className={cn(
                    "flex items-center justify-between rounded-sm px-2 py-1.5 text-sm transition-colors",
                    isDisabled
                      ? "opacity-40 cursor-not-allowed blur-[0.5px]"
                      : "cursor-pointer hover:bg-accent hover:text-accent-foreground",
                  )}
                  title={tooltipText}
                >
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded overflow-hidden bg-muted relative">
                      <Image
                        src={getModelImageUrl(model)}
                        alt={model.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="flex flex-col">
                      <span>{model.name}</span>
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        {effectiveCost(model) === 0 ? (
                          "Free"
                        ) : (
                          <>
                            {parseFloat(effectiveCost(model).toFixed(2))}
                            {model.baseImageRate
                              ? "/img"
                              : model.costPerSecond
                                ? "/sec"
                                : ""}
                            <Image
                              src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                              alt="Coin"
                              width={10}
                              height={10}
                              className="inline"
                            />
                          </>
                        )}
                        {imageMode !== "none" && (
                          <>
                            <span aria-hidden>·</span>
                            <span
                              className={cn(
                                "flex items-center gap-0.5",
                                imageMode === "required" && "text-amber-500",
                              )}
                            >
                              <ImageIcon className="w-3 h-3" />
                              {imageMode === "required"
                                ? "Needs image"
                                : "Image optional"}
                            </span>
                          </>
                        )}
                      </span>
                    </div>
                  </div>
                  {isSelected && <Check className="w-4 h-4 text-primary" />}
                </div>
              );
            })
          )}
        </div>
      </div>
    </PopoverContent>
  );
};
