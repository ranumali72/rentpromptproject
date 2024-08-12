// "use client";
// import { Bounty, User } from "@/server/payload-types";
// import React, { useEffect, useState } from "react";
// import { toast } from 'sonner'
// import {
//   Dialog,
//   DialogContent,
//   DialogDescription,
//   DialogFooter,
//   DialogHeader,
//   DialogTitle,
//   DialogTrigger,
//   DialogClose
// } from "@/components/ui/dialog"
// import { Input } from "@/components/ui/input"
// import { Label } from "@/components/ui/label"
// import { Button } from "@/components/ui/button";
// import { any } from "zod";
// import { Send, X } from "lucide-react";
// import Edit_bounty from "./Edit_bounty";
// import axios from "axios";
// import { Bounties } from "@/payload/collections/Bounties";
// import Link from "next/link";
// import { sync } from "framer-motion";
// import { redirect } from "next/dist/server/api-utils";
// import BountyShareButton from "./BountyShareButton";

// interface PageProps {
//   bounty: any;
//   index: number;
//   user: User | null;
//   bountyStatus: string;
// }

// const ApplyBounty: React.FC<PageProps> = ({ index, bountyStatus,  bounty, user }) => {

//   //--------------------------------------------------deleting bounty--------------------------------------------------------- 
//   const deleteBounty = async (bounty:Bounty) => {
//     try {
//       const res = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/api/bounties/${bounty.id}`, {
//         method: "DELETE",
//         credentials: "include",
//         headers: {
//           "Content-Type": "application/json",
//         },
//       });
//       const data = await res.json();
//       // console.log('bounty deleted response:', data)

//       if (res.ok) {
//         toast.success("Bounty deleted successfully");
//         window.location.href = '/bounties'; // 
//       } else {
//         // console.error("error:",await res.json());
//         toast.error(data.errors[0].message);
//         }
      
//     } catch (err) {
//       console.log(err);
//     }
//   }

//   //---------------------------for copying the url ------------------------
//   const [copied, setCopied] = useState(false);

//   const copyURLToClipboard = () => {
//     const url = window.location.href;
//     navigator.clipboard.writeText(url).then(() => {
//       setCopied(true);
//       toast.message("URL copied")
//       setTimeout(() => {
//         setCopied(false);
//       }, 500); 
//     })
//   };

//   //--------------------------------------update code here ---------------------------------------------------
//   const [isApplied, setIsApplied] = useState<boolean>(false);
//   const [dialogOpen, setDialogOpen] = useState(false);
  
//   useEffect(() => {
//     if (bounty && Array.isArray(bounty.applicants) && user) {
//       if (bounty.applicants.some((applicant: any) => applicant.userId?.id === user.id)) {
//         setIsApplied(true);
//       }
//     }
//   }, [bounty, user]);

//   const message = async(e:any) => {
//     const currentDate = new Date();
//     const bountyDate = new Date(bounty.completionDate);

//     const completionDateTime = new Date(bountyDate).setHours(0, 0, 0, 0);
//     const currentDateTime = currentDate.setHours(0, 0, 0, 0);
    
//     if (!user || !user.id) 
//       {
//       toast.error("Please login to apply in bounty.");
//       setDialogOpen(false); 
//       return;
//     }
//     if (isApplied) {
//       toast.error("Already Applied")
//       setDialogOpen(false); 
//       return;
//     }
//     if (completionDateTime >= currentDateTime)
//       {
//         setDialogOpen(true); 
//         return;
//       }
//     if (currentDate > bountyDate)
//     {
//       toast.error("Bounty has expired")
//       setDialogOpen(false); 
//       return;
//     }
//     else
//     {
//     setDialogOpen(true);
//     }
//     return
//   }

//   const [phone, setNumber] = useState('');
//   const [linkedin, setLinkedInId] = useState('');
//   const [approach , setapproach] = useState('');

//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     const updatedApplicant = {
//       userId: user.id,
//       //status: "applied",
//       phone,
//       linkedin,
//       approach,
//     };
//     // console.log("bounty id",bounty.id);
//     try {
//       const { data: existingBounty } = await axios.get(
//         `${process.env.NEXT_PUBLIC_SERVER_URL}/api/bounties/${bounty.id}`
//       );
  
//       // If applicants already exist, copy them; otherwise, create a new array
//       const newUpdatedApplicants = existingBounty.applicants
//         ? [...existingBounty.applicants, updatedApplicant]
//         : [updatedApplicant];
  
