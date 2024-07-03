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
};

const ApplyBounty: React.FC<PageProps> =  ({ bounty }) => {

//---------fetching logged in user 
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
      if (bounty.applicants.some((applicant: any) => applicant.userId === user.id)) 
      {
        setIsApplied(true);
      }
    }
  }, [bounty, user]);

  const registerUser = async() => {
    if (!user || !user.id) {
      toast.error("Please login to apply in bounty.");
      return;
    }
    if (isApplied)
    {
      toast.error("Already Applied")
      return;
    }
    try 
    {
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

  return (
    <>
      <Dialog>
              <DialogTrigger asChild>
                <Button
        onClick={registerUser}
        variant="outline"
        className="bg-indigo-700 px-2 py-1 hover:bg-indigo-800"
      >
        {isApplied ? "Applied" : "Apply"}
      </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle> Enter LinkedIn details to apply. </DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-2 items-center gap-4">
                    <Label htmlFor="name" className="text-right">
                      Your LinkedIn account
                    </Label>
                    <Input
                      id="name"
                      defaultValue="Pedro Duarte"
                      className="col-span-3"
                      placeholder='LinkedIn account'
                    />
                  </div>
                </div>
                <DialogFooter>
                   <button
        onClick={registerUser}
        className="bg-indigo-900 px-2 py-1 rounded-full text-sm hover:bg-indigo-800"
      >
        {isApplied ? "Applied" : "Apply"}
      </button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
    </>
  );
};

export default ApplyBounty;

