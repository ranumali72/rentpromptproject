'use client'

import React from 'react';
import { TQueryValidator } from '@/lib/validators/query-validator';
import { trpc } from '@/trpc/client';
import Link from 'next/link';
import RentListing from './ui/rentListing';
import { Rapp } from '@/server/payload-types';

interface RentReelProps {
  href?: string;
  query: TQueryValidator;
  filters?: { [key: string]: string[] };
  className?: string;
}

const FALLBACK_LIMIT = 4;

const RentReel: React.FC<RentReelProps> = ({ href, query, filters, className }) => {
  const { data: queryResults, isLoading } = trpc.getInfiniteRapps.useInfiniteQuery(
    {
      limit: query.limit ?? FALLBACK_LIMIT,
      query: { ...query, filters },
    },
    {
      getNextPageParam: (lastPage) => lastPage.nextPage,
    }
  );
  const classes = className;
  const rentProducts = queryResults?.pages.flatMap((page) => page.items) || [];

  let map: (Rapp | null)[] = [];
  if (rentProducts.length) {
    map = rentProducts;
  } else if (isLoading) {
    map = new Array<null>(query.limit ?? FALLBACK_LIMIT).fill(null);
  }

  return (
    <>
    {map.map((rentproduct, i) => (
              <RentListing key={`product-${i}`} rentproduct={rentproduct} index={i} className={classes}/>
            ))}
    </>
  );
};

export default RentReel;
