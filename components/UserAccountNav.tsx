"use client";

import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from "next/link";
import { useAuth } from "@/app/hooks/use-auth";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { SpaceModal } from "@/components/SpaceModal";
import { toast } from "sonner";

const UserAccountNav = ({ user }: { user: any }) => {
  const router = useRouter();
  const [currentPath, setCurrentPath] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const profileImage =
    user?.profileImage?.url ??
    `https://th.bing.com/th/id/OIP.XV86Zs9u6Z-B5Z93-ZNB6gD6D6?rs=1&pid=ImgDetMain`;
  const { signOut } = useAuth();

  // After sign-out, it returns to the previous path
  const handleSignOut = async () => {
    const currentPath = window.location.pathname + window.location.search; // Include the search parameters
    await signOut();
    router.push(`/sign-in?from=${encodeURIComponent(currentPath)}`);
  };
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild className="overflow-visible">
        <Avatar className="cursor-hand shadow-md shadow-[#1e1b4b] shadow-blue-500/50">
          <AvatarImage
            className="rounded-full hover:ring-1 hover:ring-offset-2 hover:ring-offset-blue-300"
            src={profileImage}
            // src="https://th.bing.com/th/id/OIP.XV86Zs9u6Z-B5Z93-ZNB6gD6D6?rs=1&pid=ImgDetMain"
          />
          <AvatarFallback>{user.email.slice(0, 2)}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>

      <DropdownMenuContent className="bg-card pt-3 rounded" align="end">
        <div className="flex items-center justify-start gap-2 pb-3 px-3">
          <div className="flex flex-col space-y-0.5 leading-none">
            <p className="font-medium text-sm text-white">
              {/* <p className='font-medium text-sm text-primary'> */}

              {user.email}
            </p>
          </div>
        </div>

        <DropdownMenuSeparator className="bg-white/40" />
        <DropdownMenuItem asChild>
          <Link className="hover:bg-black/5" href="/profile">
            Profile
          </Link>
        </DropdownMenuItem>

        <DropdownMenuItem asChild>
          <Link className="hover:bg-black/5" href="/sell" target="_blank">
            Dashboard
          </Link>
        </DropdownMenuItem>

        {/* <DropdownMenuItem asChild> */}
        <DropdownMenuItem asChild>
          <Link className="hover:bg-black/5" href="/payout" target="_blank">
            Payout
          </Link>
        </DropdownMenuItem>
        {/* <p className=" flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none focus:bg-accent data-[state=open]:bg-accent hover:bg-[#3730a3]" onClick={() => setIsModalOpen(true)}>
            Payout
          </p> */}

        {/* </DropdownMenuItem> */}

        {isModalOpen && (
          <SpaceModal
            title=""
            description=""
            isOpen={isModalOpen}
            onClose={() => {
              setIsModalOpen(false);
              setErrorMessage(null); // Reset error message on close
            }}
          >
            <div className="space-y-3 py-2 pb-2">
              <p className="text-xl font-normal">
                Join discord and Provide the necessary details, such as bank
                account information. After entering your details, request a
                payout. The amount will be processed and transferred to your
                bank account.
              </p>
              <p className="animate-pulse text-yellow-200 font-medium">
                *Minimum 500 Credits balance required for Payout!
              </p>
              {errorMessage && <p className="text-red-500">{errorMessage}</p>}
              <div className="pt-6 space-x-2 flex items-center justify-end">
                <Button variant="outline" onClick={() => setIsModalOpen(false)}>
                  Close
                </Button>
                <Link
                  href="https://discord.com/channels/1179720072370065428/1274035992449519690"
                  target="_blank"
                  onClick={(e) => {
                    if (user.coinBalance < 500) {
                      e.preventDefault(); // Prevent navigation
                      toast.warning("You need at least 500 credits to payout.");
                    }
                  }}
                >
                  <Button variant="outline" disabled={user.coinBalance < 500}>
                    Join Discord
                  </Button>
                </Link>
              </div>
            </div>
          </SpaceModal>
        )}

        <DropdownMenuItem asChild>
          <Link className="hover:bg-black/5" href="/purchases">
            Purchases
          </Link>
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={handleSignOut}
          className="cursor-pointer hover:bg-black/5"
        >
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default UserAccountNav;
