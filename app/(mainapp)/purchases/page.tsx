import { getServerSideUser } from "@/lib/payload-utils";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Loader from "@/components/Loader";
import PurchaseProduct from "@/components/PurchaseProduct";
import PurchaseCourse from "@/components/PurchaseCourse";
import { OrderHistoryTable } from "@/components/dashboard/analytics/OrderHistoryTable";

interface PageProps {
  searchParams: {
    [key: string]: string | string[] | undefined;
  };
}

const PurchasesPage = async ({ searchParams }: PageProps) => {
  const nextCookies = cookies();
  const response = await getServerSideUser(nextCookies);
  const token = nextCookies.get("payload-token");
  const { user } = response;

  if (!user) redirect("/sign-in?from=/purchases");
  // Get page and type from searchParams
  const page = searchParams.page ? parseInt(searchParams.page as string) : 1;
  const purchaseType = (searchParams.type as string) || "assets"; // Default to assets
  const limit = 10;

  let purchasesData = {
    data: [],
    totalDocs: 0,
    totalPages: 0,
    page: 1,
    hasNextPage: false,
    hasPrevPage: false
  };

  let purchasesCourse = {
    data: [],
    totalDocs: 0,
    totalPages: 0,
    page: 1,
    hasNextPage: false,
    hasPrevPage: false
  };

  // Fetch data based on purchase type
  if (purchaseType === "assets") {
    const productResponse = await fetch(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/purchases/getUserPurchases?purchaseType=assets&page=${page}&limit=${limit}`,
      {
        method: "GET",
        credentials: 'include',
        headers: {
          "Content-Type": "application/json",
          'Authorization': `Bearer ${token?.value}`,
        },
        next: { revalidate: 60 }
      }
    );

    if (productResponse.ok) {
      purchasesData = await productResponse.json();
    }
  } else if (purchaseType === "course") {
    const courseResponse = await fetch(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/purchases/getUserPurchases?purchaseType=course&page=${page}&limit=${limit}`,
      {
        method: "GET",
        credentials: 'include',
        headers: {
          "Content-Type": "application/json",
          'Authorization': `Bearer ${token?.value}`,
        },
        next: { revalidate: 60 }
      }
    );

    if (courseResponse.ok) {
      purchasesCourse = await courseResponse.json();
    }
  }

  return (
    <>
      <Loader />
      <div className="md:container pt-12 mt-10">
        {/* Toggle Buttons */}
        <div className="flex space-x-4 mb-6 border-b pb-4">
          <a
            href="/purchases?type=assets"
            className={`px-6 py-2 rounded-lg font-medium transition-colors ${
              purchaseType === "assets" 
                ? "bg-blue-600 text-white" 
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            Product Purchases
          </a>
          <a
            href="/purchases?type=course"
            className={`px-6 py-2 rounded-lg font-medium transition-colors ${
              purchaseType === "course" 
                ? "bg-blue-600 text-white" 
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            Course Purchases
          </a>
          <a
            href="/purchases?type=joules"
            className={`px-6 py-2 rounded-lg font-medium transition-colors ${
              purchaseType === "joules" 
                ? "bg-blue-600 text-white" 
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            Joule Purchases
          </a>
        </div>

        {/* Conditional Rendering based on purchase type */}
        {purchaseType === "assets" ? (
          <PurchaseProduct 
            user={user} 
            initialPurchases={purchasesData.data}
            initialPagination={purchasesData}
          />
        ) : purchaseType === "course" ? (
          <PurchaseCourse 
            user={user} 
            initialPurchases={purchasesCourse.data}
            initialPagination={purchasesCourse}
          />
        ) : (
          <OrderHistoryTable />
        )}
      </div>
    </>
  );
};

export default PurchasesPage;