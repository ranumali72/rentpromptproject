import { useAuth } from "@/app/hooks/use-auth";
import { Icons } from "@/components/Icons";
import NavLoginButtonWrapper from "@/components/NavLoginButtonWrapper";
import {
  CreditCard,
  LayoutDashboard,
  Loader2,
  LogOut,
  ShoppingBag,
  User,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Avatar, AvatarFallback, AvatarImage } from "../avatar";

const AccountDropdown4 = ({ user }) => {
  const [dropdownOpen, setDropdownOpen] = useState<boolean>(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const router = useRouter();
  const trigger = useRef<HTMLButtonElement | null>(null);
  const dropdown = useRef<HTMLDivElement | null>(null);
  const profileImage =
    user?.profileImage?.url ??
    `https://th.bing.com/th/id/OIP.XV86Zs9u6Z-B5Z93-ZNB6gD6D6?rs=1&pid=ImgDetMain`;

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
  const closeDropdown = () => setDropdownOpen(false);
  const handleSignOut = async () => {
    try {
      setIsLoggingOut(true);
      const currentPath = window.location.pathname + window.location.search;
      await signOut();
      localStorage.removeItem("token");
      router.push(`/sign-in?from=${encodeURIComponent(currentPath)}`);
    } catch (error) {
      console.error("Sign out failed", error);
    } finally {
      setIsLoggingOut(false); // reset just in case
    }
  };

  return (
    <section className="bg-gray-2 dark:bg-dark">
      {!user && <NavLoginButtonWrapper />}
      <div className="flex justify-center items-center relative">
        {user && (
          <button
            ref={trigger}
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="inline-flex  items-center justify-center gap-2 rounded-lg border border-stroke text-base font-medium text-dark"
          >
            {/* <span className="sr-only">Open user menu</span> */}
            <div className="pr-2">
              <Avatar className="cursor-hand shadow-md shadow-[#1e1b4b] ">
                <AvatarImage
                  className="rounded-full hover:ring-1 hover:ring-offset-2 hover:ring-offset-blue-300"
                  src={profileImage}
                />
                <AvatarFallback>
                  {user?.email ? user.email.slice(0, 2) : "NA"}
                </AvatarFallback>
              </Avatar>
            </div>
          </button>
        )}
        <div
          ref={dropdown}
          onFocus={() => setDropdownOpen(true)}
          onBlur={() => setDropdownOpen(false)}
          className={`absolute right-0 top-full mt-2 w-[240px] divide-y divide-stroke overflow-hidden rounded-lg bg-gradient-to-br from-indigo-950 via-indigo-900 to-indigo-950 shadow-lg dark:divide-dark-3 dark:bg-dark-2 ${
            dropdownOpen ? "block" : "hidden"
          }`}
        >
          <div className="px-4 py-3 flex flex-row items-center gap-2">
            <Image
              src={profileImage}
              width={32}
              height={32}
              alt="Coin"
              className="rounded-full pt-0.5 object-cover h-8 w-8"
            />
            <div>
              <p className="text-sm font-semibold text-dark dark:text-white">
                {user?.user_name}
              </p>
              <p className="text-sm text-body-color dark:text-dark-6">
                {user?.email ? user.email : "NA"}
              </p>
            </div>
          </div>
          <div>
            <Link
              prefetch={true}
              href="/pricing"
              onClick={closeDropdown}
              className="flex w-full items-center justify-between px-4 py-2.5 text-sm font-medium text-yellow-400  hover:bg-gray-50 hover:text-yellow-600"
            >
              <span className="flex items-center gap-2 ">
                <div className="flex -rotate-45">
                  <div className=" motion-preset-stretch motion-duration-2000">
                    <Image
                      src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                      width={22}
                      height={22}
                      alt="Coin"
                    />
                  </div>
                </div>
                Recharge
              </span>
            </Link>
          </div>
          <div>
            <Link
              href="/profile"
              onClick={closeDropdown}
              className="flex w-full items-center justify-between px-4 py-2.5 text-sm font-medium text-dark hover:bg-gray-50 hover:text-indigo-800"
            >
              <span className="flex items-center gap-2">
                <User className="h-5 w-5" />
                View Profile
              </span>
            </Link>
            <Link
              prefetch={true}
              href="/dashboard"
              onClick={closeDropdown}
              className="flex w-full items-center justify-between px-4 py-2.5 text-sm font-medium text-dark hover:bg-gray-50 hover:text-indigo-800"
            >
              <span className="flex items-center gap-2">
                <LayoutDashboard className="h-5 w-5" />
                Dashboard
              </span>
            </Link>
            <Link
              href="/dashboard/my-assets"
              onClick={closeDropdown}
              className="flex w-full items-center justify-between px-4 py-2.5 text-sm font-medium text-dark hover:bg-gray-50 hover:text-indigo-800"
            >
              <span className="flex items-center gap-2">
                <Icons.myassetsicon className=" h-5 w-5 " />
                My Assets
              </span>
            </Link>
          </div>
          <div>
            <Link
              href="/purchases"
              onClick={closeDropdown}
              className="flex w-full items-center justify-between px-4 py-2.5 text-sm font-medium text-dark hover:bg-gray-50 hover:text-indigo-800"
            >
              <span className="flex items-center gap-2">
                <ShoppingBag className="h-5 w-5" />
                Purchases
              </span>
            </Link>
            <Link
              href="/payout"
              onClick={closeDropdown}
              className="flex w-full items-center justify-between px-4 py-2.5 text-sm font-medium text-dark hover:bg-gray-50 hover:text-indigo-800"
            >
              <span className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Payout
              </span>
            </Link>
          </div>
          <div>
            <button
              disabled={isLoggingOut}
              className={`flex w-full items-center justify-between px-4 py-2.5 text-sm font-medium text-dark 
    hover:bg-gray-50 hover:text-indigo-800 
    ${isLoggingOut ? "opacity-60 cursor-not-allowed" : ""}
  `}
              // onClick={handleSignOut}
              onClick={() => {
                closeDropdown();
                handleSignOut();
              }}
            >
              <span className="flex items-center gap-2">
                {isLoggingOut ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <LogOut className="h-5 w-5" />
                )}
                {isLoggingOut ? "Logging out..." : "Log out"}
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AccountDropdown4;
