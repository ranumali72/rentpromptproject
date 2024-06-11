

"use client"
import React, { useEffect, useState } from "react";
import { BackgroundBeams } from "@/components/ui/background-beams";
import { Plus, ChevronDown } from "lucide-react";
import { useForm } from "react-hook-form";
import { SpaceModal } from "@/components/SpaceModal";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import axios from "axios";
import BountyCard from "@/components/BountyCard";
import SearchBar from "@/components/ui/searchbar";

interface Bounty {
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
}

const Page = () => {
  const [data, setData] = useState<Bounty[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("");
  const [bountyStatus, setBountyStatus] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { register, handleSubmit, setValue, formState } = useForm();

  useEffect(() => {
    fetch(
      "https://3000-idx-rent-prompts-app-mohit-1717785869881.cluster-qpa6grkipzc64wfjrbr3hsdma2.cloudworkstations.dev/api/bounties"
    )
      .then((res) => res.json())
      .then((data) => {
        if (!data) {
          setLoading(false);
        } else {
          const approvedCards = data.docs.filter(
            (card: any) => card.status === "approved"
          );
          setData(approvedCards);
          setLoading(false);
        }
      });
  }, []);

  

  const onSubmit = async (formData: any) => {
    console.log("data:", formData)
    
    // try {
    //   const response = await axios.post(
    //     "http://localhost:3000/api/bounties",
    //     formData
    //   );
    //   console.log("Form submitted successfully:", response.data);
    //   // Handle any further actions after successful form submission
    // } catch (error) {
    //   console.error("Error submitting form:", error);
    //   // Handle error cases
    // }
        
    formData.user = "65bca1307188e35ca4638ae9";  
    formData.tags = ["assistant", "bug"];
    
    try {
      const req = await fetch('https://3000-idx-rent-prompts-app-mohit-1717785869881.cluster-qpa6grkipzc64wfjrbr3hsdma2.cloudworkstations.dev/api/bounties', {
        method: "POST", 
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title : formData.title,
          content : formData.content,
          estimatedPrice : formData.estimatedPrice,
          modelType : formData.modelType,
          user : formData.user,   
          tags : formData.tags,
        }),
      })
      const data = await req.json()
    } catch (err) {
      console.log(err)
    }
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query.toLowerCase());
  };

  const filteredBounties = data
    .filter((bounty) => {
      if (
        selectedCategory !== "all" &&
        !bounty.title.toLowerCase().includes(selectedCategory.toLowerCase())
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
        return (
          parseFloat(b.estimatedPrice.replace("$", "")) -
          parseFloat(a.estimatedPrice.replace("$", ""))
        );
      }
      if (sortBy === "posting_date") {
        const dateA = new Date(a.createdAt);
        const dateB = new Date(b.createdAt);
        return dateA.getTime() - dateB.getTime();
      }
      return 0;
    });

    const options = [
      { value: 'prompt', label: 'Prompt' },
      { value: 'bug', label: 'Bug' },
      { value: 'assistant', label: 'Assistant' }
    ];

  return (
    <div>
      <div className="w-11/12 mx-auto py-10 md:py-20 md:pt-28 rounded-md overflow-hidden flex flex-col items-center justify-center">
        <BackgroundBeams className="flex items-center flex-col justify-center px-2 md:px-10 w-full h-full"></BackgroundBeams>
        <h2 className="text-white text-4xl md:text-6xl lg:w-[80%] font-bold text-center pt-7 md:pt-0">
          Explore, Solve & Get Rewarded <br /> The Ultimate Bounty
        </h2>
        <p className="text-white md:text-lg lg:max-w-[80%] mt-6 text-center ">
          Want to turn your Generative AI idea into a reality but lack the
          development resources? With Rentprompts Bounties, you can create a
          bounty and receive proposals from our community of expert developers.
          Choose the best talent for your project and get it done efficiently
          and cost-effectively.
        </p>
        <div className="flex flex-row  items-center gap-4 mt-8">
          <Button
            size="lg"
            className="text-sm lg:text-xl font-semibold text-primary-muted bg-gradient-to-br from-indigo-600 to-indigo-700 border border-transparent text-white rounded z-10 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 focus:ring-offset-white py-2 md:py-3 px-4 md:px-6 dark:focus:ring-offset-gray-800 transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-blue-gray-500/20 focus:scale-[1.02] focus:opacity-[0.85] focus:shadow-none active:scale-100 active:opacity-[0.85] active:shadow-none disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none"
            onClick={() => setIsModalOpen(true)}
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

      {/* Space Modal */}
      <SpaceModal
        title="New Bounty"
        description="Create Your Bounty Here"
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      >
        <div className="space-y-4 py-2 pb-4">
          <form
            onSubmit={handleSubmit(onSubmit)}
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
                rows={4}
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
                {...register("bountyCompletionDate")}
              />
            </div>
            <div className="py-2 col-span-12 lg:col-span-10">
            <label>Bounty Estimate Price : <sup className="text-red-500 font-bold">*</sup></label>
              <input
                className="border border-gray-200 px-2 py-1 focus-visible:ring-0 focus-visible:ring-transparent w-full bg-transparent outline-none"
                placeholder="Bounty amount in USD"
                type="number"
                required
                {...register("estimatedPrice")}
              />
            </div>
            <div className="py-2 col-span-12 lg:col-span-10">
              <label>Bounty Prompt Type : <sup className="text-red-500 font-bold">*</sup></label>
              <Select
              {...register("modelType")}
                onValueChange={(value) => {
                  setValue("modelType", value)
                  // console.log("Selected model Type:", value);
                }}               
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select Prompt Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="GPT">GPT</SelectItem>
                  <SelectItem value="Image">Image</SelectItem>
                  <SelectItem value="3D">3D</SelectItem>
                  <SelectItem value="Music">Music</SelectItem>
                  <SelectItem value="Video">Video</SelectItem>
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
        <label>Tags : <sup className="text-red-500 font-bold">*</sup></label>
        <Select 
          {isMulti:true
          options={options}
          name="tags"
          onChange={(selectedOptions) => {
            setValue('tags', selectedOptions.map(option => option.value));
            console.log("Selected Tags:", selectedOptions);
          }}
          className="w-full"
        />
      </div>

            <div className="pt-6 space-x-2 flex items-center justify-end">
              <Button
                variant="outline"
                onClick={() => setIsModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Continue</Button>
            </div>
          </form>
        </div>
      </SpaceModal>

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

              <div className="py-2 col-span-12 lg:col-span-10">
                <Select onValueChange={(value) => setBountyStatus(value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Bounties</SelectItem>
                    <SelectItem value="Open">Open Bounties</SelectItem>
                    <SelectItem value="Progress">
                      In Progress Bounties
                    </SelectItem>
                    <SelectItem value="Completed">
                      Completed Bounties
                    </SelectItem>
                    <SelectItem value="Canceled">Canceled Bounties</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </form>
          </div>
        </div>

        <div className="grid gap-5 mt-5">
          {loading ? (
            <p className="text-white text-center">Loading...</p>
          ) : (
            filteredBounties.map((bounty, index) => (
              <BountyCard key={index} bounty={bounty} index={index}/>
            ))
          )}
        </div>

        <div className="pt-12 text-lg flex justify-center">
          <a
            className="hover:text-indigo-500  flex justify-center items-center gap-1 w-fit"
            href="#"
          >
            <p>Read More</p>
            <div>
              <ChevronDown />
            </div>
          </a>
        </div>
      </div>
    </div>
  );
};

export default Page;

