import React from "react";
import Image from "next/image";

interface props {
  price: number;
}
const Price = ({ price }: props) => {
  return (
    <div className="flex flex-row items-center ">
      <h3 className="text-2xl">{price}</h3>
      <Image
        src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
        alt="Coin"
        width={26}
        height={27}
        style={{
          width: "26px",
          height: "27px",
          display: "inline",
          margin: "4px 4px 4px 2px",
        }}
      />
    </div>
  );
};

export default Price;
