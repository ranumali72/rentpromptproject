"use client"
import React, { useEffect, useState } from "react";
import { BackgroundBeams } from "@/components/ui/background-beams";
import { Plus, ChevronDown } from "lucide-react";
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
import Link from "next/link";


interface Bounty {
  id: string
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

const Page = () => {
  const [data, setData] = useState<Bounty[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("");
  // const [bounties, setBounties] = useState<Bounty[]>([]);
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

  const handleShowMore = () => {
    setBountiesToShow(prev => prev + 6);
  };

  const { register, handleSubmit, setValue, reset, formState, watch} = useForm<FormData>();
  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/api/bounties?limit=100`)
        .then((res) => res.json())
        .then((getdata) => {
            if (!getdata || !getdata.docs) {
                console.error("No data or docs found");
                setLoading(false);
            } else {
                // console.log("bounties:", data)
                // setBounties(data);
                console.log("bounties", getdata)
                const approvedCards = getdata.docs.filter((card: any) => {
                    if (!card.status) {
                        console.warn("Card without status found", card);
                        return false;
                    }
                    return card.status === "approved";
                });
                console.log("approved cards:", approvedCards);
                setData(approvedCards);
                setLoading(false);
            }
        })
        .catch((error) => {
            console.error("Error fetching data:", error);
            setLoading(false);
        });
}, []);

  //----------------- Fetching Logged in User -----------------
  useEffect(() => {
    fetch(
    // read: isAdminOrHasAccess,
      `${process.env.NEXT_PUBLIC_SERVER_URL}/api/users/me`
    )
      .then((res) => res.json())
      .then(async (data) => {
        if (!data) {
          setLoading(false);
        } else {
          // console.log(data)
          setUser(data?.user)
          console.log("USER DATA;", data.user)
          setUserId(data?.user?.id);

          setMyBounties(data?.user?.bounties || []);
          setLoading(false);;
        }
      });
  }, []);


  // const onSubmit: SubmitHandler<FormData> = async (formData, event) => {
  //   formData.user = userId;

  //   // const images = watch("images");
  //   // console.log("images:", images);
  //   // console.log("images:", formData.images.length);
  //   // console.log("formData:", formData);

  //   try {
  //     const userCoinBalance = user?.coinBalance ?? 0;
  //     const estimatedPrice = parseFloat(formData.estimatedPrice);

  //     if (userCoinBalance < estimatedPrice) {
  //       // Show popup for recharge
  //       toast.error('Insufficient balance. Please recharge your account.');
  //       return;
  //     }

  //     //console.log("image in formdata:", formData.images);

  //     const formDataToSend = new FormData();
  //     formDataToSend.append('title', formData.title);
  //     formDataToSend.append('content', formData.content);
  //     formDataToSend.append('completionDate', formData.completionDate);
  //     formDataToSend.append('estimatedPrice', formData.estimatedPrice);
  //     formDataToSend.append('bountyType', formData.bountyType);
  //     formDataToSend.append('user', formData.user);

  //     if (formData.images && formData.images.length > 0) {
  //       // Log the formData.images to debug
  //       console.log('Images:', formData.images);

  //       // Append each image to formDataToSend
  //       for (let i = 0; i < formData.images.length; i++) {
  //         formDataToSend.append('images', formData.images[i]);
  //       }
  //     } else {
  //       console.log('No images found in formData');
  //     }

  //     formData.tags.forEach((tag: string) => {
  //       formDataToSend.append('tags', tag);
  //     });

  //     console.log("formData to send:", formDataToSend);

  //     // Creating the new bounty
  //     const res = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/api/bounties`, {
  //       method: "POST",
  //       credentials: "include",
  //       headers: {
  //         'Content-Type': 'multipart/form-data',
  //       },
  //       body: JSON.stringify(formDataToSend),
  //       // body: formDataToSend,
  //     });

  //     console.log("response:", res)
  //     const data = await res.json();
  //     console.log("daaaaata:", data)

  //     if (res.ok) {
  //       setIsModalOpen(false);
  //       toast.success("Bounty Created successfully");
  //       reset();
  //       setRupees("");
  //       window.location.reload(); // Reload the page after a successful operation
  //     } else {
  //       console.error("error:",await res.json());
  //       toast.error(data.errors[0].message);
  //       }
  //     // if (data) {

  //     //   // updating the purchases collection
  //     //   const response = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/api/purchases/purchaseBounty`, {
  //     //     method: 'POST',
  //     //     headers: {
  //     //       'Content-Type': 'application/json',
  //     //     },
  //     //     body: JSON.stringify({
  //     //       bountyId: data.doc.id,
  //     //     }),
  //     //   });

  //     //   // console.log("bounty purchase response:", response)

  //     //   if(!response.ok) {
  //     //     toast.loading("Creating...");
  //     //   }
  //     //   else{
  //     //     setIsModalOpen(false);
  //     //     toast.success('Bounty Created Successfully');
  //     //     reset();
  //     //     setRupees("");
  //     //     window.location.reload(); // Reload the page after a successful operation
  //     //   }
        
  //     // } else {
  //     //   throw new Error('Bounty creation failed');
  //     // }

  //   } catch (err) {
  //     console.log(err);
  //     toast.error('Bounty Creation Failed, Please try again');
  //   }
  // };


  const onSubmit: SubmitHandler<FormData> = async (formData, event) => {
    formData.user = userId;
  
    try {
      const userCoinBalance = user?.coinBalance ?? 0;
      const estimatedPrice = parseFloat(formData.estimatedPrice);
  
      if (userCoinBalance < estimatedPrice) {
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
  
      if (formData.images && formData.images.length > 0) {
        // Append each image to formDataToSend
        for (let i = 0; i < formData.images.length; i++) {
          formDataToSend.append('images', formData.images[i]);
        }
      } else {
        console.log('No images found in formData');
      }
  
      formData.tags.forEach((tag) => {
        formDataToSend.append('tags', tag);
      });
  
      // Creating the new bounty
      const res = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/api/bounties`, {
        method: "POST",
        credentials: "include",
        body: formDataToSend,
      });
  
      const data = await res.json();
  
      if (res.ok) {
        setIsModalOpen(false);
        toast.success("Bounty Created successfully");
        reset();
        setRupees("");
        window.location.reload();
      } else {
        console.error("Error:", data);
        toast.error(data.errors[0].message);
      }
    } catch (err) {
      console.log(err);
      toast.error('Bounty Creation Failed, Please try again');
    }
  };
  


  // edit the existing bounty
  const handleEditSubmit: SubmitHandler<FormData> = async (formData, e) => {
    formData.user = userId;
    console.log("images:", formData.images);
    console.log("formData:", formData);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('title', formData.title);
      formDataToSend.append('content', formData.content);
      formDataToSend.append('completionDate', formData.completionDate);
      // formDataToSend.append('estimatedPrice', formData.estimatedPrice);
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
      console.log("daaaaata:", data)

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

  // ------------------------------------- Delete a Bounty ---------------------------------------------------
  // const handleDelete = async (Bounty: Bounty) => {
  //   const updateUserBounties = user?.bounties.filter((bounty: string) => bounty.id !== Bounty.id)
  //   const updatedBounties = updateUserBounties?.map(bounty => bounty.id);
  //   const updatedCoinBalance = user?.coinBalance + Bounty.estimatedPrice;
  //   console.log(updatedCoinBalance);
  //   console.log("updateUserBounties", updateUserBounties);
  //   try {
  //     const response = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/api/users/${userId}`, {
  //       method: 'PATCH',
  //       headers: {
  //         'Content-Type': 'application/json',
  //       },
  //       body: JSON.stringify({ bounties: updatedBounties, coinBalance: updatedCoinBalance}),
  //     });

  //     if (!response.ok) {
  //       throw new Error('Failed to update user bounties');
  //     }
  //     window.location.reload(); // Reload the page after a successful operation

  //     setBounties(bounties.filter(bounty => bounty.id !== Bounty.id));

  //   } catch (err) {
  //     console.log(err)
  //   }
  // };

  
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
    // Assuming bounty.tags is an array
    setValue('tags', bounty.tags);
  };

  const handleValueChange = (value: string) => {
    setBountyStatus(value)
    if (value === 'myBounty') {
      setFilteredBounties(myBounties);
      console.log("my bounties:", myBounties)
    } else {
      setFilteredBounties(data)
    }
  }

  useEffect(() => {
    const filtered = (bountyStatus === 'myBounty') ? myBounties : data
      .filter((bounty) => {
        if (
          selectedCategory !== "all" &&
          !bounty?.title.toLowerCase().includes(selectedCategory.toLowerCase())
        ) {
          return false;
        }
        if (
          bountyStatus !== "all" &&
          bountyStatus &&
          bounty.status !== bountyStatus
        ) {
          return false;
        }
        if (searchQuery && !bounty.title.toLowerCase().includes(searchQuery)) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "reward") {
          const priceA = typeof a.estimatedPrice === 'string'
            ? parseFloat(a.estimatedPrice.replace("$", ""))
            : a.estimatedPrice;
          const priceB = typeof b.estimatedPrice === 'string'
            ? parseFloat(b.estimatedPrice.replace("$", ""))
            : b.estimatedPrice;
          return priceB - priceA;
        }
        if (sortBy === "posting_date") {
          const dateA = new Date(a.createdAt);
          const dateB = new Date(b.createdAt);
          return dateB.getTime() - dateA.getTime();
        }
        return 0;
      });

    setFilteredBounties(filtered);
  }, [data, selectedCategory, bountyStatus, searchQuery, sortBy]);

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

  const handleSearch = (query: string) => {
    setSearchQuery(query.toLowerCase());
  };

  return (
    <div>

      {/* ---------------------- Hero Section ---------------------------- */}

      <div className="w-11/12 mx-auto py-10 md:py-20 md:pt-28 rounded-md overflow-hidden flex flex-col items-center justify-center">
        <BackgroundBeams className="flex items-center flex-col justify-center px-2 md:px-10 w-full h-full"></BackgroundBeams>
        <h2 className="text-white text-4xl md:text-6xl lg:w-[80%] font-bold text-center pt-7 md:pt-0">
        Connect with Top Generative AI Engineers and Solve Complex Challenges
        </h2>
        <p className="text-white md:text-lg lg:max-w-[80%] mt-6 text-center ">
        Welcome to our Generative AI Bounty Program, where clients with challenging AI problems meet skilled engineers ready to provide innovative solutions. Submit your AI problem statements and tap into our talented community for groundbreaking results. For engineers, this is your chance to tackle real-world AI issues, showcase your expertise, and earn rewards. Join us to transform challenges into opportunities and drive the future of generative AI.
        </p>
        <div className="flex flex-row  items-center gap-4 mt-8">
          <Button
            size="lg"
            className="text-sm lg:text-xl font-semibold text-primary-muted bg-gradient-to-br from-indigo-600 to-indigo-700 border border-transparent text-white rounded z-10 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 focus:ring-offset-white py-2 md:py-3 px-4 md:px-6 dark:focus:ring-offset-gray-800 transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-blue-gray-500/20 focus:scale-[1.02] focus:opacity-[0.85] focus:shadow-none active:scale-100 active:opacity-[0.85] active:shadow-none disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none"
            onClick={() => {
              if (user) {
                setIsModalOpen(true);
                setIsEditMode(false);
                setCurrentBounty(null);
              } else {
                toast.error("Please login to create a bounty");
              }
            }}
          >
            <p>Create a Bounty</p>
            <Plus size={20} />
          </Button>

          <a
            className=" py-2 md:py-3 px-4 md:px-6 text-sm lg:text-xl font-extrabold text-primary-muted bg-white text-indigo-600 rounded z-10 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-800 transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-blue-gray-500/20 focus:scale-[1.02] focus:opacity-[0.85] focus:shadow-none active:scale-100 active:opacity-[0.85] active:shadow-none disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none hover:cursor-pointer"
            href="https://discordapp.com/channels/1179720072370065428/1179724278736896050"
          >
            Join Discord →
          </a>
        </div>
      </div>

      {/*------------------------ Space Modal----------------------------- */}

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
                min={today}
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

            <div className=" py-2">
              <label htmlFor="termsAccepted" className="flex items-center gap-1 font-normal">
               <input
                 type="checkbox"
                 id="termsAccepted"
                 name="termsAccepted"
                 // checked={formData.termsAccepted}
                 //onChange={handleChange}
                 required
                 className="h-4 w-4"
                />
                <Link href={"/legal/bountytandc"} className=" hover:text-blue-500" target="_blank">
                Accept Terms and Conditions
                </Link>
              </label>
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


      {/* ---------------------Search Bar and Filters ----------------*/}

      <div className="px-4 md:px-0 md:w-9/12 mx-auto py-10 md:py-20">
        <div className="flex flex-col md:flex-row items-center pb-5 justify-between gap-3 md:gap-8 w-full">
          <div className="w-full md:w-[50%] md:-mt-6">
            <SearchBar mainheader={false} onSearch={handleSearch} />
          </div>

          <div>
            <form className="flex gap-3 md:justify-end">
              <div className="py-2 col-span-12 lg:col-span-10">
                <Select
                  onValueChange={(value) => setSelectedCategory(value)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Sort By Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="Web">Web</SelectItem>
                    <SelectItem value="Mobile">Mobile</SelectItem>
                    <SelectItem value="Blockchain">Blockchain</SelectItem>
                    <SelectItem value="AI">AI</SelectItem>
                    <SelectItem value="ML">ML</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="py-2 col-span-12 lg:col-span-10">
                <Select onValueChange={(value) => setSortBy(value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sort By" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="recommended">Recommended</SelectItem>
                    <SelectItem value="posting_date">Posting Date</SelectItem>
                    <SelectItem value="reward">Reward</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {
                user
                  ? (<div className="py-2 col-span-12 lg:col-span-10">
                    <Select onValueChange={handleValueChange}>
                      <SelectTrigger>
                        <SelectValue placeholder="All Bounties" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Bounties</SelectItem>
                        <SelectItem value="myBounty">My Bounties</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>)
                  : ""
              }

            </form>
          </div>
        </div>

        <div className="grid gap-5 mt-5">
          {loading ? (
            <p className="text-white text-center">Loading...</p>
          ) : filteredBounties.length === 0 ? (
            <p className="text-white text-center">No bounties present</p>
          ) : (
            filteredBounties.slice(0, bountiesToShow).map((bounty, index) => (
            <>
              <BountyCard
                key={index}
                bounty={bounty}
                index={index}
                user={user}
                bountyStatus={bountyStatus}
                // onDelete={handleDelete}
                onEdit={handleEdit}
              />
            </>
            ))
          )}
        </div>

        <div className="pt-12 text-lg flex justify-center">
          {
            filteredBounties.length > bountiesToShow && (
              <button
                className="hover:text-indigo-500 flex justify-center items-center gap-1 w-fit"
                onClick={handleShowMore}
              >
                <p>Show More</p>
                <ChevronDown />
              </button>
            )
          }
        </div>
      </div>
    </div>
  );
};

export default Page;

