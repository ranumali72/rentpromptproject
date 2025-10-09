import { getServerSideUser } from "@/lib/payload-utils";
import { cookies } from "next/headers";
import Loader from "@/components/Loader";
import PurchaseProduct from "@/components/PurchaseProduct";

interface PageProps {
  searchParams: {
    [key: string]: string | string[] | undefined;
  };
}

const PurchasesPage = async ({ searchParams }: PageProps) => {
  const nextCookies = cookies();
  const response = await getServerSideUser(nextCookies);
  const token = nextCookies.get("payload-token")
  const { user } = response;

  const productResponse = await fetch(
     `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/purchases/getUserPurchases?purchaseType=assets`,
  {
    method: "GET",
    credentials: 'include', // Cookies ke liye
    headers: {
      "Content-Type": "application/json",
      'Authorization': `Bearer ${token?.value}`,
    },
  }
);

// console.log("productResponse", productResponse);

const json = await productResponse.json();
const purchasesProduct = productResponse.ok ? json.data : [];


   
  // Fetch course purchases
  // const courseResponse = await fetch(
  //   `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/purchases?where[user][equals]=${user.id}&where[purchaseType][equals]=course&depth=1`,
  //   {
  //     method: "GET",
  //     headers: {
  //       "Content-Type": "application/json",
  //     },
  //   }
  // );

  // const purchasesCourse = courseResponse.ok
  //   ? (await courseResponse.json()).docs
  //   : [];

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