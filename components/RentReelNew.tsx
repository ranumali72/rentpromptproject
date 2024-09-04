"use client";

import React, { useEffect, useState } from "react";
import { TQueryValidator } from "@/lib/validators/query-validator";
import Link from "next/link";
import RentListing from "./ui/rentListing";
import { Rapp } from "@/server/payload-types";
import axios from "axios";
import { User } from "@/server/payload-types";

interface RentReelNewProps {
  href?: string;
  query: TQueryValidator;
  filters?: { [key: string]: string[] };
  className?: string;
  userId?: string;
}

const FALLBACK_LIMIT = 4;

const RentReelNew: React.FC<RentReelNewProps> = ({
  href,
  query,
  filters,
  className,
  userId
}) => {
  const [isLoading, setIsLoading] = useState(true);
  const [data, setData] = useState<any>();

//   useEffect(() => {
//     setIsLoading(true);
//     const fetchRapps = async () => {
//       const { data } = await axios.post(
//         `${process.env.NEXT_PUBLIC_SERVER_URL}/api2/rapps`,
//         //`${process.env.NEXT_PUBLIC_SERVER_URL}/api/api2/products`,
//         { limit: query.limit ?? FALLBACK_LIMIT, query: { ...query, filters } }
//       );
//       setData(data);
//       setIsLoading(false);
//     };
//     fetchRapps();
//   }, []);
//   const classes = className;
//   const rentProducts = data?.items || [];

//   let map: (Rapp | null)[] = [];
//   if (rentProducts.length) {
//     map = rentProducts;
//   } else if (isLoading) {
//     map = new Array<null>(query.limit ?? FALLBACK_LIMIT).fill(null);
//   }

//   const userSpace = map.filter((space) => {return((space?.user as User)?.id === userId)})
//   return (
//     <>
//             {userSpace.map((rentproduct, i) => (
//               <RentListing
//                 key={`product-${i}`}
//                 rentproduct={rentproduct}
//                 index={i}
//                 className={classes}
//                 component={"userPortfolio"}
//               />
//             ))}

//             {/* <div>
//               {map.map((rentproduct, i) => {
//                 return(
//                   <div>{JSON.stringify(rentproduct?.users?.id)}</div>
//                 );
//               })}
//             </div> */}
//     </>
//   );
// };

useEffect(() => {
  setIsLoading(true);
  const fetchRapps = async () => {
    const { data } = await axios.post(`/api2/rapps`, {
      limit: query.limit ?? FALLBACK_LIMIT,
      query: { ...query, filters },
    });
    setData(data);
    setIsLoading(false);
  };
  fetchRapps();
}, [query, filters]);

const classes = className;
const rentProducts = data?.items || [];

let map: (Rapp | null)[] = [];
if (rentProducts.length) {
  map = rentProducts;
} else if (isLoading) {
  map = new Array<null>(query.limit ?? FALLBACK_LIMIT).fill(null);
}

return (
  <>
    {map.map((rentproduct, i) => (
      <RentListing
        key={`product-${i}`}
        rentproduct={rentproduct}
        index={i}
        className={classes}
        component="userPortfolio"
      />
    ))}
  </>
);
};

export default RentReelNew;
