


// ------------------------------------ New Layout -----------------------------

"use client";
import React, { useState } from "react";
import { BackgroundBeams } from "@/components/ui/background-beams";
import { Plus } from 'lucide-react';
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronDown } from 'lucide-react';

import Link from "next/link";

import { useSpace } from "@/app/hooks/use-space";
import { SpaceModal } from "@/components/SpaceModal";
import Container from  "@/components/ui/container"
import {
   Select,
   SelectContent,
   SelectGroup,
   SelectItem,
   SelectLabel,
   SelectTrigger,
   SelectValue,
 } from "@/components/ui/select"   
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { formSchema } from "@/app/(space)/space/constants";
import * as z from "zod";
import { Input } from "@/components/ui/input";
import SearchBar from "@/components/ui/searchbar";
import image1 from '../../../media/0-(masterpiece_1.1),-(highest-quality_1.1),-(HDR_1.0),-an-anime-illustration-of-a-sport-1024x1024.gif'
import image2 from '../../../media/0-(masterpiece_1.1),-(highest-quality_1.1),-(HDR_1.0),-an-anime-illustration-of-a-sport-1024x1024.gif'
import image3 from '../../../media/0-(masterpiece_1.1),-(highest-quality_1.1),-(HDR_1.0),-an-anime-illustration-of-a-sport-1024x1024.gif'
import image4 from '../../../media/0-(masterpiece_1.1),-(highest-quality_1.1),-(HDR_1.0),-an-anime-illustration-of-a-sport-1024x1024.gif'
import BountyCard from "@/components/BountyCard";


const bounty_detail = [
   {
      dollor_price : "$249",
      rupees_price : "24,900",
      due_date : "due 15 days from now",
      status : "Open",
      title : "UI Development with Perplexity API",
      description : "Add a Swift UI feature where the application will show the pros and cons of different shoes using perplexity AI's API...",
      creator : "BugFixer",
      posting_date : "2 weeks ago",
      No_of_applicants : "2",
      image : "/img/bountyCard1.avif"
   },
   {
      dollor_price : "$61",
      rupees_price : "6,100",
      due_date : "due 4 days from now",
      status : "Open",
      title : "Migrate from ethureum to solana blockchain",
      description : "I have an production grade blockchain appication which is currently using ethereum but I want to migrate it to the solana.",
      creator : "rlvntapp",
      posting_date : "3 weeks ago",
      No_of_applicants : "5",
      image : "/img/bountyCard3.avif"
   },
   {
      dollor_price : "$157",
      rupees_price : "15,700",
      due_date : "due 10 days from now",
      status : "Open",
      title : "Flash Development Dash: Deploy a DApp in 15 Minutes with STRATO Asset Framework!",
      description : "Need to create a DApp or simple app on the STRATO Asset Framework (Build on Ethereum using Solidity) .This task involves utilizing an innovative tool that converts a simple asset data model...",
      creator : "JoshuaStapleto2",
      posting_date : "4 weeks ago",
      No_of_applicants : "0",
      image : "/img/bountyCard2.avif"
   },
   {
      dollor_price : "$249",
      rupees_price : "24,900",
      due_date : "due 7 days from now",
      status : "Open",
      title : "Help me Integrate Ads into my Mobile App (No Code Required)",
      description : "It's called 'Chat Uncensored AI' on the Apple App store & Google Play Store Currently, users hit a paywall after their free trial...",
      creator : "RoshanMirajkar",
      posting_date : "1 weeks ago",
      No_of_applicants : "3",
      image : "/img/bountyCard4.avif"
   },
]