//       // Update the bounty with the new list of applicants
//       await axios.patch(
//         `${process.env.NEXT_PUBLIC_SERVER_URL}/api/bounties/${bounty.id}`,
//         { applicants: newUpdatedApplicants }
//       );
//       toast.message('Applied successfully!');
//       setIsApplied(true);
//       window.location.reload();
//       // console.log("user",user.id);
//     } 
//     catch (error) {
//        console.error('Error in applying:', error);
//       toast.error('Failed to apply.');
//     }
//   };

//   return (
//     <>
//       <div className="flex flex-wrap gap-2">
//       {user && user.id === bounty?.user.id ? (
//     <div className="flex gap-1">
//       <Edit_bounty  
//         bounty={bounty}
//         handleEdit={bounty} 
//         user={null} 
//         bountyStatus={""}       
//        />

//       <Dialog> 
//       <DialogTrigger asChild>
//       <Button
//           variant="outline"
//           className="bg-indigo-900 px-2 hover:bg-white hover:text-indigo-900 "
//       >
//         Delete
//       </Button>

//        </DialogTrigger>
//         <DialogContent>
//           <div>
//             <h1 className="text-center text-bold py-2 text-lg md:text-2xl">  Are you sure want to delete bounty? </h1>
//               <div className="flex justify-center">
//                 <Button
//                   onClick={(e) => {
//                   deleteBounty(bounty);
//                   }}  
//                   variant="outline"
//                   className="bg-white text-indigo-700 px-2 py-1 hover:bg-indigo-800"
//                 >
//                 Continue
//                 </Button>
//               </div>
//           </div>
//         </DialogContent>
//       </Dialog>
//     </div>

//       ) : (
//     <Dialog open={dialogOpen}>
//     <DialogTrigger asChild>
//       <Button
//         onClick={message}
//         variant="outline"
//         className="bg-indigo-900 text-white px-2 py-1 hover:bg-indigo-800"
//       > 
//        {isApplied ? "Applied"  : "Apply"}  
//       </Button>
//       </DialogTrigger>  

//       {/* <Dialog open={dialogOpen}> */}
//       <DialogContent className="sm:max-w-[425px] text-center justify-between font-bold shadow-md">
//       <button onClick={() => setDialogOpen(false)} 
//         className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100">
//            <X size={15} />
//       </button>
//         <DialogHeader>
//           <DialogTitle className="text-center">Enter details to apply</DialogTitle>
//         </DialogHeader>

//       {/*  -----------------------------------------form -------------------------------------------- */}
//       <form onSubmit={handleSubmit} className="max-w-md mx-auto p-4 rounded-lg">
//       <div className="mb-4 flex flex-wrap">
//         <label htmlFor="number" className="block text-white font-normal mb-1">
//           Phone Number : <sup className="text-red-500 font-bold">*</sup>
//         </label>
//         <input
//           type="text"
//           id="number"
//           value={phone}
//           onChange={(e) => setNumber(e.target.value)} 
//           required
//           className="flex  shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
//         />
//       </div>
//       <div className="mb-4 flex flex-wrap">
//         <label htmlFor="linkedInId" className=" block text-white font-normal mb-1">
//           LinkedIn ID :
//         </label>
//         <input
//           type="text"
//           id="linkedInId"
//           value={linkedin}
//           onChange={(e) => setLinkedInId(e.target.value)}
//           className="flex shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
//         />
//       </div>
//       <div className="mb-4 flex flex-wrap">
//         <label htmlFor="linkedInId" className=" block text-white font-normal mb-1">
//           Approach for the solution : <sup className="text-red-500 font-bold">*</sup>
//         </label>
//         <textarea
//           id="approach"
//           value={approach}
//           onChange={(e) => setapproach(e.target.value)}
//           required
//           className="flex shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
//         />
//       </div>
//       <div className="flex py-2">
//         <label htmlFor="termsAccepted" className="flex items-center gap-1 font-normal">
//           <input
//             type="checkbox"
//             id="termsAccepted"
//             name="termsAccepted"
//            // checked={formData.termsAccepted}
//             //onChange={handleChange}
//             required
//             className="h-4 w-4"
//           />
//           <Link href={"/bountytandc"} className=" hover:text-blue-500" target="_blank">
//           Accept Terms and Conditions
//           </Link>
//         </label>
//       </div>
//       <div className="items-center justify-between py-4">
//         <button
//           type="submit"
//           className="bg-white text-indigo-900 rounded-l hover:bg-indigo-500 hover:text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline transition-all duration-200"
//         >
//         APPLY
//         </button>
//       </div>
//     </form>
//     </DialogContent>
//     </Dialog>
// )}

// </div>
    
// </>
//   );
// };

// export default ApplyBounty;
















