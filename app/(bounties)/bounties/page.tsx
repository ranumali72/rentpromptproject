"use client"
import React, { useEffect, useState } from "react";
import { BackgroundBeams } from "@/components/ui/background-beams";
import { Plus } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronDown } from "lucide-react";
import { SpaceModal } from "@/components/SpaceModal";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { formSchema } from "@/app/(space)/space/constants";
import * as z from "zod";
import { Input } from "@/components/ui/input";
import SearchBar from "@/components/ui/searchbar";
import BountyCard from "@/components/BountyCard";
import axios from "axios";

// const bounty_detail = [
//   {
//     dollor_price: "$249",
//     rupees_price: "24,900",
//     due_date: "due 15 days from now",
//     status: "Open",
//     title: "UI Development with Perplexity API",
//     description:
//       "Add a Swift UI feature where the application will show the pros and cons of different shoes using perplexity AI's API...",
//     creator: "BugFixer",
//     posting_date: "2 ",
//     No_of_applicants: "2",
//     image: "/img/bountyCard1.avif",
//   },
//   {
//     dollor_price: "$61",
//     rupees_price: "6,100",
//     due_date: "due 4 days from now",
//     status: "Progress",
//     title: "Migrate from ethureum to solana blockchain",
//     description:
//       "I have an production grade blockchain appication which is currently using ethereum but I want to migrate it to the solana.",
//     creator: "rlvntapp",
//     posting_date: "3 ",
//     No_of_applicants: "5",
//     image: "/img/bountyCard3.avif",
//   },
//   {
//     dollor_price: "$157",
//     rupees_price: "15,700",
//     due_date: "due 10 days from now",
//     status: "Completed",
//     title:
//       "Flash Development Dash: Deploy a DApp in 15 Minutes with STRATO Asset Framework!",
//     description:
//       "Need to create a DApp or simple app on the STRATO Asset Framework (Build on Ethereum using Solidity) .This task involves utilizing an innovative tool that converts a simple asset data model...",
//     creator: "JoshuaStapleto2",
//     posting_date: "4 ",
//     No_of_applicants: "0",
//     image: "/img/bountyCard2.avif",
//   },
//   {
//     dollor_price: "$249",
//     rupees_price: "24,900",
//     due_date: "due 7 days from now",
//     status: "Canceled",
//     title: "Help me Integrate Ads into my Mobile App (No Code Required)",
//     description:
//       "It's called 'Chat Uncensored AI' on the Apple App store & Google Play Store Currently, users hit a paywall after their free trial...",
//     creator: "RoshanMirajkar",
//     posting_date: "1 ",
//     No_of_applicants: "3",
//     image: "/img/bountyCard4.avif",
//   },
// ];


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
  // Add any other properties your bounty data might have
}


