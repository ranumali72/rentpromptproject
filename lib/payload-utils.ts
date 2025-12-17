import { User } from "../server/payload-types";
import { ReadonlyRequestCookies } from "next/dist/server/web/spec-extension/adapters/request-cookies";
import { NextRequest } from "next/server";

export const getServerSideUser = async (
  cookies: NextRequest["cookies"] | ReadonlyRequestCookies
) => {
  const token = cookies.get("payload-token")?.value;
  if (!token) {
    return {
      status: 401,
      message: "Authentication token missing",
    };
  }
  const meRes = await fetch(
    `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      // Ensure cookies are sent
    }
  );

  if (meRes.status === 401) {
    return {
      status: 401,
      message: "Unauthorized: Session expired",
    };
  }

  try {
    const data = await meRes.json();
    const user = data.data as User;
    return {
      status: 200,
      user,
    };
  } catch (error) {
     console.error("Failed to parse user data JSON. Status:", meRes.status);
    //  const text = await meRes.text(); // Attempt to read text for debugging (commented out to avoid double body read if json() consumed it partially? No, json() consumes body.)
    // But since json() failed, we can't read it again usually? 
    // Actually if json() fails, body is used.
     return {
         status: meRes.status,
         message: "Failed to fetch user data (Invalid JSON response)",
         user: null
     };
  }
};
