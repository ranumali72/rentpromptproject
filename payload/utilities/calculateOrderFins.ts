
import { Price } from "@/server/payload-types";

export const calculateOrderFins = async (totalCoins: number, pricePackage: Price) => {
    if (totalCoins && pricePackage) {
        const totalBasePrice = ((pricePackage?.rate) ? (pricePackage?.rate) : 1) * (totalCoins? totalCoins: 1)
        const totalTax = (((pricePackage?.tax) ? (pricePackage?.tax) : 18) / 100) * totalBasePrice; // configure tax
        const total = totalBasePrice + totalTax;

        return { totalCoins, totalBasePrice, totalTax, total };
    } else {
        throw new Error("User cart is empty");
    }
}