import React, { useState, useEffect } from "react";
import { Label } from "@/components/ui/label";
import { Info } from "lucide-react";
import * as Slider from "@radix-ui/react-slider";

const RangeSliderInput = ({ setting, value, onChange, compact = false }) => {
  const { name, description, type, minValue, maxValue, defaultValue } = setting;

  const [localValue, setLocalValue] = useState(value ?? defaultValue ?? minValue);

  useEffect(() => {
    setLocalValue(value ?? defaultValue ?? minValue);
  }, [value, defaultValue, minValue]);

  const step = type === "float" ? 0.1 : 1;

  const fmt = (val: number) =>
    type === "float" ? Number(val).toFixed(1) : Math.round(val).toString();

  const handleSliderChange = (newValues: number[]) => {
    const v = newValues[0];
    setLocalValue(v);
    onChange(name, v);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let v = parseFloat(e.target.value);
    if (isNaN(v)) v = minValue;
    v = Math.max(minValue, Math.min(maxValue, v));
    if (type === "integer") v = Math.round(v);
    setLocalValue(v);
    onChange(name, v);
  };

  const label = name.replace(/_/g, " ");
  const pct = ((localValue - minValue) / (maxValue - minValue)) * 100;

  return (
    <div className="w-full space-y-2">
      {/* Label row */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-sm font-medium text-foreground capitalize truncate">
            {label}
          </span>
          {description && (
            <div className="relative group shrink-0">
              <Info className="w-3.5 h-3.5 text-muted-foreground cursor-pointer" />
              <div className="absolute z-50 left-full top-1/2 -translate-y-1/2 ml-2 w-52 p-2.5 bg-popover border border-border rounded-xl shadow-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none text-xs text-muted-foreground leading-relaxed">
                {description}
              </div>
            </div>
          )}
        </div>

        {/* Editable value badge */}
        <input
          type="number"
          value={fmt(localValue)}
          onChange={handleInputChange}
          min={minValue}
          max={maxValue}
          step={step}
          className="w-14 h-7 rounded-lg bg-secondary border border-border/60 text-center text-sm font-semibold text-foreground focus:outline-none focus:ring-1 focus:ring-primary/60 focus:border-primary/60 transition-colors no-spinner"
        />
      </div>

      {/* Slider — px-[7px] offsets the thumb so it never bleeds outside the container */}
      <div className="overflow-hidden w-full">
        <Slider.Root
          className="relative flex items-center select-none touch-none w-full h-5 px-[7px]"
          value={[localValue]}
          onValueChange={handleSliderChange}
          min={minValue}
          max={maxValue}
          step={step}
        >
          <Slider.Track className="relative grow rounded-full h-[3px] bg-secondary">
            <Slider.Range className="absolute h-full rounded-full bg-primary" />
          </Slider.Track>
          <Slider.Thumb
            className="block w-[14px] h-[14px] rounded-full bg-primary border-2 border-background shadow-md hover:scale-110 focus:outline-none focus:ring-2 focus:ring-primary/40 transition-transform duration-100 cursor-grab active:cursor-grabbing"
            aria-label={label}
          />
        </Slider.Root>
      </div>

      {/* Min / max labels */}
      <div className="flex justify-between text-[11px] text-muted-foreground/70 select-none">
        <span>{fmt(minValue)}</span>
        <span>{fmt(maxValue)}</span>
      </div>
    </div>
  );
};

export default RangeSliderInput;
