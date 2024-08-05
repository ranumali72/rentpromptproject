import { Access, PayloadRequest } from "payload/types";
import { User } from "../../../../server/payload-types";
import payload from "payload";

const readAccess: any = async ({ req }: { req: PayloadRequest }) => {
  const user = req.user as User | undefined;
  if (!user) {
    // If user is not logged in, only show approved bounties
    return {
      status: {
        equals: 'approved',
      },
    };
  }

  const url = req.headers.referer || "";
  const isAdmin = user?.role?.includes("admin");
  const isDashboard = url.includes("/sell/collections/rapps");

  // Means user is in dashboard
  if (isDashboard) {
    if (isAdmin) {
      return true;
    } else {
      const userRapps = await payload.find({
        collection: "rapps",
        where: {
          creator: {
            equals: user.id,
          },
        },
        limit: 0, // Setting limit to 0 will fetch all documents
      });

      return {
        id: {
          in: userRapps.docs.map((rapp: any) => rapp.id),
        },
      };
    }
  }
  else {
    return {
      status: {
        equals: 'approved',
      },
    };
  }
};

export default readAccess;
