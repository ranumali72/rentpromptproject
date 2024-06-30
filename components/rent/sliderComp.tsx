import React from 'react';

interface SliderProps {
  min: number;
  max: number;
  value: [number, number];
  onChange: (value: [number, number]) => void;
}

const Slider: React.FC<SliderProps> = ({ min, max, value, onChange }) => {
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const newValue = [...value] as [number, number];
    newValue[index] = Number(event.target.value);
    onChange(newValue);
  };

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-full">
        <input
          type="range"
          min={min}
          max={max}
          value={value[0]}
          onChange={(e) => handleChange(e, 0)}
          className="absolute w-full"
        />
        <input
          type="range"
          min={min}
          max={max}
          value={value[1]}
          onChange={(e) => handleChange(e, 1)}
          className="absolute w-full"
        />
      </div>
      <div className="flex justify-between w-full mt-2">
        <span>{value[0]}</span>
        <span>{value[1]}</span>
      </div>
    </div>
  );
};

export default Slider;
