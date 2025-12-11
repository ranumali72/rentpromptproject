import Image from "next/image";
import Link from "next/link";

import { Card, CardContent, CardFooter } from "@/components/ui/card";

import { Product } from "@/types";

interface ProductCard {
  data: Product;
}

const ProductCard: React.FC<ProductCard> = ({ data }) => {
  return (
      <Link prefetch={true} href="/" className="outline-0 focus:ring-2 hover:ring-2 ring-primary transition duration-300 rounded-lg">
        {/* Old Card styling (commented out) */}
        {/* <Card className="rounded-lg border-2"> */}

        {/* New Card styling with tweakcn.com reference design */}
        <Card className="overflow-hidden">
          {/* Old CardContent styling (commented out) */}
          {/* <CardContent className="pt-4"> */}

          {/* New CardContent styling - clean and minimal */}
          <CardContent className="p-6">
            <div className="aspect-square relative bg-muted rounded-md overflow-hidden">
              <Image
                src={data.images?.[0]}
                alt="product image"
                fill
                className="aspect-square object-cover transition-all duration-300 hover:scale-105"
              />
            </div>
          </CardContent>

          {/* Old CardFooter styling (commented out) */}
          {/* <CardFooter className="flex-col items-start"> */}

          {/* New CardFooter styling - clean layout */}
          <CardFooter className="flex-col items-start">
            <div className="w-full space-y-1">
              <p className="font-semibold text-lg">{data.name}</p>
              <p className="text-sm text-muted-foreground">{data.category}</p>
              <div className="flex items-center justify-between w-full">
                <span className="text-lg font-bold text-primary">{data?.price}</span>
              </div>
            </div>
          </CardFooter>
        </Card>
      </Link>
  );
};

export default ProductCard;