const page = () => {

  const [data, setData] = useState<Bounty[]>([]);
  const [loading, setLoading] = useState<boolean>(true);



  // Fetch data from the API
  useEffect(() => {
    fetch('https://3000-idx-rent-prompts-app-mohit-1717785869881.cluster-qpa6grkipzc64wfjrbr3hsdma2.cloudworkstations.dev/api/bounties')
      .then((res) => res.json())
      .then((data) => {
      //  console.log("data: ", data)
      if(!data){
        setLoading(false);
      }
      else{
        const approvedCards = (data.docs).filter((card:any) => card.status === 'approved');
        setData(approvedCards);
        setLoading(false);
      }
       
      })
  }, [])

  
  

  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("");
  const [bountyStatus, setBountyStatus] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // State to control modal visibility
  const [isModalOpen, setIsModalOpen] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      bountyTitle: "",
      bountyDescription: "",
      bountyCompletionDate: "",
      bountyAmount: "",
      type: "",
    },
  
  });

  // const isLoading = form.formState.isSubmitting;

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    console.log("Form submitted with values:", values);
  };

  const handleSearch = (query: string) => {
    console.log("Search query:", query);
    setSearchQuery(query.toLowerCase());
  };

  const filteredBounties = data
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

  return (
    <div>
      <div className="w-11/12 mx-auto py-10 md:py-20 md:pt-28 rounded-md overflow-hidden flex flex-col items-center justify-center">
        <BackgroundBeams className="flex items-center flex-col justify-center px-2 md:px-10 w-full h-full"></BackgroundBeams>
        <h2 className="text-white text-4xl md:text-6xl lg:w-[80%] font-bold text-center pt-7 md:pt-0">
        {/* Unlock Rewards: Participate in Our Generative AI Bounty Program */}
          {/* Collaborate, Contribute, and Earn */}
          {/* Shape the Future of Generative AI */}
          {/* Unlock Rewards, <br/> Unleash Your Potential */}
          Explore, Solve & Get Rewarded <br/> The Ultimate Bounty
        </h2>
        <p className="text-white md:text-lg lg:max-w-[80%] mt-6 text-center ">
        Want to turn your Generative AI idea into a reality but lack the development resources? With Rentprompts Bounties, you can create a bounty and receive proposals from our community of expert developers. Choose the best talent for your project and get it done efficiently and cost-effectively.
          {/* Join the Rentprompts community and unleash the full potential of
          generative AI. Contribute your skills, ideas, and creativity to shape
          the future of AI-driven content creation and get rewarded for your
          ideas in our bounty program. Be part of the revolution and watch your
          ideas come to life. */}
          {/* Collaborate, Contribute, and Earn: Join our bounty program to shape the future of AI-driven content creation and get rewarded for your ideas! */}
        </p>
        <div className="flex flex-row  items-center gap-4 mt-8">
          <Button
            size="lg"
            className="text-sm lg:text-xl font-semibold text-primary-muted bg-gradient-to-br from-indigo-600 to-indigo-700 border border-transparent text-white rounded z-10 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 focus:ring-offset-white py-2 md:py-3 px-4 md:px-6 dark:focus:ring-offset-gray-800 transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-blue-gray-500/20 focus:scale-[1.02] focus:opacity-[0.85] focus:shadow-none active:scale-100 active:opacity-[0.85] active:shadow-none disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none flex justify-center items-center gap-2"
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

      {/* -------------------Space Modal----------------- */}
      
      
      <SpaceModal
        title="New Bounty"
        description="Create Your Bounty Here"
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      >
        <div className="space-y-4 py-2 pb-4">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 h-[400px] overflow-auto">
              <FormField
                name="bountyTitle"
                render={({ field }) => (
                  <FormItem className="col-span-12 lg:col-span-10">
                    <FormLabel>Bounty Title</FormLabel>
                    <FormControl className="m-0 p-0">
                      <Input
                        className="border-2 border-gray-200 px-2 focus-visible:ring-0 focus-visible:ring-transparent"
                        placeholder="Name your bounty"
                        required
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                name="bountyDescription"
                render={({ field }) => (
                  <FormItem className="col-span-12 lg:col-span-10">
                    <FormLabel>Description</FormLabel>
                    <FormControl className="m-0 p-0">
                      <textarea
                        className="border-2 border-gray-200 px-2 focus-visible:ring-0 focus-visible:ring-transparent w-full bg-transparent outline-none"
                        placeholder="Your bounty description"
                        required
                        rows={4}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                name="bountyCompletionDate"
                render={({ field }) => (
                  <FormItem className="col-span-12 lg:col-span-10">
                    <FormLabel>Target Completion Date</FormLabel>
                    <FormControl className="m-0 p-0">
                      <Input
                        className="border-2 border-gray-200 px-2 focus-visible:ring-0 focus-visible:ring-transparent"
                        placeholder="Bounty completion date"
                        type="date"
                        required
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                name="bountyAmount"
                render={({ field }) => (
                  <FormItem className="col-span-12 lg:col-span-10">
                    <FormLabel>Bounty Amount</FormLabel>
                    <FormControl className="m-0 p-0">
                      <Input
                        className="border-2 border-gray-200 px-2 focus-visible:ring-0 focus-visible:ring-transparent"
                        placeholder="Bounty amount in USD"
                        type="number"
                        required
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                name="type"
                render={({ field }) => (
                  <FormItem className="col-span-12 lg:col-span-10">
                    <FormLabel>Prompt Types</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select Prompt Type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="GPTs/LLMs">GPT</SelectItem>
                        <SelectItem value="Image">Image</SelectItem>
                        <SelectItem value="3D">3D</SelectItem>
                        <SelectItem value="Music">Music</SelectItem>
                        <SelectItem value="Video">Video</SelectItem>
                      </SelectContent>
                      <FormDescription>
                        Select the type of prompt you want to rent
                      </FormDescription>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="pt-6 space-x-2 flex items-center justify-end">
                <Button variant="outline" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Continue</Button>
              </div>
            </form>
          </Form>
        </div>
      </SpaceModal>
  

      <div className="px-4 md:px-0 md:w-9/12 mx-auto py-10 md:py-20">
        <div className="flex flex-col md:flex-row items-center pb-5 justify-between gap-3 md:gap-8 w-full">
          <div className="w-full md:w-[50%] md:-mt-6">
            <SearchBar mainheader={false} onSearch={handleSearch} />
          </div>

          <div>
            <Form {...form}>
              <form className="flex gap-3 md:justify-end">
                <div>
                  <FormField
                    name="select"
                    render={({ field }) => (
                      <FormItem className="py-2 col-span-12 lg:col-span-10">
                        <Select
                          onValueChange={(value) => setSelectedCategory(value)}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder="Sort By Categories" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="all">All</SelectItem>
                            <SelectItem value="Web">Web</SelectItem>
                            <SelectItem value="Mobile">Mobile</SelectItem>
                            <SelectItem value="Blockchain">
                              Blockchain
                            </SelectItem>
                            <SelectItem value="AI">AI</SelectItem>
                            <SelectItem value="ML">ML</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div>
                  <FormField
                    name="select"
                    render={({ field }) => (
                      <FormItem className="py-2 col-span-12 lg:col-span-10">
                        <Select
                          onValueChange={(value) => setSortBy(value)}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Sort By" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="recommended">
                              Recommended
                            </SelectItem>
                            <SelectItem value="posting_date">
                              Posting Date
                            </SelectItem>
                            <SelectItem value="reward">Reward</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div>
                  <FormField
                    name="status"
                    render={({ field }) => (
                      <FormItem className="py-2 col-span-12 lg:col-span-10">
                        <Select
                          onValueChange={(value) => setBountyStatus(value)}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Status" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="all">All Bounties</SelectItem>
                            <SelectItem value="Open">Open Bounties</SelectItem>
                            <SelectItem value="Progress">
                              In Progress Bounties
                            </SelectItem>
                            <SelectItem value="Completed">
                              Completed Bounties
                            </SelectItem>
                            <SelectItem value="Canceled">
                              Canceled Bounties
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </form>
            </Form>
          </div>
        </div>
      
        <div className="grid gap-5 mt-5">
          {
          loading ? (
            <p className="text-white text-center">Loading...</p>
          ) : (
            filteredBounties.map((bounty, index) => (
            <BountyCard key={index} bounty={bounty} index={index}/>
          )))}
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

export default page;
