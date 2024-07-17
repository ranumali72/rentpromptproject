"use client";
import { Bounty } from "@/server/payload-types";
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
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button";
import { any } from "zod";
import { Send } from "lucide-react";
import Edit_bounty from "./Edit_bounty";
import axios from "axios";
import { Bounties } from "@/payload/collections/Bounties";

interface PageProps {
  bounty: any;
  index: number;
  user: User | null;
  bountyStatus: string;
  
}

type User = {
  id: string;
  user: User | null;
  bounties: string[];
  coinBalance: number;
};

const ApplyBounty: React.FC<PageProps> = ({ index, bountyStatus,  bounty }) => {

  //------------------------------------------getting logged in user-----------------------------------------
  const [loading, setLoading] = useState<boolean>(true);
  const [user, setUser] = useState<User | null>(null);
  const [userId, setUserId ] = useState("");
  const [myBounties, setMyBounties] = useState<Bounty[]>([]);
  
  useEffect(() => {
    fetch(`/api/users/me`) 
    .then((res) => res.json())
    .then((data) => 
      {
        if (!data) 
          { setLoading(false); } 
         else 
          {
           console.log(data)
           setUser(data?.user)
           console.log("USER DATA;", data.user)
           setUserId(data?.user?.id);
           setMyBounties(data?.user?.bounties || []);
          }
      });
    }, []);

  const [isApplied, setIsApplied] = useState<boolean>(false);
  
  useEffect(() => {
    if (bounty && Array.isArray(bounty.applicants) && user) {
      if (bounty.applicants.some((applicant: any) => applicant.userId === user.id)) {
        setIsApplied(true);
      }
    }
  }, [bounty, user]);

  const message = async() => {
    if (!user || !user.id) {
      toast.error("Please login to apply in bounty.");
      return;
    }
    if (isApplied) {
      toast.error("Already Applied")
      return;
    }
  }

  const registerUser = async() => {
    if (!user || !user.id) {
      toast.error("Please login to apply in bounty.");
      return;
    }
    if (isApplied) {
      toast.error("Already Applied")
      return;
    }
    try {
      const payload = {
        completionDate: bounty.completionDate || null,
        bountyType: bounty.bountyType,
        tags: bounty.tags,
        applicants: [...bounty.applicants, { userId: user.id }],
      };
    
      const req = await fetch(`/api/bounties/${bounty.id}`, {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      if (req.ok) {
        setIsApplied(true);
      } else {
        console.error(await req.json());
      }
    } catch (err) {
      console.log(err);
    }
  }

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
      console.log('bounty deleted response:', data)

      if (res.ok) {
        toast.success("Bounty deleted successfully");
        window.location.href = '/bounties'; // Navigate to /bounties after successful deletion
        // onDelete(bounty); // Call the onDelete callback to update the state in the parent component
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
      toast.error("URL copied")
      setTimeout(() => {
        setCopied(false);
      }, 500); 
    })
  };

  //--------------------------------------update code here ---------------------------------------------------
  const [phone, setNumber] = useState('');
  const [linkedin, setLinkedInId] = useState('');

  // const handleSubmit = async (e:any) => {
  //      e.preventDefault();
  //   if (!user || !user.id) {
  //     toast.error("Please login to apply in bounty.");
  //     return;
  //   }
  //   if (isApplied) {
  //     toast.error("Already Applied")
  //     return;
  //   }
  //   try {
  //     const payload = {
  //       completionDate: bounty.completionDate || null,
  //       bountyType: bounty.bountyType,
  //       tags: bounty.tags,
  //       // applicants: [...bounty.applicants, { userId: user.id }  , phone , linkedin],
  //       applicants: [...bounty.applicants , phone , linkedin],
  //     };
  //     const req = await fetch(`http://localhost:3000/api/bounties/${bounty.id}`, {
  //       method: "PATCH",
  //       credentials: "include",
  //       headers: {
  //         "Content-Type": "application/json",
  //       },
  //       body: JSON.stringify(payload),
  //     });
  //     if (req.ok) {
  //       setIsApplied(true);
  //     } else {
  //       console.error(await req.json());
  //     }
  //   } catch (err) {
  //     console.log(err);
  //   }
  // }

  const handleSubmit = async (e:any) => {
    e.preventDefault();

  const applicantData = {
    phone,
    linkedin
  };

  try {
    const response = await axios.patch(`http://localhost:3000/api/bounties/${bounty.id}`, {
      applicant: applicantData
    },
    {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
      }
    }
  );

    if (response.status === 200) {
      alert('Applicant updated successfully!');
      console.log("updated");
    } else {
      alert('Failed to update applicant.');
    }
  } 
  catch (error) {
    console.error('Error updating applicant:', error);
    alert('An error occurred. Please try again.');
  }
};


    

  return (
    <>
      {user && user.id === bounty?.user.id ? (
      <div className="flex flex-wrap gap-2">
      <Button className="bg-indigo-700 text-white hover:bg-white hover:text-indigo-900 px-2" onClick={copyURLToClipboard}>
        <Send />
      </Button>

      <Edit_bounty  
        bounty={bounty}
        handleEdit={bounty} 
        user={null} 
        bountyStatus={""}    
        // index={0} 
        // user={null} 
        // bountyStatus={""} 
        // onDelete={function (id: string): void {                      
        //   throw new Error("Function not implemented.");              
        // } }     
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
    <Dialog>
      <button 
      onClick={copyURLToClipboard}
      className="bg-indigo-700 text-white px-2 py-2 hover:bg-white hover:text-indigo-900 rounded"> 
      <Send size={20} />
      </button>

      <Button
        onClick={message}
        variant="outline"
        className="bg-indigo-900 text-white px-2 py-1 hover:bg-indigo-800"
      > 
      {isApplied ? "Applied"  : 
        <DialogTrigger asChild>
          <p>Apply</p> 
        </DialogTrigger>
      } 
      </Button>
      <DialogContent className="sm:max-w-[425px] text-center font-bold shadow-md">
        <DialogHeader>
          <DialogTitle>Enter LinkedIn details to apply</DialogTitle>
        </DialogHeader>
      {/*  -----------------------------------------form -------------------------------------------- */}
      <form onSubmit={handleSubmit} className="max-w-md mx-auto p-4 rounded-lg">
      <div className="mb-4 flex flex-wrap">
        <label htmlFor="number" className="flex block text-white text-sm font-bold mb-2">
          Phone Number
        </label>
        <input
          type="text"
          id="number"
          value={phone}
          onChange={(e) => setNumber(e.target.value)}
          className="flex  shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
        />
      </div>
      <div className="mb-4 flex flex-wrap">
        <label htmlFor="linkedInId" className=" flex block text-white text-sm font-bold mb-2">
          LinkedIn ID
        </label>
        <input
          type="text"
          id="linkedInId"
          value={linkedin}
          onChange={(e) => setLinkedInId(e.target.value)}
          className="flex shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
        />
      </div>
      <div className=" items-center justify-between">
        <button
          type="submit"
          className="bg-indigo-500 rounded-l hover:bg-indigo-900 font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
        >
        Apply
        </button>
      </div>
    </form>

      {/* <DialogFooter>
        <Button type="submit"
          onClick={registerUser}
          className=" text-bold px-2 py-1 text-sm bg-indigo-600 text-white"
        >
        {isApplied ? "Applied" : "Apply"}
        </Button>
      </DialogFooter> */}

    </DialogContent>
  </Dialog>
)}
    
    
</>
  );
};

export default ApplyBounty;
