import React, { useState, useEffect } from 'react';
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Info } from "lucide-react";
// import Slider from "@radix-ui/react-slider";
import * as Slider from "@radix-ui/react-slider";


const RangeSliderInput = ({ setting, value, onChange, compact = false }) => {
  const { 
    name, 
    description, 
    type,
    minValue,
    maxValue,
    defaultValue
  } = setting;

  // Local state to handle the slider value
  const [localValue, setLocalValue] = useState(value ?? defaultValue ?? minValue);

  // Update local value when prop value changes
  useEffect(() => {
    setLocalValue(value ?? defaultValue ?? minValue);
  }, [value, defaultValue, minValue]);

  // Calculate appropriate step based on type and range
  const step = type === 'float' ? 0.1 : 1;

  // Format display value based on type
  const formatDisplayValue = (val) => {
    if (type === 'float') {
      return Number(val).toFixed(1);
    }
    return Math.round(val);
  };

  const handleSliderChange = (newValues) => {
    const newValue = newValues[0];
    setLocalValue(newValue);
    onChange(name, newValue);
  };

  const handleInputChange = (e) => {
    let newValue = parseFloat(e.target.value);
    
    // Handle invalid input
    if (isNaN(newValue)) {
      newValue = minValue;
    }

    // Clamp value between min and max
    newValue = Math.max(minValue, Math.min(maxValue, newValue));
    
    // Format based on type
    if (type === 'integer') {
      newValue = Math.round(newValue);
    }
    
    setLocalValue(newValue);
    onChange(name, newValue);
  };

  return (
    <div className={compact ? "mb-2 w-full space-y-1" : "mb-6 w-full space-y-2"}>
      <div className="flex gap-1 items-center">
        <Label className={compact ? "text-sm font-medium" : "card-title"}>{name.replace(/_/g, " ")}</Label>
        {description && !compact && (
          <div className="relative">
            <div className="group -mt-3">
              <Info className="w-4 h-4 text-card-foreground cursor-pointer z-20" />
              <div className="absolute z-40 left-full top-1/2 transform -translate-y-1/2 ml-2 w-48 sm:w-60 p-2 bg-secondary rounded-lg shadow-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none card-border-enhanced">
                <p className="card-subtitle text-muted-foreground italic break-words whitespace-normal">
                  {description}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className={compact ? "flex items-center gap-2" : "flex items-center gap-4"}>
        <div className="flex-grow">
          <Slider.Root
            className="relative flex items-center select-none touch-none w-full h-8"
            defaultValue={[localValue]}
            value={[localValue]}
            onValueChange={handleSliderChange}
            min={minValue}
            max={maxValue}
            step={step}
          >
            <Slider.Track className="bg-secondary relative grow rounded-full h-2">
              <Slider.Range className="absolute bg-primary rounded-full h-full" />
            </Slider.Track>
            <Slider.Thumb 
              className={compact 
                ? "block w-4 h-4 bg-primary rounded-full hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors"
                : "block w-6 h-6 bg-primary rounded-full hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors"
              }
            >
              {!compact && (
                  <div className="absolute top-[-28px] left-1/2 transform -translate-x-1/2 bg-secondary text-card-foreground text-xs px-2 py-1 rounded-lg shadow-md card-border-enhanced">
                    {formatDisplayValue(localValue)}
                  </div>
              )}
            </Slider.Thumb>
          </Slider.Root>
        </div>
        <div className={compact ? "w-14" : "w-20"}>
          <Input
            type="number"
            value={formatDisplayValue(localValue)}
            onChange={handleInputChange}
            min={minValue}
            max={maxValue}
            step={step}
            className={compact 
                ? "w-full h-7 bg-secondary text-card-foreground border-border focus:ring-primary text-xs px-1 text-center"
                : "w-full bg-secondary text-card-foreground border-border focus:ring-primary"
            }
          />
        </div>
      </div>

      {!compact && (
        <div className="flex justify-between text-sm text-muted-foreground">
            <span>{formatDisplayValue(minValue)}</span>
            <span>{formatDisplayValue(maxValue)}</span>
        </div>
      )}
    </div>
  );
};

export default RangeSliderInput;