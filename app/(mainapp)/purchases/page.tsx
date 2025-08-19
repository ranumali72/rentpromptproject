import { getServerSideUser } from "@/lib/payload-utils";
import { cookies } from "next/headers";
import Loader from "@/components/Loader";
import PurchaseCourse from "@/components/PurchaseCourse";
import PurchaseProduct from "@/components/PurchaseProduct";
import { toast } from "sonner";
import { redirect } from "next/navigation";

interface PageProps {
  searchParams: {
    [key: string]: string | string[] | undefined;
  };
}

const PurchasesPage = async ({ searchParams }: PageProps) => {
  const nextCookies = cookies();
  const response = await getServerSideUser(nextCookies);


  const { user } = response;

  // Fetch product purchases
  const productResponse = await fetch(
    `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/purchases?where[user][equals]=${user.id}&where[purchaseType][equals]=assets&depth=1`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  const purchasesProduct = productResponse.ok
  ? (await productResponse.json()).docs
  : [];

  // Fetch course purchases
  const courseResponse = await fetch(
    `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/purchases?where[user][equals]=${user.id}&where[purchaseType][equals]=course&depth=1`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  const purchasesCourse = courseResponse.ok
    ? (await courseResponse.json()).docs
    : [];

  return (
    <>
      <Loader />
      <div className="md:container pt-12">
        {/* Product purchase component */}
        <PurchaseProduct user={user} purchases={purchasesProduct} />
        {/* Course purchase component */}
        {/* <PurchaseCourse user={user} purchases={purchasesCourse} /> */}
      </div>
    </>
  );
};

export default PurchasesPage;