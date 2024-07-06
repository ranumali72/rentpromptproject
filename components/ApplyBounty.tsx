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
import { SubmitHandler } from "react-hook-form";
import { SpaceModal } from "@/components/SpaceModal";
import { Send } from "lucide-react";

interface PageProps {
  bounty: any;
  index: number;
  user: User | null;
  bountyStatus: string;
  onDelete: (id: string) => void; 
  onEdit: any; 
}

type User = {
  id: string;
  user: User | null;
  bounties: string[];
  coinBalance: number;
};

const ApplyBounty: React.FC<PageProps> = ({ bounty, onEdit }) => {

  //------------------------------------------getting logged in user-----------------------------------------
  const [loading, setLoading] = useState<boolean>(true);
  const [user, setUser] = useState<User | null>(null);
  const [userId, setUserId ] = useState("");
  const [myBounties, setMyBounties] = useState<Bounty[]>([]);
  
  useEffect(() => {
      fetch(
        "http://localhost:3000/api/users/me"
      )
        .then((res) => res.json())
        .then((data) => {
          if (!data) {
            setLoading(false);
          } else {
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
      
      const req = await fetch(`http://localhost:3000/api/bounties/${bounty.id}`, {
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

  //----------------------------------------deleting a bounty-------------------------------------------------------
  const deleteBounty = async (bounty:any) => {
    try {
      const req = await fetch(`http://localhost:3000/api/bounties/${bounty.id}`, {
        method: "DELETE",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
      });
      console.log( "boounty is : ", bounty.id)

      if (req.ok) {
        toast.success("Bounty deleted successfully");
        handleDelete(); // Call the onDelete callback to update the state in the parent component
      } else {
        console.error(await req.json());
      }
    } catch (err) {
      console.log(err);
    }
  }

  const handleDelete = async () => {
    const updateUserBounties = user?.bounties.filter((bounty: any) => bounty.id !== Bounty.id)
    const updatedBounties = updateUserBounties?.map(bounty => bounty.id);
    const updatedCoinBalance = user?.coinBalance + bounty.estimatedPrice;
    console.log(updatedCoinBalance);
    console.log("updateUserBounties", updateUserBounties);
    try {
      const response = await fetch(`http://localhost:3000/api/users/${userId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ bounties: updatedBounties, coinBalance: updatedCoinBalance}),
      });
      if (!response.ok) {
        throw new Error('Failed to update user bounties');
      }
      window.location.reload(); // Reload the page after a successful operation
      //setBounties(bounties.filter(bounty => bounty.id !== Bounty.id));
      setMyBounties(myBounties.filter((bounty: Bounty) => bounty.id !== bounty.id));
    } catch (err) {
      console.log(err)
    }
  };


  //----------------------------------------------editing a bounty------------------------------------------------------------    
     
  //---------------------------for copying the url ------------------------
  const [copied, setCopied] = useState(false);

  const copyURLToClipboard = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
      }, 500); // Display message for 2 seconds
    })
  };

  return (
    <>
      {user && user.id === bounty.user.id ? (
      <div className="gap-4">
        {/*                                     Edit button                         */}
      <Dialog>
       <DialogTrigger asChild>
       <Button
          variant="outline"
          className="bg-indigo-700 px-2 hover:bg-indigo-800"
        >
        Edit
        </Button>
       </DialogTrigger>
        <DialogContent>
         
         
        </DialogContent>
      </Dialog>

        {/*                                    delete button                        */}
      <Dialog>
       <DialogTrigger asChild>
       <Button
          variant="outline"
          className="bg-indigo-700 px-2 mx-2 py-1 hover:bg-indigo-800"
        >
        Delete
        </Button>
       </DialogTrigger>
        <DialogContent>
          <div>
          <h1 className="text-center text-bold py-2">  Are you sure you want to Delete the bounty? </h1>
          <div className="flex justify-center">
            <Button
             // onClick={deleteBounty}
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
      className="bg-indigo-700 text-white px-2 py-2 rounded"> 
      <Send size={20} /></button>
      {copied && 
      (
        toast.error("URL copied")
      )
      }   
      {/* <DialogTrigger asChild> */}
            <Button
              // onClick={registerUser}
              variant="outline"
              className="bg-indigo-700 text-white px-2 py-1 hover:bg-indigo-800"
            > 
           {isApplied ? "Applied" : 
            <DialogTrigger asChild>
           <p>Apply</p>
           </DialogTrigger>
           } 
            </Button>
          {/* </DialogTrigger> */}
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Enter LinkedIn details to apply</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 items-center gap-4">
                <Label htmlFor="name" className="text-right">
                  Your LinkedIn account
                </Label>
                <Input
                  id="name"
                  defaultValue=""
                  className="col-span-3"
                  placeholder="LinkedIn account"
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                onClick={registerUser}
                className="bg-indigo-700 text-white px-2 py-1 rounded-full text-sm hover:bg-indigo-800"
              >
                {isApplied ? "Applied" : "Apply"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
};

export default ApplyBounty;

function setIsModalOpen(arg0: boolean) {
  throw new Error("Function not implemented.");
}

