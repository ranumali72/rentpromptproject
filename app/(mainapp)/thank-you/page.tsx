import { getServerSideUser } from "@/lib/payload-utils";
import Image from "next/image";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import DownloadButton from "./DownloadButton"; // Adjust the import path
import Loader from "@/components/Loader";

interface PageProps {
  searchParams: {
    [key: string]: string | string[] | undefined;
  };
}

const ThankYouPage = async ({ searchParams }: PageProps) => {
  const purchaseId = searchParams.purchaseId;
  const nextCookies = cookies();
  const response = await getServerSideUser(nextCookies);

  const { user } = response;
  const token = nextCookies.get("payload-token");
  const purchaseResponse = await fetch(
    `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/purchases/getPurchaseById/${purchaseId}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token.value}`,
      },
      credentials: "include",
    }
  );
  const purchases = purchaseResponse.ok ? await purchaseResponse.json() : [];
  const purchase = purchases?.purchase;
  
  const productResponse = await fetch(
    `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/products/productfile/${purchase?.product.id}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
    }
  );
  const products = productResponse.ok ? await productResponse.json() : [];
  const product = products?.data;
  if (!product) return notFound();

  if (!user) {
    return redirect(`/sign-in?origin=thank-you?productId=${product.id}`);
  }

  return (
    <>
      <Loader />
      <main className="relative lg:min-h-full  text-white pt-16 mt-4 md:mt-10">
        <div className="container mx-auto px-6">
          <div className="text-center">
            <p className="text-lg font-medium text-green-400 animate-pulse">
              Purchase Successful
            </p>
            <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-4xl">
              Thank You for Your Purchase!
            </h1>
            <p className="mt-2 text-base text-gray-400">
              Your purchase was successful and your assets are ready for
              download.
            </p>
          </div>

          <div className="mt-6 md:mt-10 text-lg font-medium">
            <div className="bg-indigo-700 p-6 rounded-lg shadow-lg w-full md:w-[70%] lg:w-[50%] mx-auto">
              <div className="space-y-2">
                <p>
                  Purchase ID:{" "}
                  <span className="text-gray-300">{purchase.id}</span>
                </p>
                <p>
                  Product Name:{" "}
                  <span className="text-gray-300">{purchase.product.name}</span>
                </p>
                <p className="flex items-center gap-1">
                  Remaining Credits:{" "}
                  <span className="text-gray-300">
                    {purchase.user?.coinBalance?.toFixed(1)}
                  </span>
                  <Image
                    src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                    alt="Coin"
                    width={23}
                    height={23}
                  />
                </p>
                <div className="flex flex-col md:flex-row justify-between items-center">
                  <DownloadButton
                    productFiles={product.product_files}
                    product={product}
                    userId={user.id}
                    type="product"
                  />

                  <div className="text-right">
                    <Link
                      href="/"
                      className="text-sm font-medium text-blue-400 hover:text-blue-500 transition"
                    >
                      Continue Shopping →
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
};

export default ThankYouPage;
