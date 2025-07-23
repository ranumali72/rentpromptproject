"use client";
import { GetServerSideProps } from "next";
import { usePathname } from "next/navigation";
import Footer from "@/components/Footer";

const FooterItems = () => {
  const pathname = usePathname();

  return (
    <div>
      {/* Only show footer on landing page (/) - other pages have their own footers */}
      {pathname === "/" ? (
        <Footer />
      ) : (
        ""
      )}
    </div>
  );
};

export default FooterItems;
