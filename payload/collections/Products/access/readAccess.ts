import { PayloadRequest } from "payload/types";
import { User } from "../../../../server/payload-types";
import payload from "payload";

const readAccess: any = async ({ req }: { req: PayloadRequest }) => {
  const user = req.user as User | undefined;
  if (!user) {
    // If user is not logged in, only show approved bounties
    return {
        approvedForSale: {
        equals: "approved",
      },
    };
  }


  const url = req.headers.referer || "";
  const isAdmin = user?.role?.includes("admin");
  const isDashboard = url.includes("/sell/collections/products");

  // Means user is in dashboard
  if (isDashboard) {
    if (isAdmin) return true;

    const userProducts = await payload.find({
        collection: "products",
        where: {
          user: {
            equals: user.id,
          },
        },
        limit: 0, // Setting limit to 0 will fetch all documents
      });

      return {
        id: {
          in: userProducts.docs.map((product: any) => product.id),
        },
      };
  } else {
    // Frontend logic: show only approved bounties
    return {
        approvedForSale: {
          equals: "approved",
        },
    };
  }
};

export default readAccess;
