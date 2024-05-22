"use client";

import { ConnectWithPeople } from "@/components/ConnectWithPeople";
import { BountySection } from "@/components/Bounty-section";
import CommunityHeroSec from "@/components/CommunityHeroSec";
import CommunityFeatures from "@/components/CommunityFeatures";
import CommunityMembers from "@/components/CommunityMembers";
import CommunityBlog from "@/components/CommunityBlog";
import CommunityAcademy from "@/components/CommunityAcademy";
import React from 'react';
import { GetStaticProps } from 'next';
import axios from 'axios';
import { Product } from '@/server/payload-types';


const fetchProducts = async (): Promise<Product[]> => {
  try {
    const response = await axios.get(`${process.env.NEXT_PUBLIC_PAYLOAD_API_URL}/products`);
    return response.data.docs;
  } catch (error) {
    console.error("Error fetching products:", error);
    return [];
  }
};


const page: React.FC = async () => {
  const products = await fetchProducts();
  // const copy = (button: any) => {
  //   if (button.code) {
  //     copyToClipboard(button.code);
  //     return;
  //   }
  //   let buttonString = reactElementToJSXString(button.component);

  //   if (buttonString) {
  //     const textToCopy = buttonString;
  //     copyToClipboard(textToCopy);
  //   }
  // };

  // const copyToClipboard = (text: string) => {
  //   navigator.clipboard
  //     .writeText(text)
  //     .then(() => {
  //       console.log("Text copied to clipboard:", text);
  //       toast.success("Copied to clipboard");
  //     })
  //     .catch((err) => {
  //       console.error("Error copying text to clipboard:", err);
  //       toast.error("Error copying to clipboard");
  //     });
  // };

  return (
    <>
      {/* ---------------------- Hero Section --------------------*/}
      <CommunityHeroSec />

      {products.map((product) => (
        <div key={product.id}>
          <div className="text-white text-3xl">{product.name}</div>
          <p>{product.description}</p>
          <p>Price: ${product.price}</p>
        </div>
      ))}

      {/* ----------------------  Divider --------------------*/}
      <div className="bg-gradient-to-r from-transparent via-neutral-300 dark:via-neutral-700 to-transparent mb-8 h-[1px] w-full" />

      {/* ----------------------  Features --------------------*/}
      <CommunityFeatures />
      
      {/* ----------------------  CommunityMembers --------------------*/}
      <CommunityMembers />

      {/* ---------------------- Connect with people --------------------*/}
      <ConnectWithPeople />

      {/* ----------------------- Bounties ------------------ */}
      <BountySection />

      {/*------------------------------------Blog Section-----------------------------------*/}
      <CommunityBlog />
      
      {/*------------------------------------Academy Section(Ayushi)----------------------------------*/}
      <CommunityAcademy />
      
    </>
  );
};

export default page;
