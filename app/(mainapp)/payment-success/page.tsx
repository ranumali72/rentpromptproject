import { getServerSideUser } from "@/lib/payload-utils";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import Loader from "@/components/Loader";
import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckCircle, Clock, CreditCard, Home, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { useSetCoinBalance } from "@/lib/userStore";

interface PageProps {
  searchParams: {
    [key: string]: string | string[] | undefined;
  };
}

const Page = async ({ searchParams }: PageProps) => {
  const orderId = searchParams.orderId;
  const setCoinBalance = useSetCoinBalance();
  
  const nextCookies = cookies();
  const token = nextCookies.get("payload-token")
  const response = await getServerSideUser(nextCookies);
  
  if (response.status === 401) {
    redirect("/sign-in");
    return <div>Loading...</div>;
  }

  const { user } = response;

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/orders/getOrderDetail/${orderId}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        'Authorization': `Bearer ${token?.value}`,
      },
      credentials: "include",
    }
  );

  const data = await res.json();

  const order = data?.data;

  if(order.status === 'completed') {
     try {
        const userRes = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`, {
          credentials: "include",
        });

        if (!userRes.ok) {
          throw new Error("Failed to fetch updated user data");
        }

        const data = await userRes.json();
        setCoinBalance(data.data.coinBalance);
      } catch (fetchError) {
        console.error("❌ Error fetching coin balance:", fetchError);
        toast.error("Failed to update balance. Please try again.");
      }
  }
  
  if (!order) return notFound();

  if (!user) {
    return redirect(
      `/sign-in?origin=payment-success?orderId=${order.id}?orderStatus=${order.status}`
    );
  }

  const getStatusIcon = () => {
    switch (order.status) {
      case "completed":
        return <CheckCircle className="w-6 h-6 sm:w-7 sm:h-7 text-green-500" strokeWidth={2} />;
      case "pending":
        return <Clock className="w-6 h-6 sm:w-7 sm:h-7 text-yellow-500" strokeWidth={2} />;
      default:
        return <AlertCircle className="w-6 h-6 sm:w-7 sm:h-7 text-blue-500" strokeWidth={2} />;
    }
  };

  const getStatusBadgeColor = () => {
    switch (order.status) {
      case "completed":
        return "bg-green-500/10 text-green-500 border-green-500/20";
      case "pending":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
      default:
        return "bg-blue-500/10 text-blue-500 border-blue-500/20";
    }
  };

  const getIconBgColor = () => {
    switch (order.status) {
      case "completed":
        return "bg-green-500/10 border border-green-500/30";
      case "pending":
        return "bg-yellow-500/10 border border-yellow-500/30";
      default:
        return "bg-blue-500/10 border border-blue-500/30";
    }
  };

  return (
    <>
      <Loader />
      <main className="min-h-screen bg-background pt-16 sm:pt-20 pb-6 sm:pb-8 px-3 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto">
          {/* Header Section */}
          <div className="text-center mb-4 sm:mb-6">
            {/* Icon */}
            <div className="flex justify-center mb-3 sm:mb-4">
              <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center ${getIconBgColor()}`}>
                {getStatusIcon()}
              </div>
            </div>
            
            {/* Status Badge */}
            <Badge 
              variant="outline" 
              className={`mb-2 sm:mb-3 text-xs sm:text-sm px-3 sm:px-4 py-0.5 sm:py-1 ${getStatusBadgeColor()}`}
            >
              {order.status === "completed"
                ? "Payment Successful"
                : order.status === "pending"
                ? "Payment Pending"
                : "Payment Initiated"}
            </Badge>

            {/* Title */}
            {order.status === "completed" && (
              <h1 className="text-lg sm:text-xl lg:text-2xl font-bold text-secondary-foreground mb-2 sm:mb-3 px-2">
                Thanks for Purchasing Joules!
              </h1>
            )}

            {/* Description */}
            <p className="text-xs sm:text-sm text-muted-foreground max-w-lg mx-auto leading-relaxed px-2">
              {order.status === "completed" ? (
                "Your order was processed successfully, and the purchased Joules have been added to your account."
              ) : order.status === "pending" ? (
                <>
                  Your order is pending verification. Please{" "}
                  <a
                    href="https://discordapp.com/channels/1179720072370065428/1280188340108525661"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:text-primary/80 font-medium underline transition-colors"
                  >
                    contact support
                  </a>
                  {" "}for assistance.
                </>
              ) : (
                "Your payment has been initiated and is being processed."
              )}
            </p>
          </div>

          {/* Payment Details Card - Fully Responsive */}
          <Card className="mb-4 sm:mb-6">
            <CardHeader className="pb-2 sm:pb-3 px-3 sm:px-6 pt-3 sm:pt-6">
              <CardTitle className="flex items-center gap-1.5 sm:gap-2 text-sm sm:text-base lg:text-lg">
                <CreditCard className="w-3.5 h-3.5 sm:w-4 sm:h-4 lg:w-5 lg:h-5 text-primary" />
                Payment Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 sm:space-y-3 lg:space-y-4 px-3 sm:px-6 pb-3 sm:pb-6">
              {/* Payment Summary */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 sm:gap-3 p-2 sm:p-2.5 lg:p-3 bg-muted/50 rounded-lg">
                <span className="text-xs sm:text-sm font-medium text-secondary-foreground">
                  Payment of ₹{order.totalBasePrice} to RentPrompts
                </span>
                <Badge variant="outline" className={`text-xs px-2 py-0.5 w-fit ${getStatusBadgeColor()}`}>
                  {order.status === "completed"
                    ? "Successful"
                    : order.status === "pending"
                    ? "Pending"
                    : "Initiated"}
                </Badge>
              </div>

              {/* Coins Received */}
              {order.status === "completed" && (
                <div className="flex items-center justify-center gap-1 p-2 sm:p-2.5 lg:p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                  <span className="text-sm sm:text-base font-semibold text-green-500">
                    You received {order.totalCoins}
                  </span>
                  <Image
                    src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                    alt="Coin"
                    width={18}
                    height={18}
                    className="w-4 h-4 sm:w-4.5 sm:h-4.5"
                  />
                </div>
              )}

              {/* Order Information */}
              <div className="grid gap-1 sm:gap-1.5 lg:gap-2">
                {[
                  { label: "Order ID", value: order.id },
                  { label: "Payment Status", value: order.status },
                  { label: "Payment Method", value: order.paymentMethod },
                  { label: "Base Price", value: `₹${order.totalBasePrice}` },
                  { label: "Payment Gateway Charge", value: `₹${(order.totalBasePrice * 0.02).toFixed(2)}` },
                  { label: "Tax", value: `₹${order.tax.toFixed(2)}` },
                  { label: "Total Price", value: `₹${order.total.toFixed(2)}` },
                ].map((item, index) => (
                  <div
                    key={index}
                    className="flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-3 py-1.5 sm:py-2 border-b border-border last:border-b-0"
                  >
                    <span className="text-xs sm:text-sm font-medium text-muted-foreground">
                      {item.label}:
                    </span>
                    <span className="text-xs sm:text-sm text-secondary-foreground font-medium capitalize break-all">
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>

              {/* Current Balance Section */}
              <div className="border-t border-border pt-2.5 sm:pt-3 lg:pt-4">
                <div className="flex items-center justify-between p-2 sm:p-2.5 lg:p-3 bg-muted/30 rounded-lg">
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                      <Image
                        src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                        alt="Coin"
                        width={16}
                        height={16}
                        className="w-3.5 h-3.5 sm:w-4 sm:h-4"
                      />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Current Balance</p>
                      <p className="text-base sm:text-lg font-bold text-secondary-foreground">
                        {user?.coinBalance.toFixed(2)} Joules
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 justify-center px-1">
            <Button asChild size="default" className="w-full sm:w-auto text-xs sm:text-sm h-9 sm:h-10">
              <Link href="/" className="flex items-center gap-1.5 sm:gap-2">
                <Home className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                Continue Shopping
              </Link>
            </Button>
            <Button asChild variant="outline" size="default" className="w-full sm:w-auto text-xs sm:text-sm h-9 sm:h-10">
              <Link href="/dashboard">
                View Dashboard
              </Link>
            </Button>
          </div>
        </div>
      </main>
    </>
  );
};

export default Page;
