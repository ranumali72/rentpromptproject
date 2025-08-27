// app/academy/layout.tsx
import React from "react";

export default function AcademyLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="academy-wrapper">
      {/* ✅ No Navbar or Sidebar here */}
      {children}
    </div>
  );
}
