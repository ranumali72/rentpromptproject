import React from "react";
import coinImage from "../../public/img/coin-png.png";

interface props {
  price: number;
}
const Price = ({ price }: props) => {
  return (
    <div className="flex flex-row items-center ">
      <h3 className="">{price}</h3>
      <img
        src={coinImage.src}
        alt="Coin"
        style={{
          width: "25px",
          height: "25px",
          display: "inline",
          margin: "4px 4px 4px 2px",
        }}
      />
    </div>
  );
};

export default Price;
