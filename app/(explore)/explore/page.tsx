"use client";

import React, { useState } from "react";
import Container from "@/components/ui/container";
import Filters from "@/components/Filters";
import ExploreReel from "@/components/ExploreReel";
import { BackgroundBoxesDemo } from "@/components/ui/backgroundBoxes";

interface PageProps {
  params: {
    productId: string;
  };
}

const Page: React.FC<PageProps> = ({ params }) => {
  const { productId } = params;
  const [selectedCategory, setSelectedCategory] = useState<string>("image");
  const [limit, setLimit] = useState(10);

  const handleFilterChange = (category: string, newLimit: number) => {
    setSelectedCategory(category);
    setLimit(newLimit);
  };

  return (
    <Container>
      <BackgroundBoxesDemo/>
      <div className="space-y-10 pb-4">
        <div className="flex flex-cols items-center justify-center">
        <Filters onFilterChange={handleFilterChange} />
        </div>
        <div className="relative isolate px-6 pt-7 lg:px-8">
        </div>
        <ExploreReel
          query={{ category: selectedCategory, limit: 100 }}
          setUseCategory={(category) => setSelectedCategory(category || 'image')}
        />
      </div>
    </Container>
  );
};

export default Page;
