import { getServerSideUser } from "@/lib/payload-utils";
import Image from "next/image";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Sparkles, ShieldCheck, ArrowRight } from "lucide-react";
import DownloadButton from "./DownloadButton"; // Adjust the import path
import CopyButton from "./CopyButton";

interface PageProps {
  searchParams: Promise<{
    [key: string]: string | string[] | undefined;
  }>;
}

const ThankYouPage = async (props: PageProps) => {
  const searchParams = await props.searchParams;
  const purchaseId = searchParams.purchaseId;
  const nextCookies = await cookies();
  const response = await getServerSideUser(nextCookies);

  const { user } = response;
  const token = nextCookies.get("payload-token");

  // Signed-out visitors (no cookie, or one that no longer resolves to a user)
  // can't read a purchase: send them to sign in and back here afterwards.
  // This check used to run after the purchase fetch, which crashed on the
  // missing cookie (`token.value`) before it could redirect.
  if (!user || !token) {
    const returnTo =
      typeof purchaseId === "string" && purchaseId
        ? `/thank-you?purchaseId=${encodeURIComponent(purchaseId)}`
        : "/thank-you";
    return redirect(`/sign-in?from=${encodeURIComponent(returnTo)}`);
  }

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
        // Server component fetch: the browser cookie is NOT auto-forwarded, so we
        // must pass the token explicitly (same as the getPurchaseById call above).
        // productfile is now purchase-gated on the backend and 401s without this.
        Authorization: `Bearer ${token?.value}`,
      },
      credentials: "include",
    }
  );
  const products = productResponse.ok ? await productResponse.json() : [];
  const product = products?.data;
  if (!product) return notFound();

  const productImageUrl = (purchase as any)?.product?.images?.[0]?.image?.url;
  const rawBalance = purchase.user?.coinBalance ?? 0;
  const remainingCredits = Number.isInteger(rawBalance)
    ? rawBalance
    : Number(rawBalance).toFixed(1);
  const purchaseDate = purchase.createdAt
    ? new Date(purchase.createdAt).toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : null;

  // `product_files` is a single relationship, but the API may return it as an
  // object, an array (populated), a bare id, or empty. Normalize to one file
  // object and only offer a download when there is a real file to fetch.
  const rawProductFiles = (product as any)?.product_files;
  const productFile = Array.isArray(rawProductFiles)
    ? rawProductFiles[0]
    : rawProductFiles;
  const hasDownloadableFile = !!(
    productFile &&
    typeof productFile === "object" &&
    (productFile.filename || productFile.url)
  );

  return (
    <>
      <main className="relative min-h-[calc(100vh-4rem)] overflow-hidden text-white">
        {/* Ambient background glow */}
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute left-1/2 top-16 h-72 w-72 -translate-x-1/2 rounded-full bg-primary/20 blur-3xl" />
          <div className="absolute left-1/2 top-36 h-56 w-56 -translate-x-1/2 rounded-full bg-emerald-500/10 blur-3xl" />
        </div>

        <div className="mx-auto flex max-w-2xl flex-col items-center px-6 pb-24 pt-16">
          {/* Success icon */}
          <div className="relative mb-6 flex items-center justify-center">
            <span className="absolute inline-flex h-16 w-16 animate-ping rounded-full bg-emerald-500/20" />
            <span className="relative inline-flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 ring-1 ring-emerald-400/40">
              <CheckCircle2 className="h-8 w-8 text-emerald-400" />
            </span>
          </div>

          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-400">
            Purchase Successful
          </p>
          <h1 className="mt-3 text-center text-3xl font-bold tracking-tight sm:text-4xl">
            Thank you for your purchase!
          </h1>
          <p className="mt-3 max-w-md text-center text-sm text-gray-400 sm:text-base">
            Your order is confirmed and your asset is ready to download.
          </p>

          {/* Order card */}
          <div className="mt-10 w-full max-w-lg rounded-2xl border border-border bg-card/80 p-6 shadow-2xl backdrop-blur-sm sm:p-7">
            {/* Product */}
            <div className="flex items-center gap-4">
              <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-primary/20 to-violet-600/20 ring-1 ring-border">
                {typeof productImageUrl === "string" && productImageUrl ? (
                  <Image
                    src={productImageUrl}
                    alt={purchase.product.name}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                ) : (
                  <Sparkles className="h-7 w-7 text-primary" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-base font-semibold text-gray-100">
                  {purchase.product.name}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" /> Digital asset
                  {hasDownloadableFile ? " · Ready to download" : ""}
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-400">
                Paid
              </span>
            </div>

            <div className="my-5 border-t border-dashed border-border" />

            {/* Order details */}
            <dl className="space-y-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Order ID</dt>
                <dd className="flex min-w-0 items-center gap-1.5">
                  <span className="truncate font-mono text-xs text-gray-300">
                    {purchase.id}
                  </span>
                  <CopyButton value={purchase.id} />
                </dd>
              </div>
              {purchaseDate && (
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">Date</dt>
                  <dd className="font-medium text-gray-200">{purchaseDate}</dd>
                </div>
              )}
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Remaining credits</dt>
                <dd className="flex items-center gap-1.5 font-medium text-gray-200">
                  {remainingCredits}
                  <Image
                    src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                    alt="Credits"
                    width={18}
                    height={18}
                  />
                </dd>
              </div>
            </dl>

            <div className="my-5 border-t border-dashed border-border" />

            {/* Actions */}
            {hasDownloadableFile ? (
              <DownloadButton
                productFiles={productFile}
                product={product}
                userId={user.id}
                type="product"
              />
            ) : (
              <div className="rounded-xl border border-border bg-card/40 px-4 py-3 text-center text-sm text-muted-foreground">
                No downloadable file is attached to this asset. If you expected
                one,{" "}
                <Link
                  href="/contact-us"
                  className="font-medium text-foreground underline underline-offset-2 transition-colors hover:text-foreground/80"
                >
                  contact support
                </Link>{" "}
                with your Order ID.
              </div>
            )}

            <Link
              href="/marketplace"
              className="mt-3 flex items-center justify-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Continue shopping
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Reassurance — links straight to My Purchases so the buyer doesn't
              have to go hunting for where the asset was saved. */}
          <p className="mt-6 flex flex-wrap items-center justify-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            <span>A copy of this order is saved to your account.</span>
            <Link
              href="/purchases"
              className="inline-flex items-center gap-1 font-medium text-foreground underline underline-offset-2 transition-colors hover:text-foreground/80"
            >
              View My Purchases
              <ArrowRight className="h-3 w-3" />
            </Link>
          </p>
        </div>
      </main>
    </>
  );
};

export default ThankYouPage;
