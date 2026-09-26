import { getServerSideUser } from "@/lib/payload-utils";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import PurchaseProduct from "@/components/PurchaseProduct";
import PurchaseCourse from "@/components/PurchaseCourse";
import { OrderHistoryTable } from "@/components/dashboard/analytics/OrderHistoryTable";
import { Package, GraduationCap, Coins, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface PageProps {
  searchParams: Promise<{
    [key: string]: string | string[] | undefined;
  }>;
}

const PurchasesPage = async (props: PageProps) => {
  const searchParams = await props.searchParams;
  const nextCookies = await cookies();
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
        cache: "no-store", // per-user: a purchase must show up immediately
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
        cache: "no-store", // per-user: a purchase must show up immediately
      }
    );

    if (courseResponse.ok) {
      purchasesCourse = await courseResponse.json();
    }
  }

  const tabs = [
    { type: "assets", label: "Products", href: "/purchases?type=assets", Icon: Package },
    { type: "course", label: "Courses", href: "/purchases?type=course", Icon: GraduationCap },
    { type: "joules", label: "Joules", href: "/purchases?type=joules", Icon: Coins },
  ];

  return (
    <>
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 pt-12 mt-10 pb-16">
        {/* Hero header */}
        <header className="mb-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-secondary/40 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            Your Library
          </span>
          <h1 className="mt-4 bg-gradient-to-r from-foreground to-primary bg-clip-text text-transparent">
            My Purchases
          </h1>
          <p className="mt-3 max-w-2xl text-sm sm:text-base text-muted-foreground">
            Everything you&apos;ve unlocked, all in one place — download your products,
            revisit your courses, and track your Joule top-ups.
          </p>
        </header>

        {/* Segmented tab nav (scrolls horizontally on small screens) */}
        <nav className="mb-8 -mx-4 overflow-x-auto scrollbar-hide px-4 sm:mx-0 sm:px-0">
          <div className="inline-flex min-w-max items-center gap-1 rounded-full border border-border/70 bg-secondary/30 p-1.5 backdrop-blur-sm">
            {tabs.map(({ type, label, href, Icon }) => {
              const active = purchaseType === type;
              return (
                <a
                  key={type}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-medium transition-all duration-200 sm:px-5",
                    active
                      ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25"
                      : "text-muted-foreground hover:bg-foreground/5 hover:text-foreground"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </a>
              );
            })}
          </div>
        </nav>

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