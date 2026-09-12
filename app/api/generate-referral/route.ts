
import { getServerSideUser } from "@/lib/payload-utils";
import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { withObservability } from "@/lib/observability/withObservability";

async function handler(req: NextRequest) {
  const { user } = await getServerSideUser(req.cookies);
  
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (user.referralCode) {
    return NextResponse.json({ referralCode: user.referralCode });
  }

  // Generate a short unique 6-char alphanumeric code (Matches Backend Hook Logic)
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Excludes I, 1, O, 0
  let newCode = '';
  for (let i = 0; i < 6; i++) {
      newCode += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  const token = req.cookies.get("payload-token")?.value;

  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/${user.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        referralCode: newCode,
      }),
    });

    if (!response.ok) {
        throw new Error("Failed to update user on backend");
    }

    const data = await response.json();

    return NextResponse.json({ referralCode: newCode });
  } catch (error) {
    console.error("Error generating referral code:", error);
    return NextResponse.json({ error: "Failed to update user" }, { status: 500 });
  }
}

export const POST = withObservability(handler, "POST")
