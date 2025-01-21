
import { cookies } from "next/headers";
import { getServerSideUser } from "@/lib/payload-utils";

export default async function fetchUser() {
  const nextCookies = cookies();
  const { user } = await getServerSideUser(nextCookies);
  return user;
}
