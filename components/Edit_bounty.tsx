"use client";
import React, { useEffect, useState } from "react";
import { BackgroundBeams } from "@/components/ui/background-beams";
import { Plus, ChevronDown, Pencil } from "lucide-react";
import { useForm, SubmitHandler } from "react-hook-form";
import { SpaceModal } from "@/components/SpaceModal";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import BountyCard from "@/components/BountyCard";
import SearchBar from "@/components/ui/searchbar";
import { toast } from 'sonner';
import ApplyBounty from "@/components/ApplyBounty";

interface Bounty {
  id: string;
  estimatedPrice: string;
  rupees_price: string;
  due_date: string;
  status: string;
  title: string;
  content: string;
  creator: string;
  createdAt: string;
  No_of_applicants: string;
  image: string;
  completionDate: string;
  bountyType: string;
  tags: string[];
}

interface FormData {
  title: string;
  content: string;
  completionDate: string;
  estimatedPrice: string;
  bountyType: string;
  user: string;
  images: FileList;
  product_files: FileList;
  tags: string[];
}

type User = {
  id: string;
  user: User | null;
  bounties: string[];
  coinBalance: number;
  // Add other properties of the user if necessary
};

interface PageProps {
  bounty: any;
  index: number;
  user: User | null;
  bountyStatus: string;
  onDelete: (id: string) => void; 
  handleEdit:any;
}

