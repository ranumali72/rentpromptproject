import { PayloadRequest } from "payload/types";
import { User } from "../../../../server/payload-types";
import payload from "payload";

const readAccess: any = async ({ req }: { req: PayloadRequest }) => {
  const user = req.user as User | undefined;
  if (!user) {
    // If user is not logged in, only show approved bounties
    return {
      status: {
        equals: "approved",
      },
    };
  }

  const allBounties = await payload.find({
    collection: "bounties", // Adjust this to match your actual collection name
    limit: 0, // Setting limit to 0 will fetch all documents
  });
  const allBountiesData = allBounties.docs;

  // Filter for approved bounties
  const approvedBounties = allBountiesData.filter(
    (bounty) => bounty.status === "approved"
  );

  // Combine approvedBounties and userBounties without duplicates
  const uniqueBountiesMap = new Map();
  approvedBounties.forEach((bounty) =>
    uniqueBountiesMap.set(bounty.id, bounty)
  );
  (user?.bounties || []).forEach((bounty: any) => {
    uniqueBountiesMap.set(bounty.id, bounty);
  });

  const combinedBounties = Array.from(uniqueBountiesMap.values());

  const combinedBountiesIDs = combinedBounties.map((bounty) => bounty.id);

  const url = req.headers.referer || "";
  const isAdmin = user?.role?.includes("admin");
  const isDashboard = url.includes("/sell/collections/bounties");

  // Means user is in dashboard
  if (isDashboard) {
    if (isAdmin) return true;

    const userBountyIDs = (user.bounties || []).reduce<string[]>(
      (acc, bounty) => {
        if (!bounty) return acc;
        if (typeof bounty === "string") {
          acc.push(bounty);
        } else {
          acc.push(bounty.id);
        }
        return acc;
      },
      []
    );

    return {
      id: {
        in: userBountyIDs,
      },
    };
  } else {
    // Frontend logic: show only approved bounties
    return {
      id: {
        in: combinedBountiesIDs,
      },
    };
  }
};

export default readAccess;