"use client";
import { Bounty, User } from "@/server/payload-types";
import React, { useEffect, useState } from "react";
import { toast } from 'sonner'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button";
import { any } from "zod";
import { Send, X } from "lucide-react";
import Edit_bounty from "./Edit_bounty";
import axios from "axios";
import { Bounties } from "@/payload/collections/Bounties";
import Link from "next/link";
import { sync } from "framer-motion";
import { redirect } from "next/dist/server/api-utils";
import BountyShareButton from "./BountyShareButton";

interface PageProps {
  bounty: any;
  index: number;
  user: User | null;
  bountyStatus: string;
}

const ApplyBounty: React.FC<PageProps> = ({ index, bountyStatus,  bounty, user }) => {

  //--------------------------------------------------deleting bounty--------------------------------------------------------- 
  const deleteBounty = async (bounty:Bounty) => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/api/bounties/${bounty.id}`, {
        method: "DELETE",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
      });
      const data = await res.json();
      // console.log('bounty deleted response:', data)

      if (res.ok) {
        toast.success("Bounty deleted successfully");
        window.location.href = '/bounties'; // 
      } else {
        // console.error("error:",await res.json());
        toast.error(data.errors[0].message);
        }
      
    } catch (err) {
      console.log(err);
    }
  }

  //---------------------------for copying the url ------------------------
  const [copied, setCopied] = useState(false);

  const copyURLToClipboard = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      toast.message("URL copied")
      setTimeout(() => {
        setCopied(false);
      }, 500); 
    })
  };

  //--------------------------------------update code here ---------------------------------------------------
  const [isApplied, setIsApplied] = useState<boolean>(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  
  useEffect(() => {
    if (bounty && Array.isArray(bounty.applicants) && user) {
      if (bounty.applicants.some((applicant: any) => applicant.userId?.id === user.id)) {
        setIsApplied(true);
      }
    }
  }, [bounty, user]);

  const message = async(e:any) => {
    const currentDate = new Date();
    const bountyDate = new Date(bounty.completionDate);

    const completionDateTime = new Date(bountyDate).setHours(0, 0, 0, 0);
    const currentDateTime = currentDate.setHours(0, 0, 0, 0);
    
    if (!user || !user.id) 
      {
      toast.error("Please login to apply in bounty.");
      setDialogOpen(false); 
      return;
    }
    if (isApplied) {
      toast.error("Already Applied")
      setDialogOpen(false); 
      return;
    }
    if (completionDateTime >= currentDateTime)
      {
        setDialogOpen(true); 
        return;
      }
    if (currentDate > bountyDate)
    {
      toast.error("Bounty has expired")
      setDialogOpen(false); 
      return;
    }
    else
    {
    setDialogOpen(true);
    }
    return
  }

  const [phone, setNumber] = useState('');
  const [linkedin, setLinkedInId] = useState('');
  const [approach , setapproach] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [linkedinError, setLinkedInError] = useState('');
  const [approachError, setApproachError] = useState('');

  const [termsAccepted, setTermsAccepted] = useState(false);
const [termsError, setTermsError] = useState('');

  const validateForm = () => {
    const phoneRegex = /^[0-9]{10}$/;
    const linkedinRegex = /^(https?:\/\/)?(www\.)?linkedin\.com\/in\/[a-zA-Z0-9_-]+(\/)?$/;
  
    if (!phoneRegex.test(phone)) {
      setPhoneError('Please enter a valid 10-digit phone number.');
      setLinkedInError('');
      setApproachError('');
      return false;
    } else {
      setPhoneError('');
    }
  
    if ( !linkedinRegex.test(linkedin)) {
      setLinkedInError('Please enter a valid LinkedIn URL.');
      setApproachError('');
      return false;
    } else {
      setLinkedInError('');
    }
  
    if (!approach.trim()) {
      setApproachError('Please provide your approach for the solution.');
      return false;
    } else {
      setApproachError('');
    }

    if (!termsAccepted) {
      setTermsError('You must accept the terms and conditions.');
     return false;
    } else {
      setTermsError('');
    }
  
  
    return true;
  };
  
  
  const handleSubmit = async (e) => {
    e.preventDefault();


    if (!validateForm()) return;

    const updatedApplicant = {
      userId: user.id,
      //status: "applied",
      phone,
      linkedin,
      approach,
    };
    // console.log("bounty id",bounty.id);
    try {
      const { data: existingBounty } = await axios.get(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/bounties/${bounty.id}`
      );
  
      // If applicants already exist, copy them; otherwise, create a new array
      const newUpdatedApplicants = existingBounty.applicants
        ? [...existingBounty.applicants, updatedApplicant]
        : [updatedApplicant];
  
      // Update the bounty with the new list of applicants
      await axios.patch(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/bounties/${bounty.id}`,
        { applicants: newUpdatedApplicants }
      );
      toast.message('Applied successfully!');
      setIsApplied(true);
      window.location.reload();
      // console.log("user",user.id);
    } 
    catch (error) {
      // console.error('Error in applying:', error);
      toast.error('Failed to apply.');
    }
  };

  return (
    <>
      <div className="flex flex-wrap gap-2">
      {user && user.id === bounty?.user.id ? (
    <div className="flex gap-1">
      <Edit_bounty  
        bounty={bounty}
        handleEdit={bounty} 
        user={null} 
        bountyStatus={""}       
       />

      <Dialog> 
      <DialogTrigger asChild>
      <Button
          variant="outline"
          className="bg-indigo-900 px-2 hover:bg-white hover:text-indigo-900 "
      >
        Delete
      </Button>

       </DialogTrigger>
        <DialogContent>
          <div>
            <h1 className="text-center text-bold py-2 text-lg md:text-2xl">  Are you sure want to delete bounty? </h1>
              <div className="flex justify-center">
                <Button
                  onClick={(e) => {
                  deleteBounty(bounty);
                  }}  
                  variant="outline"
                  className="bg-white text-indigo-700 px-2 py-1 hover:bg-indigo-800"
                >
                Continue
                </Button>
              </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>

      ) : (
    <Dialog open={dialogOpen}>
    <DialogTrigger asChild>
      <Button
        onClick={message}
        variant="outline"
        className="bg-indigo-900 text-white px-2 py-1 hover:bg-indigo-800"
      > 
       {isApplied ? "Applied"  : "Apply"}  
      </Button>
      </DialogTrigger>  

      {/* <Dialog open={dialogOpen}> */}
      <DialogContent className="sm:max-w-[425px] text-center justify-between font-bold shadow-md">
      <button onClick={() => setDialogOpen(false)} 
        className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100">
           <X size={15} />
      </button>
        <DialogHeader>
          <DialogTitle className="text-center">Enter details to apply</DialogTitle>
        </DialogHeader>

      {/*  -----------------------------------------form -------------------------------------------- */}
      <form onSubmit={handleSubmit} className="max-w-md mx-auto p-4 rounded-lg">
      <div className="mb-4 flex flex-wrap">
        <label htmlFor="number" className="block text-white font-normal mb-1">
          Phone Number : <sup className="text-red-500 font-bold">*</sup>
        </label>
        <input
          type="text"
          id="number"
          value={phone}
          onChange={(e) => setNumber(e.target.value)} 
          // required
          className="flex  shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
        />
        {phoneError && <p className="text-red-500 text-sm">{phoneError}</p>}
      </div>
      <div className="mb-4 flex flex-wrap">
        <label htmlFor="linkedInId" className=" block text-white font-normal mb-1">
          LinkedIn ID :
        </label>
        <input
          type="text"
          id="linkedInId"
          value={linkedin}
          onChange={(e) => setLinkedInId(e.target.value)}
          className="flex shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
        />
         {linkedinError && <p className="text-red-500 text-sm">{linkedinError}</p>}
      </div>
      <div className="mb-4 flex flex-wrap">
        <label htmlFor="linkedInId" className=" block text-white font-normal mb-1">
          Approach for the solution : <sup className="text-red-500 font-bold">*</sup>
        </label>
        <textarea
          id="approach"
          value={approach}
          onChange={(e) => setapproach(e.target.value)}
          // required
          className="flex shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
        />
         {approachError && <p className="text-red-500 text-sm">{approachError}</p>}
      </div>
      <div className="flex py-2">
        <label htmlFor="termsAccepted" className="flex items-center gap-1 font-normal">
          <input
            type="checkbox"
            id="termsAccepted"
            name="termsAccepted"
           // checked={formData.termsAccepted}
            //onChange={handleChange}
            // required
            checked={termsAccepted}
            onChange={(e) => setTermsAccepted(e.target.checked)}
            className="h-4 w-4"
          />
          <Link href={"/bountytandc"} className=" hover:text-blue-500" target="_blank">
          Accept Terms and Conditions
          </Link>
        </label>
        {termsError && <p className="text-red-500 text-sm">{termsError}</p>}
      </div>
      <div className="items-center justify-between py-4">
        <button
          type="submit"
          className="bg-white text-indigo-900 rounded-l hover:bg-indigo-500 hover:text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline transition-all duration-200"
        >
        APPLY
        </button>
      </div>
    </form>
    </DialogContent>
    </Dialog>
)}

</div>
    
</>
  );
};

export default ApplyBounty;





