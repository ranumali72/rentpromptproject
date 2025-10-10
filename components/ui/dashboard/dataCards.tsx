"use client";

import React, { useEffect, useState } from "react";

interface ItemsListProps {
  userId: string;
}

const DataCards: React.FC<ItemsListProps> = ({ userId }) => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/dashboard-metrics/${userId}`)
      .then((res) => res.json())
      .then((data) => {
        setData([
          { type: "Products", counts: data.products },
          // { type: "Bounties", counts: data.bounties },
          { type: "Blogs", counts: data.blogs },
        ]);
      })
      .finally(() => setLoading(false));
  }, [userId]);

  const cardsToRender = loading
    ? [...Array(3)].map((_, i) => (
        <div
          key={i}
          className="p-4 bg-dash-foreground rounded-lg border border-[hsl(var(--border))] shadow-md text-white animate-pulse"
        >
          <div className="h-6 bg-gray-300 rounded w-1/2 mb-6 mx-auto"></div>
          <div className="space-y-4">
            {[...Array(2)].map((_, j) => (
              <div key={j}>
                <div className="flex justify-between mb-1">
                  <div className="h-4 bg-gray-300 rounded w-1/4"></div>
                  <div className="h-4 bg-gray-300 rounded w-1/6"></div>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2.5">
                  <div className="h-2.5 rounded-full bg-gray-400 w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))
    : data.map((item: any, index: number) => (
        <div
          key={index}
          className="p-4 bg-dash-foreground rounded-lg border border-[hsl(var(--border))] shadow-md text-white"
        >
          <h4 className="text-lg font-bold mb-4 text-center text-[hsl(var(--card-foreground))]">{item.type}</h4>
          <div className="space-y-4">
            {["approved", "pending", "denied"].map((status) => {
              const percentage =
                (item.counts[status] / item.counts.total) * 100 || 0;

              return (
                <div key={status}>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm capitalize text-[hsl(var(--card-foreground))]">{status}</span>
                    <span className="text-sm font-semibold text-[hsl(var(--card-foreground))]">
                      {item.counts[status]}
                    </span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2.5">
                    <div
                      className={`h-2.5 rounded-full ${
                        status === "approved"
                          ? "bg-green-500"
                          : status === "pending"
                          ? "bg-yellow-500"
                          : "bg-red-500"
                      }`}
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ));

  return (
    <div className="relative overflow-x-hidden">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4  px-4 md:px-6">{cardsToRender}</div>
    </div>
  );
};

export default DataCards;
