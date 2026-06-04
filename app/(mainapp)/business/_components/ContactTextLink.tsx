"use client";

import React from "react";
import { useBusinessContact } from "./ContactProvider";

export default function ContactTextLink({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { open } = useBusinessContact();
  return (
    <button type="button" onClick={() => open()} className={className}>
      {children}
    </button>
  );
}