const Page: React.FC<PageProps> = ({ index,  bounty }) => {

  const [data, setData] = useState<Bounty[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("");
  const [bounties, setBounties] = useState<Bounty[]>([]);
  const [bountyStatus, setBountyStatus] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [userId, setUserId] = useState("");
  const [rupees, setRupees] = useState("");
  const [myBounties, setMyBounties] = useState<Bounty[]>([]);
  const [filteredBounties, setFilteredBounties] = useState<Bounty[]>([]);
  const [bountiesToShow, setBountiesToShow] = useState(6); 
  const [currentBounty, setCurrentBounty] = useState<Bounty | null>(null);

  const { register, handleSubmit, setValue, reset, formState, watch } = useForm<FormData>();

  const onSubmit: SubmitHandler<FormData> = async (formData, event) => {
    formData.user = userId;

    const images = watch("images");
    console.log("images:", images);
    console.log("images:", formData.images.length);
    console.log("formData:", formData);

    try {
      const userCoinBalance = user?.coinBalance ?? 0;
      const estimatedPrice = parseFloat(formData.estimatedPrice);

      if (userCoinBalance < estimatedPrice) {
        // Show popup for recharge
        toast.error('Insufficient balance. Please recharge your account.');
        return;
      }

      const formDataToSend = new FormData();
      formDataToSend.append('title', formData.title);
      formDataToSend.append('content', formData.content);
      formDataToSend.append('completionDate', formData.completionDate);
      formDataToSend.append('estimatedPrice', formData.estimatedPrice);
      formDataToSend.append('bountyType', formData.bountyType);
      formDataToSend.append('user', formData.user);

      formData.tags.forEach((tag: string) => {
        formDataToSend.append('tags', tag);
      });

      const req = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/api/bounties`, {
        method: "POST",
        credentials: "include",
        body: formDataToSend,
      });

      const data = await req.json();
      console.log("data:", data);

      if (data) {
        setIsModalOpen(false);
        toast.success('Bounty Created Successfully');
        reset();
        setRupees("");
        window.location.reload(); // Reload the page after a successful operation
      } else {
        throw new Error('Bounty creation failed');
      }
    } catch (err) {
      console.log(err);
      toast.error('Bounty Creation Failed, Please try again');
    }
  };

  // Edit the existing bounty
  const handleEditSubmit: SubmitHandler<FormData> = async (formData, e) => {
    formData.user = userId;
    console.log("images:", formData.images);
    console.log("formData:", formData);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('title', formData.title);
      formDataToSend.append('content', formData.content);
      formDataToSend.append('completionDate', formData.completionDate);
      formDataToSend.append('bountyType', formData.bountyType);
      formDataToSend.append('user', formData.user);

      if (formData.images && formData.images.length > 0) {
        console.log('Images:', formData.images);
        for (let i = 0; i < formData.images.length; i++) {
          formDataToSend.append('images', formData.images[i]);
        }
      } else {
        console.log('No images found in formData');
      }

      formData.tags.forEach((tag: string) => {
        formDataToSend.append('tags', tag);
      });

      const req = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/api/bounties/${currentBounty?.id}`, {
        method: "PATCH",
        credentials: "include",
        body: formDataToSend,
      });

      const data = await req.json();
      console.log("daaaaata:", data);

      if (data) {
        setIsModalOpen(false);
        toast.success('Bounty Updated Successfully');
        reset();
        setRupees("");
        window.location.reload(); // Reload the page after a successful operation
      } else {
        throw new Error('Bounty update failed');
      }
    } catch (err) {
      console.log(err);
      toast.error('Bounty Update Failed, Please try again');
    }
  };

  const handleEdit = (bounty: Bounty) => {
    console.log("handleedit func");
    setCurrentBounty(bounty);
    setIsEditMode(true);
    setIsModalOpen(true);
    setValue('title', bounty.title);
    setValue('content', bounty.content);
    setValue('completionDate', bounty.completionDate);
    setValue('estimatedPrice', bounty.estimatedPrice);
    setValue('bountyType', bounty.bountyType);
    setValue('tags', bounty.tags);
  };

  const handleValueChange = (value: string) => {
    setBountyStatus(value);
    if (value === 'myBounty') {
      setFilteredBounties(myBounties);
      console.log("my bounties:", myBounties);
    } else {
      setFilteredBounties(data);
    }
  };

  const tagOptions = [
    { value: "ui/ux", label: "UI/UX" },
    { value: "frontend", label: "Frontend" },
    { value: "backend", label: "Backend" },
    { value: "fullstack", label: "Fullstack" },
    { value: "design", label: "Design" },
    { value: "testing", label: "Testing" },
    { value: "prompt", label: "Prompt" },
    { value: "assets", label: "Assets" },
    { value: "bug", label: "Bug" },
    { value: "chatbot", label: "Chatbot" },
    { value: "finetuning", label: "Finetuning" },
  ];

  const handleInputChange = (event: any) => {
    const value = event.target.value;
    setRupees(value);
  };

  console.log("edit bounty page run");
  console.log("bounty ", bounty);
  console.log("bounty id", bounty.id);

  return (
  <>
      <Button
      variant="outline"
      className=" flex bg-indigo-700 px-2  hover:bg-white hover:text-indigo-900 "
      onClick={() => {
        handleEdit(bounty.id);
      }}  
      >Edit
      </Button>

  {/* ------------------------ Space Modal----------------------------- */}
      <SpaceModal
         title={isEditMode ? "Edit Bounty" : "New Bounty"}
         description={isEditMode ? "Edit your bounty here" : "Create Your Bounty Here"}
         isOpen={isModalOpen}
         onClose={() => setIsModalOpen(false)}
       >
         <div className="space-y-4 py-2 pb-4">
           <form
            onSubmit={handleSubmit(isEditMode ? handleEditSubmit : onSubmit)}
            encType="multipart/form-data"
            className="space-y-1 h-[400px] overflow-auto no-scrollbar"
          >
            <div className="py-2 col-span-12 lg:col-span-10">
              <label>Bounty Title : <sup className="text-red-500 font-bold">*</sup></label>
              <input
                className="border border-gray-200 px-2 py-1 focus-visible:ring-0 focus-visible:ring-transparent w-full bg-transparent outline-none"
                placeholder="Name your bounty"
                type="text"
                required
                {...register("title")}
              />
            </div>
            <div className="py-2 col-span-12 lg:col-span-10">
              <label>Bounty Description : <sup className="text-red-500 font-bold">*</sup></label>
              <textarea
                className="border border-gray-200 px-2 py-1 focus-visible:ring-0 focus-visible:ring-transparent w-full bg-transparent outline-none"
                placeholder="Your bounty description"
                required
                rows={5}
                {...register("content")}
              />
            </div>
            <div className="py-2 col-span-12 lg:col-span-10">
               <label>Bounty Completion Date : <sup className="text-red-500 font-bold">*</sup></label>
               <input
                className="border border-gray-200 px-2 py-1 focus-visible:ring-0 focus-visible:ring-transparent w-full bg-transparent outline-none"
                placeholder="Bounty completion date"
                type="date"
                required
                {...register("completionDate")}
              />
            </div>
            <div className="py-2 col-span-12 lg:col-span-10">
              <label>Bounty Estimate Coins : <sup className="text-red-500 font-bold">*</sup></label>
              <input
                className="border border-gray-200 px-2 py-1 focus-visible:ring-0 focus-visible:ring-transparent w-full bg-transparent outline-none"
                placeholder="Bounty amount in Coins"
                type="number"
                min={0}
                required
                {...register("estimatedPrice")}
                onChange={handleInputChange}
                disabled={isEditMode}
              />
              <p className="text-sm text-green-400">Estimated price in INR : {isEditMode ? (currentBounty?.estimatedPrice) : rupees} </p>
            </div>

             <div className="py-2 col-span-12 lg:col-span-10">
               <label>Bounty Related to: <sup className="text-red-500 font-bold">*</sup></label>
               <Select
                {...register("bountyType")}
                onValueChange={(value) => {
                  setValue("bountyType", value)
                  // console.log("Selected model Type:", value);
                }}
                required
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select Bounty Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="web">Web</SelectItem>
                  <SelectItem value="mobile">Mobile</SelectItem>
                  <SelectItem value="blockchain">Blockchain</SelectItem>
                  <SelectItem value="ai">AI</SelectItem>
                  <SelectItem value="ml">ML</SelectItem>
                </SelectContent>
              </Select>
            </div>

             <div className="py-2 col-span-12 lg:col-span-10">
               <label>Related Files :</label>
               <input
                className="border border-gray-200 px-2 py-1 focus-visible:ring-0 focus-visible:ring-transparent w-full bg-transparent outline-none"
                placeholder="Name your bounty"
                type="file"
                multiple
                {...register("product_files")}
              />
            </div>

             <div className="py-2 col-span-12 lg:col-span-10">
               <label>Related Images :</label>
               <input
                className="border border-gray-200 px-2 py-1 focus-visible:ring-0 focus-visible:ring-transparent w-full bg-transparent outline-none"
                placeholder="Name your bounty"
                type="file"
                multiple
                {...register("images")}
              />
            </div>

            <div className="py-2 col-span-12 lg:col-span-10">
              <label>Tags: <sup className="text-red-500 font-bold">*</sup></label>
              <select
                className="border border-gray-200 px-2 py-1 focus-visible:ring-0 focus-visible:ring-transparent w-full bg-transparent outline-none"
                {...register("tags")} // Register the field
                multiple // Enable multiple selection
                required
              >
                {/* Map through tagOptions to generate option elements */}
                {tagOptions.map((option, index) => (
                  <option key={index} value={option.value} >
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="pt-6 space-x-2 flex items-center justify-end">
              <Button
                variant="outline"
                onClick={() => setIsModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">{isEditMode ? "Update" : "Create"}</Button>
            </div>
          </form>
        </div>
      </SpaceModal>


  </>
    );
    };


export default Page;