const page = () => {
    const [selectedCategory, setSelectedCategory] = useState("all");
    const [sortBy, setSortBy] = useState("");
    const [bountyStatus, setBountyStatus] = useState("");

    const {isOpen, onClose} = useSpace()
    const form = useForm<z.infer<typeof formSchema>>({
      resolver: zodResolver(formSchema),
      defaultValues: {
        name: "",
        type: ""
      }
    })

    const isLoading = form.formState.isSubmitting;

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
      console.log(values)
    }


    const filteredBounties = bounty_detail
      .filter(bounty => {
        if (selectedCategory !== "all" && !bounty.title.toLowerCase().includes(selectedCategory.toLowerCase())) {
          return false;
        }
        if (bountyStatus && bounty.status !== bountyStatus) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "reward") {
          return parseFloat(b.dollor_price.replace("$", "")) - parseFloat(a.dollor_price.replace("$", ""));
        }
        return 0;
      });

    return (
        <div>
            <div className="w-11/12 mx-auto py-10 md:py-20 md:pt-28 rounded-md overflow-hidden flex flex-col items-center justify-center">
                <BackgroundBeams
                    className="flex items-center flex-col justify-center px-2 md:px-10 w-full h-full"
                ></BackgroundBeams>
                <h2 className="text-white text-4xl md:text-6xl font-bold text-center pt-7 md:pt-0">
                Collaborate, Contribute, and Earn
                    {/* Shape the Future of Generative AI */}
                    {/* Unlock Rewards, Unleash Your Potential */}
                </h2>
                <p className="text-white md:text-lg max-w-xl mt-6 text-center ">
                Join the Rentprompts community and unleash the full potential of generative AI. Contribute your skills, ideas, and creativity to shape the future of AI-driven content creation and get rewarded for your ideas in our bounty program. Be part of the revolution and watch your ideas come to life.

                {/* Collaborate, Contribute, and Earn: Join our bounty program to shape the future of AI-driven content creation and get rewarded for your ideas! */}
                </p>
                <div className="flex flex-row  items-center gap-4 mt-8">
                    <Button size="lg" className="text-sm lg:text-xl font-semibold text-primary-muted bg-gradient-to-br from-indigo-600 to-indigo-700 border border-transparent text-white rounded z-10 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 focus:ring-offset-white py-2 md:py-3 px-4 md:px-6 dark:focus:ring-offset-gray-800 transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-blue-gray-500/20 focus:scale-[1.02] focus:opacity-[0.85] focus:shadow-none active:scale-100 active:opacity-[0.85] active:shadow-none disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none flex justify-center items-center gap-2">
                        <p>Create a Bounty</p>
                        <Plus size={20}/>
                    </Button>

                    <Link href="/">
                        <Button
                            size="lg"
                            className=" py-2 md:py-3 px-4 md:px-6 text-sm lg:text-xl font-extrabold text-primary-muted bg-white text-indigo-600 rounded z-10 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-800 transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-blue-gray-500/20 focus:scale-[1.02] focus:opacity-[0.85] focus:shadow-none active:scale-100 active:opacity-[0.85] active:shadow-none disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none"
                        >
                            <Link href="https://discordapp.com/channels/1179720072370065428/1179724278736896050">Join Discord →</Link>
                        </Button>
                    </Link>
                </div>
            </div>

            <div className="px-4 md:px-0 md:w-9/12 mx-auto py-10 md:py-20">
                <div className="flex flex-col md:flex-row items-center pb-5 justify-between gap-3 md:gap-8 w-full">
                    <div className="w-full md:w-[50%] md:-mt-6">
                        <SearchBar />
                    </div>

                    <div>
                        <Form {...form}>
                            <form className="flex gap-3 md:justify-end">

                                <div>
                                    <FormField
                                        name="select"
                                        render={({ field }) => (
                                            <FormItem className="py-2 col-span-12 lg:col-span-10">
                                                <Select onValueChange={(value) => setSelectedCategory(value)} defaultValue={field.value}>
                                                    <FormControl>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Sort By Categories" />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        <SelectItem value="all">All</SelectItem>
                                                        <SelectItem value="Web">Web</SelectItem>
                                                        <SelectItem value="Mobile">Mobile</SelectItem>
                                                        <SelectItem value="Blockchain">Blockchain</SelectItem>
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
                                                <Select onValueChange={(value) => setSortBy(value)} defaultValue={field.value}>
                                                    <FormControl>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Sort By" />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        <SelectItem value="recommended">Recommended</SelectItem>
                                                        <SelectItem value="applications">Applications</SelectItem>
                                                        <SelectItem value="posting">Posting Date</SelectItem>
                                                        <SelectItem value="reward">Reward</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>

                                {/* <div>
                                    <FormField
                                        name="status"
                                        render={({ field }) => (
                                            <FormItem className="py-2 col-span-12 lg:col-span-10">
                                                <Select onValueChange={(value) => setBountyStatus(value)} defaultValue={field.value}>
                                                    <FormControl>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Status" />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        <SelectItem value="Open">Open</SelectItem>
                                                        <SelectItem value="Closed">Closed</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div> */}

                                <div>
                                    <FormField
                                            name="type"
                                            render={({ field }) => (
                                                <FormItem className="py-2 col-span-12 lg:col-span-10">
                                                    {/* <FormLabel>Communication Method</FormLabel> */}
                                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                        <FormControl>
                                                        <SelectTrigger>
                                                        <SelectValue placeholder="Bounties" />
                                                        </SelectTrigger>
                                                        </FormControl>
                                                        <SelectContent>
                                                        <SelectItem value="all-bounties">All Bounties</SelectItem>
                                                        <SelectItem value="open-bounties">Open Bounties</SelectItem>
                                                        <SelectItem value="progress-bounties">In Progress Bounties</SelectItem>
                                                        <SelectItem value="completed-bounties">Completed Bounties</SelectItem>
                                                        <SelectItem value="canceled-bounties">Canceled Bounties</SelectItem>
                                                        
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
                    {filteredBounties.map((bounty, index) => (
                        <BountyCard key={index} bounty={bounty} />
                    ))}
                </div>

                <div className="pt-12 text-lg flex justify-center">
                    <a className="hover:text-indigo-500  flex justify-center items-center gap-1 w-fit" href="#"> 
                        <p>Read More</p>
                        <div><ChevronDown /></div>
                    </a>
                    
                </div>

                
            </div>
        </div>
    );
};

export default page;
