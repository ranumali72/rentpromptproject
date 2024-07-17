
import { Price } from "@/server/payload-types";

export const calculateOrderFins = async ( pricePackage: Price) => {
    if (pricePackage) {
        const totalCoins = Math.round(pricePackage.numberOfCoins + (pricePackage.numberOfCoins * pricePackage.discount)/100);
        // const totalBasePrice = ((pricePackage?.rate) ? (pricePackage?.rate) : 1) * (totalCoins? totalCoins: 1)
        const totalBasePrice = pricePackage.numberOfCoins;
        console.log("baseprice :", totalBasePrice)
        const totalTax = (((pricePackage?.tax) ? (pricePackage?.tax) : 18) / 100) * totalBasePrice; // configure tax
        const total = totalBasePrice + totalTax;

        return { totalCoins, totalBasePrice, totalTax, total };
    } else {
        throw new Error("User cart is empty");
    }
}