
import Cart from "./Cart";
import UserAccountNav from './UserAccountNav'
import { getServerSideUser } from "@/lib/payload-utils";
import { cookies } from "next/headers"
import { Button, buttonVariants } from "@/components/ui/button";
import Link from "next/link";

const NavIteams =async () => {
    const nextCookies = cookies()
    const { user } = await getServerSideUser(nextCookies)  
    
    return (
        <div className="flex md:ml-2 space-x-2 items-center md:mr-0">
            {user ? null : (
              <Link
                href='/sign-in'
                className={buttonVariants({
                  variant: 'ghost',
                })}>
                <p className="text-base">Login</p>
              </Link>
            )}

            
              <Link
                href='/sell'
                target="_blank"
                className={buttonVariants({
                  variant: 'default',
                })}>
                <p className="text-base">Sell</p>
              </Link>
            

            {/* {user ? <Cart/>: null}  */}

            <div className="pl-2">
              {user ? (<UserAccountNav user={user} />): (
              null )}  
            </div>
              
             
            {/* <Link href="/profile">
              <Avatar>
                <AvatarImage src="https://th.bing.com/th/id/OIP.XV86Zs9u6Z-B5Z93-ZNB6gD6D6?rs=1&pid=ImgDetMain" />
                <AvatarFallback>CN</AvatarFallback>
              </Avatar>
            </Link> */}
             
            
          </div>
    )
  }
  
  export default NavIteams
