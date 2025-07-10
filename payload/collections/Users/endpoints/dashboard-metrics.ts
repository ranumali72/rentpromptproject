import { PayloadRequest } from "payload/types";
import { Response } from "express";

export const Dashboard_Metrics = async (req: PayloadRequest, res) => {
  const userId = req.params?.userId || req.query?.userId;

  if (!userId || typeof userId !== "string") {
    return res.status(400).json({ error: "Missing or invalid userId" });
  }

  const countByStatus = async (
    collection,
    statusField: string
  ): Promise<{ approved: number; pending: number; denied: number; total: number }> => {
    const statuses: ("approved" | "pending" | "denied")[] = ["approved", "pending", "denied"];
    const result: Record<"approved" | "pending" | "denied", number> = {
      approved: 0,
      pending: 0,
      denied: 0,
    };

    let total = 0;

    for (const status of statuses) {
      const count = await req.payload.count({
        collection,
        where: {
          user: { equals: userId },
          [statusField]: { equals: status },
        },
      });

      result[status] = count.totalDocs;
      total += count.totalDocs;
    }

    return {
      approved: result.approved,
      pending: result.pending,
      denied: result.denied,
      total,
    };
  };

  try {
    const [products, bounties, blogs] = await Promise.all([
      countByStatus("products", "approvedForSale"),
      countByStatus("bounties", "status"),
      countByStatus("blogs", "status"),
    ]);

    return res.status(200).json({ products, bounties, blogs });
  } catch (error) {
    console.error("Dashboard Metrics Error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};
