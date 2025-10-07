"use client"
import Header from '@/components/main/Header';
import { usePathname} from 'next/navigation';

const HeaderItems = ({user}) => {
  const pathname = usePathname();

  return (
    <div>
      {pathname.startsWith("/dashboard") ? "" : (
        <>
          <Header user ={user}/>
        </>
      )}
    </div>
  );
};


export default HeaderItems;
