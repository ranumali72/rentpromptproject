import UserAccountNav from './UserAccountNav';
import { getServerSideUser } from "@/lib/payload-utils";
import { cookies } from "next/headers";
import { buttonVariants } from "@/components/ui/button";
import Link from "next/link";
import NavLoginButtonWrapper from "./NavLoginButtonWrapper"; // Import the new client-side wrapper

const NavIteams = async () => {
  const nextCookies = cookies();
  const { user } = await getServerSideUser(nextCookies);

  return (
    <div className="flex md:ml-2 space-x-2 items-center md:mr-0">
      {!user && (
        <NavLoginButtonWrapper />
      )}

      <Link
        href='/sell'
        target="_blank"
        className={buttonVariants({
          variant: 'default',
        })}>
        <p className="text-base">Sell</p>
      </Link>

      <div className="pl-2">
        {user ? (<UserAccountNav user={user} />) : (
          null
        )}
      </div>
    </div>
  );
}

export default NavIteams;
