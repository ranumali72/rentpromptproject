"use client"
import { GetServerSideProps } from 'next';
import Header from '@/components/Header';
import SecondaryNav from '@/components/SecondaryNav';
import { usePathname} from 'next/navigation';


const HeaderItems = ( {user}) => {
  const pathname = usePathname();

  return (
    <div>
      {pathname.startsWith("/dashboard") ? "" : (
        <>
          <Header user ={user}/>
          {/* <SecondaryNav /> */}
        </>
      )}
    </div>
  );
};


export default HeaderItems;
