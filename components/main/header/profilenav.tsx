import { useAuth } from "@/app/hooks/use-auth";
import { Icons } from "@/components/Icons";
import NavLoginButtonWrapper from "@/components/main/NavLoginButtonWrapper";
import {
  BellRing,
  CreditCard,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  ShoppingBag,
  User,
  TrendingUp,
  TrendingDown,
  Gift
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useUser } from "@/app/context/UserContext";
import { useCoinBalance, useSetCoinBalance, useBalanceLoaded } from "@/lib/userStore";
import { resetUploadAuthCache } from "@/lib/utils/presignedUpload";
import { useCounterAnimation } from "@/app/hooks/use-counter-animation";

const AccountDropdown4 = ({ user: serverUser }) => {
  const [dropdownOpen, setDropdownOpen] = useState<boolean>(false);
  const [isFetching, setIsFetching] = useState<boolean>(false);
  const router = useRouter();
  const pathname = usePathname();
  const trigger = useRef<HTMLButtonElement | null>(null);
  const dropdown = useRef<HTMLDivElement | null>(null);
  const setCoinBalance = useSetCoinBalance();
  const balance = useCoinBalance();
  const balanceLoaded = useBalanceLoaded();
  const [previousBalance, setPreviousBalance] = useState<number>(balance);
  const [balanceDirection, setBalanceDirection] = useState<'up' | 'down' | null>(null);

  // Use context user directly. It is seeded with serverUser during SSR, and updates reactively.
  const { user } = useUser();

  // Animated counter - smoothly transitions between values
  const animatedBalance = useCounterAnimation(balance, 600);

  // Real avatar URL or null — no external placeholder service. The URL is
  // available on first paint via the JWT seed (profileImageUrl claim); until
  // then the local initials fallback renders, so the avatar never flickers
  // through intermediate images.
  const getProfileImage = () => {
    const image = user?.profileImage;

    if (typeof image === "string" && image.trim()) return image;
    if (image && typeof image === "object" && "url" in image && image.url) return image.url;

    // First paint (SSR seed from the JWT) exposes the avatar as the `profileImageUrl` claim,
    // before UserContext hydrates the resolved `profileImage` from /meapi — use it so the real
    // avatar renders immediately. When there's no avatar, return null so the local initials
    // underlay shows (no external placeholder service).
    const claimUrl = (user as any)?.profileImageUrl;
    if (typeof claimUrl === "string" && claimUrl.trim()) return claimUrl;

    return null;
  };

  const profileImage = getProfileImage();

  const initials = user?.name
    ? user.name.slice(0, 2).toUpperCase()
    : user?.email
      ? user.email.slice(0, 2).toUpperCase()
      : "RP";

  // close on click outside
  useEffect(() => {
    const clickHandler = ({ target }: MouseEvent) => {
      if (!dropdown.current) return;
      if (
        !dropdownOpen ||
        dropdown.current.contains(target as Node) ||
        trigger.current?.contains(target as Node)
      )
        return;
      setDropdownOpen(false);
    };
    document.addEventListener("click", clickHandler);
    return () => document.removeEventListener("click", clickHandler);
  }, [dropdownOpen]);

  // close if the esc key is pressed
  useEffect(() => {
    const keyHandler = ({ keyCode }: KeyboardEvent) => {
      if (!dropdownOpen || keyCode !== 27) return;
      setDropdownOpen(false);
    };
    document.addEventListener("keydown", keyHandler);
    return () => document.removeEventListener("keydown", keyHandler);
  }, [dropdownOpen]);

  const { signOut } = useAuth();

  const handleSignOut = async () => {
    setDropdownOpen(false);
    await signOut();
    localStorage.removeItem("token");
    resetUploadAuthCache();
    router.push("/");
  };

  // Close dropdown automatically on route change
  useEffect(() => {
    if (dropdownOpen) {
      setDropdownOpen(false);
    }
  }, [pathname]);

  // Fetch balance on dropdown open - ultra lightweight endpoint
  const fetchBalance = async () => {
    setIsFetching(true);
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/balance`,
        {
          method: "GET",
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch balance");
      }

      const data = await response.json();
      const newBalance = data.coinBalance || 0;

      // Determine direction for animation
      if (newBalance > balance) {
        setBalanceDirection('up');
      } else if (newBalance < balance) {
        setBalanceDirection('down');
      }

      setPreviousBalance(balance);
      setCoinBalance(newBalance);

      // Clear direction indicator after animation
      setTimeout(() => setBalanceDirection(null), 800);
    } catch (error) {
      // console.error("Error fetching balance:", error);
    } finally {
      setIsFetching(false);
    }
  };

  const clickDropdown = () => {
    const willOpen = !dropdownOpen;
    setDropdownOpen(willOpen);

    // Fetch fresh balance when opening dropdown
    if (willOpen) {
      fetchBalance();
    }
  }

  return (
    <>
      {!user && <NavLoginButtonWrapper />}
      <div className="flex justify-center items-center relative">
        {user && (
          <button
            ref={trigger}
            onClick={clickDropdown}
            aria-label="Account menu"
            className="p-0 m-0 bg-transparent border-none outline-none shadow-none"
          >
            <div className="pr-2">
              {/* Plain <img> instead of Radix Avatar: Radix only mounts the img
                  AFTER a client-side JS image-load succeeds, so the avatar could
                  never appear in the SSR HTML and always waited for hydration.
                  A real <img> in the server HTML starts downloading during HTML
                  parse — the initials underlay shows until it paints over. */}
              <div className="relative flex h-9 w-9 md:h-10 md:w-10 shrink-0 overflow-hidden rounded-full shadow-md shadow-[#1e1b4b]">
                <div className="absolute inset-0 flex items-center justify-center rounded-full bg-muted text-sm font-semibold">
                  {initials}
                </div>
                {profileImage && (
                  <img
                    src={profileImage}
                    alt=""
                    loading="eager"
                    decoding="async"
                    draggable={false}
                    className="absolute inset-0 h-full w-full object-cover rounded-full hover:ring-1 hover:ring-offset-2 hover:ring-offset-blue-300"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                )}
              </div>
            </div>
          </button>
        )}
        <div
          ref={dropdown}
          className={`absolute right-0 top-full mt-2 w-[240px] divide-y divide-stroke overflow-hidden rounded-lg bg-gradient-to-br from-indigo-950 via-indigo-900 to-indigo-950 shadow-lg dark:divide-dark-3 dark:bg-dark-2 ${dropdownOpen ? "block" : "hidden"
            }`}
        >
          <div className="px-4 py-3 flex flex-row items-center gap-2">
            <div className="h-8 w-8 rounded-full overflow-hidden flex-shrink-0">
              {profileImage ? (
                // Same URL as the header avatar and no /_next/image hop, so this
                // is served straight from the browser cache when it opens.
                <img
                  src={profileImage}
                  width={32}
                  height={32}
                  alt="Profile"
                  className="h-full w-full object-cover rounded-full"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center rounded-full bg-indigo-600 text-xs font-semibold text-white">
                  {initials}
                </div>
              )}
            </div>
            {/* min-w-0 lets the flex child shrink, so `truncate` can ellipsize a
                long name or email instead of overflowing the 240px dropdown. */}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-dark dark:text-white">
                {user?.name || user?.email?.split("@")[0] || "User"}
              </p>
              <p
                className="truncate text-sm text-body-color dark:text-dark-6"
                title={user?.email || undefined}
              >
                {user?.email || ""}
              </p>
            </div>
          </div>
          <div className="flex w-full items-center justify-between px-4 py-2.5 text-sm font-medium ">
            <div className="flex items-center gap-2">
              <p className="text-lg font-bold text-body-color dark:text-dark-6 flex items-center gap-1.5 relative">
                {/* Balance: skeleton shimmer until a real value is loaded, so we
                    never flash a misleading "0.0". Once loaded it counts up. */}
                {balanceLoaded ? (
                  <span className="tabular-nums">
                    {animatedBalance.toFixed(1)}
                  </span>
                ) : (
                  <span
                    className="inline-block h-5 w-12 rounded-md bg-white/15 animate-pulse"
                    aria-label="Loading balance"
                  />
                )}

                {/* Coin icon */}
                <span className="relative">
                  <Image
                    src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                    width={24}
                    height={24}
                    alt="Coin"
                    className={isFetching ? "animate-pulse" : ""}
                  />
                </span>

                {/* Direction indicator - subtle animation */}
                {balanceDirection === 'up' && (
                  <TrendingUp
                    className="h-4 w-4 text-green-500 animate-in slide-in-from-bottom-2 duration-300"
                  />
                )}
                {balanceDirection === 'down' && (
                  <TrendingDown
                    className="h-4 w-4 text-red-500 animate-in slide-in-from-top-2 duration-300"
                  />
                )}
              </p>
            </div>

            <Link
              prefetch={true}
              href="/pricing"
              onClick={() => setDropdownOpen(false)}
            >
              <span className="flex items-center gap-2 rounded-full border border-input shadow-md px-2 py-1 hover:bg-indigo-600 hover:text-white transition-colors">
                Recharge
              </span>
            </Link>
          </div>
          <div>
            <Link
              prefetch={true}
              href="/dashboard/refer-and-earn"
              onClick={() => setDropdownOpen(false)}
              className="flex w-full items-center justify-between px-4 py-2.5 text-sm font-medium text-dark hover:text-indigo-300 transition-colors"
            >
              <span className="flex items-center gap-2">
                <Gift className="h-5 w-5" />
                Refer & Earn
              </span>
            </Link>
            <Link
              prefetch={true}
              href="/profile"
              onClick={() => setDropdownOpen(false)}
              className="flex w-full items-center justify-between px-4 py-2.5 text-sm font-medium text-dark hover:text-indigo-300 transition-colors"
            >
              <span className="flex items-center gap-2">
                <User className="h-5 w-5" />
                View Profile
              </span>
            </Link>
            <Link
              prefetch={true}
              href="/dashboard"
              className="flex w-full items-center justify-between px-4 py-2.5 text-sm font-medium text-dark hover:text-indigo-300 transition-colors"
            >
              <span className="flex items-center gap-2">
                <LayoutDashboard className="h-5 w-5" />
                Dashboard
              </span>
            </Link>
            <Link
              prefetch={true}
              href="/generate/ai-chat"
              onClick={() => setDropdownOpen(false)}
              className="flex w-full items-center justify-between px-4 py-2.5 text-sm font-medium text-dark hover:text-indigo-300 transition-colors"
            >
              <span className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Chat
              </span>
            </Link>
            <Link
              prefetch={true}
              href="/notifications"
              className="flex lg:hidden w-full items-center justify-between px-4 py-2.5 text-sm font-medium text-dark hover:text-indigo-300 transition-colors"
            >
              <span className="flex items-center gap-2">
                <BellRing className="h-5 w-5" />
                Notifications
              </span>
            </Link>

          </div>
          <div>
            <Link
              prefetch={true}
              href="/dashboard/my-assets"
              className="flex w-full items-center justify-between px-4 py-2.5 text-sm font-medium text-dark hover:text-indigo-300 transition-colors"
            >
              <span className="flex items-center gap-2">
                <Icons.myassetsicon className=" h-5 w-5 " />
                My Assets
              </span>
            </Link>

            <Link
              prefetch={true}
              href="/purchases"
              onClick={() => setDropdownOpen(false)}
              className="flex w-full items-center justify-between px-4 py-2.5 text-sm font-medium text-dark hover:text-indigo-300 transition-colors"
            >
              <span className="flex items-center gap-2">
                <ShoppingBag className="h-5 w-5" />
                My Purchases
              </span>
            </Link>
            <Link
              prefetch={true}
              href="/payout"
              className="flex w-full items-center justify-between px-4 py-2.5 text-sm font-medium text-dark hover:text-indigo-300 transition-colors"
            >
              <span className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Payout
              </span>
            </Link>
          </div>
          <div>
            <button
              className="flex w-full items-center justify-between px-4 py-2.5 text-sm font-medium text-dark hover:text-indigo-300 transition-colors"
              onClick={handleSignOut}
            >
              <span className="flex items-center gap-2">
                <LogOut className="h-5 w-5" />
                Log out
              </span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default AccountDropdown4;
