// components/TopUpSlider.tsx

import { useState } from "react";
import Image from "next/image";

const TopUpSlider = ({ topUp, onPayClick }) => {
  const middleIndex = Math.floor(topUp.length / 2);
  const [selectedIndex, setSelectedIndex] = useState(middleIndex);

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const index = parseInt(e.target.value);
    setSelectedIndex(index);
  };

  const getPrice = (coins: number) => {
    const inrPrice = coins?.toFixed(2);
    const usdPrice = (parseFloat(inrPrice) * 0.012).toFixed(2); // Example conversion rate
    return { inrPrice, usdPrice };
  };

  const selectedTopUpItem = topUp[selectedIndex];
  const sliderProgress = (selectedIndex / (topUp.length - 1)) * 100;

  return (
    <div className="flex flex-col items-center justify-center w-full">
      <div className="w-full px-4 mb-6">
        {/* Title */}
        <div className="text-center text-xl font-extrabold mb-4 bg-gradient-to-r from-[hsl(var(--primary))] to-[hsl(var(--accent))] bg-clip-text text-transparent">
  SELECT RECHARGE
</div>


        {/* Slider */}
        <input
          type="range"
          min="0"
          max={topUp.length - 1}
          value={selectedIndex}
          onChange={handleSliderChange}
          className="w-full h-3 rounded-lg appearance-none mb-6 border"
          aria-label="Select top-up option"
          style={{
            background: `linear-gradient(to right, hsl(var(--primary)) ${sliderProgress}%, hsl(var(--muted)) ${sliderProgress}%)`,
            borderColor: "hsl(var(--border))",
          }}
        />

        {/* Coin display */}
        <div className="text-center flex justify-center">
          <div className="flex gap-2 items-center">
            <Image
              src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
              width={40}
              height={40}
              alt="Coin"
              className="rotate-45"
            />
            <p className="text-2xl font-bold text-[hsl(var(--secondary-foreground))]">
  Get {selectedTopUpItem?.numberOfCoins} Joules
</p>

          </div>
        </div>
      </div>

      {/* Pay Button */}
      <button
  onClick={() => onPayClick(selectedTopUpItem)}
  className="bg-gradient-to-r from-[hsl(var(--primary))] to-[hsl(var(--accent))] hover:from-[hsl(var(--primary))] hover:to-[hsl(var(--accent))] text-white md:text-xl font-black py-2 px-6 rounded-lg transition disabled:opacity-50 w-full"
>
        Pay Now
        <span className="mx-1 text-xl font-bold"></span>
        <span className="md:text-xl font-bold">
          ₹{getPrice(selectedTopUpItem?.numberOfCoins).inrPrice}
        </span>
        <span className="mx-1 text-xl font-bold">/</span>
        <span className="text-sm font-bold justify-self-end">
          ${getPrice(selectedTopUpItem?.numberOfCoins).usdPrice}
        </span>
      </button>
    </div>
  );
};

export default TopUpSlider;
