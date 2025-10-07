"use client";

import { usePathname } from "next/navigation";
import React from "react";

export default function ConditionalMain({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isDashboard = pathname?.startsWith("/dashboard");

  const cls = isDashboard
    ? "flex-1 p-0 w-full mt-0"
    : "flex-1 pt-12 md:pt-24 lg:pt-28 pb-16 sm:pb-20 lg:pb-4 px-0 lg:px-6 w-full mt-0";

  return (
    <main className={cls}>
      <div className="w-full max-w-full overflow-hidden">{children}</div>
    </main>
  );
}

