"use client";

import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import ContactModal, { ContactContext } from "./ContactModal";

type OpenFn = (ctx?: ContactContext) => void;

const BusinessContactCtx = createContext<{ open: OpenFn } | null>(null);

export function useBusinessContact() {
  const ctx = useContext(BusinessContactCtx);
  if (!ctx) {
    throw new Error("useBusinessContact must be used within <BusinessContactProvider>");
  }
  return ctx;
}

export default function BusinessContactProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [context, setContext] = useState<ContactContext>({});

  const openModal = useCallback<OpenFn>(
    (ctx) => {
      setContext({
        interest: ctx?.interest,
        sourcePath: ctx?.sourcePath ?? pathname ?? undefined,
      });
      setOpen(true);
    },
    [pathname]
  );

  const value = useMemo(() => ({ open: openModal }), [openModal]);

  return (
    <BusinessContactCtx.Provider value={value}>
      {children}
      <ContactModal open={open} onOpenChange={setOpen} context={context} />
    </BusinessContactCtx.Provider>
  );
}
