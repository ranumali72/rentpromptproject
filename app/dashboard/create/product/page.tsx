"use client";

import React, { useEffect, useState } from "react";

import Chip from "@mui/material/Chip";
import Paper from "@mui/material/Paper";
// import TagFacesIcon from "@mui/icons-material/TagFaces";
import Image from "next/image";
import { log } from "console";
import Cookies from "js-cookie";
import { toast } from "sonner";
// import { Media } from "@/payload/collections/Media";
import { Step1 } from "@/components/productsteps/stepfirst";
import { Step2 } from "@/components/productsteps/steptwo";
import { Step3 } from "@/components/productsteps/stepthree";
import { Step4 } from "@/components/productsteps/stepfour";
import { useParams, useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import TopHeader from "@/components/ui/topheader";

import StepNavigation from "../../../../components/ui/dashboard/StepNavigation";


export default function MultiStepForm() {
    const router = useRouter();
  
  const [step, setStep] = useState(1);
  const [user, setUser] = useState();
  const searchParams = useSearchParams(); // Use this to get query parameters
  const id = searchParams.get("Id");
  // console.log("slug", id);
  const [formData, setFormData] = useState({
    product_type: "",
    name: "",
    description: "",
    price: 0,
    category: "",
    images: [],
    affiliated_with: "",
    needsApproval: false,
    listingCategory: "asset", // Default value for the new field
    product_files: null, // New field for product files
    slug: "",
  });
  
    const fetchUserData = async () => {
       try {
         const response = await fetch(
           `${process.env.NEXT_PUBLIC_SERVER_URL}/api/users/meapi`,
           {
             method: "GET",
           }
         );
         if (!response.ok) {
           throw new Error("Network response was not ok");
         }
         const data = await response.json(); 
         setUser(data.data);
       } catch (error) {
         console.error("Error fetching user data:", error);
       }
     };
   
     useEffect(() => {
       fetchUserData();
     }, []);


    // useEffect(() => {
    //   const timeout = setTimeout(() => {
    //     if (!user) { 
    //       router.push("/sign-in");
    //     }
    //   }, 4000); 
    
    //   return () => clearTimeout(timeout); 
    // }, [user]);
    

  useEffect(() => {
    // If there is a slug, fetch the product details based on the slug
    if (id) {
      setStep(4);
      const fetchProduct = async () => {
        try {
          const response = await fetch(`/api/products/${id}`); // Replace with your API endpoint
          // console.log("response", response);
          if (response.ok) {
            const productData = await response.json();
            // console.log("productData", productData);

            // Assuming the response is in a format similar to the formData shape
            setFormData({
              product_type: productData.product_type || "",
              slug: productData.slug || "",
              name: productData.name || "",
              description: productData.description || "",
              price: productData.price || 0,
              category: productData.category || "",
              images: productData.images || [],
              affiliated_with: productData.affiliated_with || "",
              needsApproval: productData.needsApproval || false,
              listingCategory: productData.listingCategory || "asset",
              product_files: productData.product_files || null,
            });
          } else {
            console.error("Failed to fetch product data.");
          }
        } catch (error) {
          console.error("Error fetching product:", error);
        }
      };

      fetchProduct();
    }
  }, [id]);



  const totalSteps = 4;

  const nextStep = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    }
  };

  const prevStep = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };
  // useEffect(() => {
  //   console.log("formData", formData);
  // });
  return (
    <>
      <TopHeader
        user={user}
        title="Create Product"
        buttonName="Products"
        // buttonLink="/dashboard/products"
      />

      <div className="flex-col flex items-center py-2 bg-dash-foreground rounded-lg md:m-6">
        <StepNavigation step={step} totalSteps={totalSteps}/>
        <div className="max-w-3xl w-full">
          {step === 1 && (
            <Step1
              nextStep={nextStep}
              formData={formData}
              setFormData={setFormData}
            />
          )}
          {step === 2 && (
            <Step2
              nextStep={nextStep}
              prevStep={prevStep}
              formData={formData}
              setFormData={setFormData}
            />
          )}
          {step === 3 && (
            <Step3
              nextStep={nextStep}
              formData={formData}
              setFormData={setFormData}
              prevStep={prevStep}
            />
          )}
          {step === 4 && (
            <Step4
              prevStep={prevStep}
              formData={formData}
              setFormData={setFormData}
            />
          )}
        </div>
      </div>
    </>
  );
}
