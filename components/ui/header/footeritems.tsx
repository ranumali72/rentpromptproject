"use client";
import { GetServerSideProps } from "next";
import { usePathname } from "next/navigation";
import Footer from "@/components/Footer";

const FooterItems = () => {
  const pathname = usePathname();

  return (
    <div>
      {pathname.startsWith("/dashboard") ? (
        ""
      ) : (
        <>
          {/* <Header user ={user}/>
          <SecondaryNav /> */}
          <Footer />
        </>
      )}
    </div>
  );
};

export default FooterItems;
