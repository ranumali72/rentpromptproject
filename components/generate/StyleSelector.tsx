import React from 'react';
import { cn } from "@/lib/utils";
import { Palette } from 'lucide-react';
import { toast } from "sonner";

export interface StylePreset {
  id: string;
  label: string;
  value: string;
  color: string;
}

export const stylePresets: StylePreset[] = [
  { id: 'cinematic', label: 'Cinematic', value: ', cinematic lighting, 8k, realistic, detailed, intense emotion, dramatic atmosphere', color: 'from-amber-500/20 to-orange-600/20' },
  { id: 'anime', label: 'Anime', value: ', anime style, studio ghibli, vibrant colors, cel shaded, detailed background', color: 'from-pink-500/20 to-rose-600/20' },
  { id: '3d', label: '3D Render', value: ', 3d render, unreal engine 5, octane render, ray tracing, hyper realistic', color: 'from-blue-500/20 to-cyan-600/20' },
  { id: 'painting', label: 'Oil Painting', value: ', oil painting style, brush strokes, canvas texture, artistic, masterpiece', color: 'from-emerald-500/20 to-green-600/20' },
  { id: 'cyberpunk', label: 'Cyberpunk', value: ', cyberpunk, neon lights, futuristic city, high tech, synthwave, dark atmosphere', color: 'from-violet-500/20 to-purple-600/20' },
  { id: 'photo', label: 'Photography', value: ', photorealistic, 35mm, bokeh, sharp focus, professional photography', color: 'from-slate-500/20 to-gray-600/20' },
];

interface StyleSelectorProps {
  prompt: string;
  onApplyStyle: (newPrompt: string, styleLabel: string) => void;
  disabled?: boolean;
}

/**
 * StyleSelector - Horizontal scrollable list of style presets
 * When clicked, appends the style suffix to the current prompt
 */
export const StyleSelector: React.FC<StyleSelectorProps> = ({ prompt, onApplyStyle, disabled }) => {
  const handleStyleClick = (style: StylePreset) => {
    // Only apply if the style label isn't already in the prompt
    if (!prompt.includes(style.label)) {
      // Add comma only if there's existing text
      const prefix = prompt.trim() ? style.value : style.value.substring(2);
      const newPrompt = prompt.trim() + (prompt.trim() ? ' ' : '') + prefix;
      onApplyStyle(newPrompt, style.label);
    }
  };

  return (
    <div className="px-2 pb-2">
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 mask-fade-sides">
        {stylePresets.map(style => (
          <button
            key={style.id}
            onClick={() => handleStyleClick(style)}
            disabled={disabled}
            className={cn(
              "flex-shrink-0 flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-medium transition-all duration-200",
              "bg-gradient-to-r border border-white/5 shadow-sm hover:scale-105 hover:shadow-md",
              style.color,
              "text-foreground/80 hover:text-foreground"
            )}
          >
            <Palette className="w-3 h-3 opacity-70" />
            {style.label}
          </button>
        ))}
      </div>
    </div>
  );
};
