"use client";

import React, { useEffect, useState } from "react";
import { InventoryCard } from "@/components/ui/dashboard/InventoryCard";
import { ShoppingCart, FileText, Box, Zap, Image, BarChart3, Trophy, Gift } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface ItemsListProps {
  userId: string;
}

const DataCards: React.FC<ItemsListProps> = ({ userId }) => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/dashboard-metrics/${userId}`, {
        credentials: 'include',
      })
      .then((res) => res.json())
      .then((responseData) => {
        setData(responseData);
      })
      .catch(err => console.error("Failed to fetch dashboard metrics", err))
      .finally(() => setLoading(false));
  }, [userId]);

  if (loading) {
      return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6 w-full">
            {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="bg-card border rounded-xl p-4 flex flex-col items-center justify-center text-center gap-2 h-[110px]">
                    <Skeleton className="h-9 w-9 rounded-full bg-primary/10" />
                    <div className="space-y-1 flex flex-col items-center w-full">
                        <Skeleton className="h-7 w-12 bg-slate-200 dark:bg-slate-700" />
                        <Skeleton className="h-3 w-16 bg-slate-200 dark:bg-slate-700" />
                    </div>
                </div>
            ))}
          </div>
      )
  }

  return (
    <>
    <h2 className="text-lg font-semibold mb-3 text-secondary-foreground">Content Inventory</h2>
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 w-full">
        <InventoryCard 
            title="AI Apps" 
            counts={data?.rapps} 
            icon={Zap} 
            color="text-blue-500" 
        />
        <InventoryCard 
            title="Prompts" 
            counts={data?.prompts} 
            icon={FileText} 
            color="text-purple-500" 
        />
        <InventoryCard 
            title="Assets" 
            counts={data?.products} 
            icon={Image} 
            color="text-emerald-500" 
        />
        <InventoryCard 
            title="Blogs" 
            counts={data?.blogs} 
            icon={BarChart3} 
            color="text-pink-500" 
        />
        <InventoryCard
            title="Battle/Remixes"
            counts={data?.remixes}
            icon={Trophy}
            color="text-yellow-500"
        />
        <InventoryCard
            title="Bounties"
            counts={data?.bounties}
            icon={Gift}
            color="text-orange-500"
        />
    </div>
    </>
  );
};

export default DataCards;
