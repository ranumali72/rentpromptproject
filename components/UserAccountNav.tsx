"use client";

import { User } from "@/server/payload-types";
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

const UserAccountNav = ({ user }: { user: any }) => {
  const router = useRouter();
  const [currentPath, setCurrentPath] = useState<string | null>(null);
  const profileImage = user?.profileImage?.url ??  `https://th.bing.com/th/id/OIP.XV86Zs9u6Z-B5Z93-ZNB6gD6D6?rs=1&pid=ImgDetMain`
  const { signOut } = useAuth();

  useEffect(() => {
    setCurrentPath(window.location.pathname);
  }, []);
  
  //after signout, it returns to the previous path
  const handleSignOut = async () => {
    await signOut();
    router.push(`/sign-in?from=${encodeURIComponent(currentPath || '/')}`);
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
