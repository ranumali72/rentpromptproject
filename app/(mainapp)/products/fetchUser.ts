
import { cookies } from "next/headers";
import { getServerSideUser } from "@/lib/payload-utils";

export default async function fetchUser() {
  const nextCookies = await cookies();
  const response = await getServerSideUser(nextCookies);

  // if (response.status === 401) {
  //   toast.error("Session expired. Please log in again.");
  //   redirect('/sign-in');
  // }

  const { user } = response;
  // if (!user) {
  //   redirect("/sign-in");
  // }
  return user;
}
