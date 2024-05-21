"use client"
import * as React from "react"
import { useState } from "react"
import { cn } from "@/lib/utils"
// import { useMediaQuery } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import Image from "next/image"

const BottomGradient = () => {
  return (
    <>
      <span className="group-hover/btn:opacity-100 block transition duration-500 opacity-0 absolute h-px w-full -bottom-px inset-x-0 bg-gradient-to-r from-transparent via-cyan-500 to-transparent" />
      <span className="group-hover/btn:opacity-100 blur-sm block transition duration-500 opacity-0 absolute h-px w-1/2 mx-auto -bottom-px inset-x-10 bg-gradient-to-r from-transparent via-indigo-500 to-transparent" />
    </>
  );
};



export function DrawerDialogDemo() {
  const [open, setOpen] = React.useState(false)
//   const isDesktop = useMediaQuery("(min-width: 768px)")

//   if (isDesktop) {
//     return (
//       <Dialog open={open} onOpenChange={setOpen}>
//         <DialogTrigger asChild>
//           <Button variant="outline">Edit Profile</Button>
//         </DialogTrigger>
//         <DialogContent className="sm:max-w-[425px]">
//           <DialogHeader>
//             <DialogTitle>Edit profile</DialogTitle>
//             <DialogDescription>
//               Make changes to your profile here. Click save when you are done.
//             </DialogDescription>
//           </DialogHeader>
//           <ProfileForm />
//         </DialogContent>
//       </Dialog>
//     )
//   }

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger asChild>
        <Button variant="outline">Drawer</Button>
      </DrawerTrigger>
      <DrawerContent>
        <div className="flex flex-cols-2 w-full justify-center items-center">
        <ProfileForm className="px-4" />
        </div>
      </DrawerContent>
    </Drawer>
  )
}

function ProfileForm({ className }: React.ComponentProps<"form">) {
  const [activeImage, setActiveImage] = useState("/img/prompt1.png"); // Initialize active image state

  // Function to handle click on other images
  const handleImageClick = (imageSrc: string) => {
    setActiveImage(imageSrc); // Set clicked image as active
  };


  return (
    <div className={cn("grid grid-cols-2 align-top items-start w-full gap-10 mt-5 mb-5", className)}>
      <div className="grid md:grid-cols-2 gap-none md:gap-10 w-full">
        <Image
          src={activeImage}
          className="h-auto md:w-96 w-full object-cover object-center rounded-lg gap-10 !m-0 !p-0 transition-opacity duration-300 hover:opacity-100"
          height="400"
          width="400"
          alt="thumbnail"
        />
         <div className="grid grid-cols-4 md:grid-cols-2 gap-1 mt-3">
          {/* Map through other images and render them */}
          {["/img/prompt1.png", "/img/prompt4.png", "/img/prompt3.png","/img/prompt6.png"].map((imageSrc, index) => (
            <div key={index} onClick={() => handleImageClick(imageSrc)}>
              <Image
                src={imageSrc}
                className={`w-auto object-cover object-center rounded-lg gap-10 !m-0 !p-0 transition-opacity duration-300  ${
                  activeImage === imageSrc ? 'border-2 border-indigo-500' : ''}` // Add border if image is active
                }
                height="100"
                width="100"
                alt="thumbnail"
              />
            </div>
          ))}
        </div>
      </div>
      <div className="gap-5">
      <DrawerTitle className="mb-3">Product</DrawerTitle>
      <DrawerTitle className="mb-3">@username</DrawerTitle>

      <DrawerDescription className="mb-3 h-auto md:h-48">
        Make changes to your profile here. Click save when you nare done.
      </DrawerDescription>
      <div className="md:grid md:grid-cols-2 gap-3 justify-end ">
        <button className="bg-white relative group/btn px-2 block w-ful text-indigo-600 rounded-md h-10 w-full mb-3 font-medium text-xs md:text-lg">
          Add to Cart
          <BottomGradient />
        </button>
        <button className="bg-gradient-to-br relative group/btn from-indigo-600 to-indigo-700 block w-full text-white rounded-md h-10 font-medium text-xs md:text-lg">
          Try Now
          <BottomGradient />
        </button>
      </div>
      </div>
    </div>
  );
}
