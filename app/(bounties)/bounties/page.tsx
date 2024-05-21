// "use client";
// import { BackgroundBeams } from "@/components/ui/background-beams";
// import { Plus } from 'lucide-react';
// import { useForm } from "react-hook-form";
// import { zodResolver } from "@hookform/resolvers/zod";
// import userImage from "@/media/6c4457344663501.647c92db82cef-1-1024x1024.jpg";
// import Image from "next/image";
// import Link from "next/link";

// import { useSpace } from "@/app/hooks/use-space";
// import { SpaceModal } from "@/components/SpaceModal";
// import Container from  "@/components/ui/container"
// import {
//    Select,
//    SelectContent,
//    SelectGroup,
//    SelectItem,
//    SelectLabel,
//    SelectTrigger,
//    SelectValue,
//  } from "@/components/ui/select"   
// import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
// import { Button } from "@/components/ui/button";
// import { formSchema } from "@/app/(space)/space/constants";
// import * as z from "zod";
// import { Input } from "@/components/ui/input";
// import SearchBar from "@/components/ui/searchbar";
// import image1 from '../../../media/0-(masterpiece_1.1),-(highest-quality_1.1),-(HDR_1.0),-an-anime-illustration-of-a-sport-1024x1024.gif'
// import image2 from '../../../media/0-(masterpiece_1.1),-(highest-quality_1.1),-(HDR_1.0),-an-anime-illustration-of-a-sport-1024x1024.gif'
// import image3 from '../../../media/0-(masterpiece_1.1),-(highest-quality_1.1),-(HDR_1.0),-an-anime-illustration-of-a-sport-1024x1024.gif'
// import image4 from '../../../media/0-(masterpiece_1.1),-(highest-quality_1.1),-(HDR_1.0),-an-anime-illustration-of-a-sport-1024x1024.gif'


// const bounty_detail = [
//    {
//       dollor_price : "$249.30",
//       rupees_price : "24,900",
//       due_date : "due 15 days from now",
//       status : "Open",
//       title : "UI Development with Perplexity API",
//       description : "Add a Swift UI feature where the application will show the pros and cons of different shoes using perplexity AI's API...",
//       creator : "BugFixer",
//       posting_date : "2 weeks ago",
//       No_of_applicants : "2",
//       image : "/img/1.png"
//    },
//    {
//       dollor_price : "$61.30",
//       rupees_price : "6,100",
//       due_date : "due 4 days from now",
//       status : "Open",
//       title : "Migrate from ethureum to solana blockchain",
//       description : "I have an production grade blockchain appication which is currently using ethereum but I want to migrate it to the solana.",
//       creator : "rlvntapp",
//       posting_date : "3 weeks ago",
//       No_of_applicants : "5",
//       image : "/img/2.png"
//    },
//    {
//       dollor_price : "$157.00",
//       rupees_price : "15,700",
//       due_date : "due 10 days from now",
//       status : "Open",
//       title : "Flash Development Dash: Deploy a DApp in 15 Minutes with STRATO Asset Framework!",
//       description : "Need to create a DApp or simple app on the STRATO Asset Framework (Build on Ethereum using Solidity) .This task involves utilizing an innovative tool that converts a simple asset data model...",
//       creator : "JoshuaStapleto2",
//       posting_date : "4 weeks ago",
//       No_of_applicants : "0",
//       image : "/img/3.png"
//    },
//    {
//       dollor_price : "$249.30",
//       rupees_price : "24,900",
//       due_date : "due 7 days from now",
//       status : "Open",
//       title : "Help me Integrate Ads into my Mobile App (No Code Required)",
//       description : "It's called 'Chat Uncensored AI' on the Apple App store & Google Play Store Currently, users hit a paywall after their free trial...",
//       creator : "RoshanMirajkar",
//       posting_date : "1 weeks ago",
//       No_of_applicants : "3",
//       image : "/img/4.png"
//    },
// ]

// const page = () => {

//   const {isOpen, onClose} = useSpace()
//     const form = useForm<z.infer<typeof formSchema>>({
//       resolver: zodResolver(formSchema),
//       defaultValues: {
//         name: "",
//         type: ""
//       }
//     })

//     const isLoading = form.formState.isSubmitting;

//     const onSubmit = async (values: z.infer<typeof formSchema>) => {
//       console.log(values)
//       // try {
//       //   const userMessage: ChatCompletionUserMessageParam = { role: "user", content: values.prompt };
//       //   const newMessages = [...messages, userMessage];
        
//       //   const response = await axios.post('/api/llms/chatgpt', { messages: newMessages });
//       //   setMessages((current) => [...current, userMessage, response.data]);
//       //   console.log(messages)

//       //   form.reset();
//       // } catch (error: any) {
//       //   console.log(error);
//       //     //toast.error("Something went wrong.");
//       //   }
//       //   finally {
//       //   router.refresh();
//       // }
//     }

    
//   return (
//     <div >
//       <div className="px-4 md:px-8 lg:px-12 py-10 md:py-20 rounded-md  h-[20rem] overflow-hidden flex flex-col items-center justify-center">
//        <BackgroundBeams
        
//         className="flex items-center flex-col justify-center px-2 md:px-10 w-full h-full"
//        ></BackgroundBeams>
//         <h2 className="text-white text-4xl md:text-6xl font-bold text-center">
//         Create Your Bounties
//         </h2>
//         <p className="text-white text-lg md:text-2xl max-w-xl mt-6 text-center">
//          create and rent your bounties
//         </p>
//         <div className="flex flex-row  items-center gap-4 mt-6">
          
//           <Button size="lg" className="text-sm lg:text-xl font-semibold text-primary-muted bg-gradient-to-br from-indigo-600 to-indigo-700 border border-transparent text-white rounded z-10 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 focus:ring-offset-white py-3 px-6 dark:focus:ring-offset-gray-800 transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-blue-gray-500/20 focus:scale-[1.02] focus:opacity-[0.85] focus:shadow-none active:scale-100 active:opacity-[0.85] active:shadow-none disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none flex justify-center items-center gap-2">
//             <p>Create a Bounty</p> 
//             <Plus size={20}/> 
//           </Button>

//           <Link href="/">
//                     <Button
//                       size="lg"
//                       className=" py-3 text-sm lg:text-xl font-extrabold text-primary-muted bg-white text-indigo-600 rounded z-10 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-800 transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-blue-gray-500/20 focus:scale-[1.02] focus:opacity-[0.85] focus:shadow-none active:scale-100 active:opacity-[0.85] active:shadow-none disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none"
//                     >
//                       <Link href="/#">Join Discord →</Link>
//                     </Button>
//                   </Link>
//         </div>

//       </div>

//       {/* <SpaceModal
//         title="New Bounty"
//         description="Create Your Bounty Here"  
//         isOpen={isOpen}
//         onClose={onClose}
        
//          >
//          <div  className="space-y-4 py-2 pb-4">
//          <Form {...form}>
//                <form 
//                onSubmit={form.handleSubmit(onSubmit)} 
//                className=""
//                >
//                   <FormField
//                      name="name"
//                      render={({ field }) => (
//                            <FormItem className="col-span-12 lg:col-span-10">
//                               <FormLabel>Bounty Title</FormLabel>
//                               <FormControl className="m-0 p-0">
//                                  <Input
//                                        className="border-2 border-gray-200 px-2 focus-visible:ring-0 focus-visible:ring-transparent"
//                                        placeholder="Give your Bounty a descriptive name" 
//                                  {...field}
//                                  />
//                               </FormControl>
//                               <FormMessage />
//                            </FormItem>
//                      )}
//                   />
//                   <FormField
//                      name="name"
//                      render={({ field }) => (
//                            <FormItem className="col-span-12 lg:col-span-10">
//                               <FormLabel>Target Completion Date</FormLabel>
//                               <FormControl className="m-0 p-0">
//                                  <Input
//                                        className="border-2 border-gray-200 px-2 focus-visible:ring-0 focus-visible:ring-transparent"
//                                        placeholder="Give a completion date" 
//                                        type="Date"
//                                  {...field}
//                                  />
//                               </FormControl>
//                               <FormMessage />
//                            </FormItem>
//                      )}
//                   />
//                   <FormField
//                      name="type"
//                      render={({ field }) => (
//                            <FormItem className="py-2 col-span-12 lg:col-span-10">
//                               <FormLabel>Communication Method</FormLabel>
//                               <Select onValueChange={field.onChange} defaultValue={field.value}>
//                                  <FormControl>
//                                     <SelectTrigger>
//                                     <SelectValue placeholder="Select a communication method" />
//                                     </SelectTrigger>
//                                  </FormControl>
//                                  <SelectContent>
//                                     <SelectItem value="email">Email</SelectItem>
//                                     <SelectItem value="discord">Discord</SelectItem>
                                    
//                                  </SelectContent>
//                                  <FormDescription>
//                                     Select the type of prompt you want to rent
//                                  </FormDescription>
//                               </Select>
//                               <FormMessage />
//                            </FormItem>
//                      )}
//                   />
//                   <FormField
//                      name="email"
//                      render={({ field }) => (
//                            <FormItem className="col-span-12 lg:col-span-10">
//                               <FormLabel>Email</FormLabel>
//                               <FormControl className="m-0 p-0">
//                                  <Input
//                                        className="border-2 border-gray-200 px-2 focus-visible:ring-0 focus-visible:ring-transparent"
//                                        placeholder="Email Address" 
//                                        type="email"
//                                  {...field}
//                                  />
//                               </FormControl>
//                               <FormMessage />
//                            </FormItem>
//                      )}
//                   />
//                   <FormField
//                      name="email"
//                      render={({ field }) => (
//                            <FormItem className="col-span-12 lg:col-span-10">
//                               <FormLabel>Description</FormLabel>
//                               <FormControl className="m-0 p-0">
//                                  <Input
//                                        className="border-2 border-gray-200 px-2 focus-visible:ring-0 focus-visible:ring-transparent"
//                                        placeholder="Write a description for your bounty" 
//                                        type="email"
//                                  {...field}
//                                  />
//                               </FormControl>
//                               <FormMessage />
//                            </FormItem>
//                      )}
//                   />
//                   <div className="pt-6 space-x-2 flex items-center justify-end">
//                      <Button
//                         variant="outline"
//                         onClick={onClose}>
//                            Cancel
//                      </Button>
//                      <Button
//                         type="submit">Continue
//                      </Button>
//                   </div>
//                </form>
//                </Form>
//             </div> 
//       </SpaceModal>  */}

//       {/* All Bounties */}
//       <div className="px-4 md:px-0 md:w-9/12 mx-auto py-10 md:py-20">
//          {/* searcbar with button */}
//          <div className="flex flex-col md:flex-row items-center justify-between gap-3 md:gap-8 w-full">
//             <div className="w-full md:w-[50%] md:-mt-6">
//                <SearchBar />
//             </div>

//             <div >
//                <Form {...form}>
//                   <form className="flex gap-3 md:justify-end">

//                   <div>
                  
//                   <FormField
//                         name="select"
//                         render={({ field }) => (
//                               <FormItem className="py-2 col-span-12 lg:col-span-10">
//                                  {/* <FormLabel>Communication Method</FormLabel> */}
//                                  <Select onValueChange={field.onChange} defaultValue={field.value}>
//                                     <FormControl>
//                                        <SelectTrigger>
//                                        <SelectValue placeholder="Sort By Categories" />
//                                        </SelectTrigger>
//                                     </FormControl>
//                                     <SelectContent>
//                                        <SelectItem value="recommended">All</SelectItem>
//                                        <SelectItem value="applications">Web</SelectItem>
//                                        <SelectItem value="posting">Mobile</SelectItem>
//                                        <SelectItem value="reward">BlockChain</SelectItem>
//                                        <SelectItem value="reward">AI</SelectItem>
//                                        <SelectItem value="reward">ML</SelectItem>
                                       
//                                     </SelectContent>
                                    
//                                  </Select>
//                                  <FormMessage />
//                               </FormItem>
//                         )}
//                   />
//                   </div>

//                   <div>
                  
//                   <FormField
//                         name="select"
//                         render={({ field }) => (
//                               <FormItem className="py-2 col-span-12 lg:col-span-10">
//                                  {/* <FormLabel>Communication Method</FormLabel> */}
//                                  <Select onValueChange={field.onChange} defaultValue={field.value}>
//                                     <FormControl>
//                                        <SelectTrigger>
//                                        <SelectValue placeholder="Sort By" />
//                                        </SelectTrigger>
//                                     </FormControl>
//                                     <SelectContent>
//                                        <SelectItem value="recommended">Sort By Recommended</SelectItem>
//                                        <SelectItem value="applications">Sort By Applications</SelectItem>
//                                        <SelectItem value="posting">Sort By Posting Data</SelectItem>
//                                        <SelectItem value="reward">Sort By Reward</SelectItem>
                                       
//                                     </SelectContent>
                                    
//                                  </Select>
//                                  <FormMessage />
//                               </FormItem>
//                         )}
//                   />
//                   </div>

                //   <div>
                //   <FormField
                //         name="type"
                //         render={({ field }) => (
                //               <FormItem className="py-2 col-span-12 lg:col-span-10">
                //                  {/* <FormLabel>Communication Method</FormLabel> */}
                //                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                //                     <FormControl>
                //                        <SelectTrigger>
                //                        <SelectValue placeholder="Bounties" />
                //                        </SelectTrigger>
                //                     </FormControl>
                //                     <SelectContent>
                //                        <SelectItem value="all-bounties">All Bounties</SelectItem>
                //                        <SelectItem value="open-bounties">Open Bounties</SelectItem>
                //                        <SelectItem value="progress-bounties">In Progress Bounties</SelectItem>
                //                        <SelectItem value="completed-bounties">Completed Bounties</SelectItem>
                //                        <SelectItem value="canceled-bounties">Canceled Bounties</SelectItem>
                                       
                //                     </SelectContent>
                                    
                //                  </Select>
                //                  <FormMessage />
                //               </FormItem>
                //         )}
                //   />
                //   </div>

//                </form>
//                </Form>
//             </div>
//          </div>

//          {/* Cards */}
//          <div className="flex flex-col gap-4 w-full md:mt-3">
         
//          {
//             // bounty_detail.map((bounty, index) => (
            // // <div className="dark:bg-black bg-gradient-to-l from-indigo-100 from-indigo-500 border border-transparent text-white rounded z-10 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-800 transition-all mt-5 md:mt-0  border-slate-800 h-full px-4 md:px-8 py-8 flex flex-col gap-4" key={index}>
            
            // //    <div className="flex justify-between items-center">
            // //       <div className="flex gap-2 items-center">
            // //          <span className="text-2xl font-bold">{bounty.dollor_price}</span>
            // //          <span className="text-gray-300">{bounty.rupees_price}</span>
            // //       </div>
            // //       <div className="flex flex-col-reverse md:flex-row justify-between items-center gap-2">
            // //          <div className="text-sm text-gray-300">{bounty.due_date}</div>
            // //          <div className=" bg-indigo-900 px-2 py-1 rounded-full text-sm">{bounty.status}</div>
            // //       </div>
            // //    </div>

            // //    <div>
            // //       <h3 className="text-2xl md:text-3xl">{bounty.title}</h3>
            // //    </div>
            // //    <div className="text-sm text-gray-300">
            // //    {bounty.description}
            // //    </div>
            // //    <div className="flex justify-between items-center">
            // //       <div className="flex justify-between items-center gap-3">
            // //          <div className="flex justify-center items-center gap-2">
            // //             <Image
            // //             className="h-auto w-8 sm:w-8 sm:h-8 rounded-full"
            // //             src={userImage}
            // //             />
            // //             <p>{bounty.creator}</p>
            // //          </div>
            // //          <div className="text-gray-300">{bounty.posting_date}</div>
            // //       </div>
            // //       <div>
            // //          {bounty.No_of_applicants} Applicants
            // //       </div>
            // //    </div>
           
            
            // // </div>
            // // ))


            // bounty_detail.map((bounty, index) => (
               // <div className="dark:bg-black bg-gradient-to-l from-indigo-100 from-indigo-500 border border-transparent text-white z-10 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-800 transition-all  border-slate-800 h-full px-4 md:px-8 py-3 flex flex-col justify-between items-center md:flex-row gap-4 rounded-xl" key={index}>
               
               // <div className="md:w-[30%]">
               // <img
                  
               //    className='-z-10 h-[170px] w-[100vw] object-fill'
               //    src={bounty.image}
               //    alt='cards image'
                  
               // />
               // </div>

               // <div className="flex flex-col gap-4 md:w-[70%]">
               //    <div className="flex justify-between items-center">
               //       <div className="flex gap-2 items-center">
               //          <span className="text-2xl font-bold">{bounty.dollor_price}</span>
               //          <span className="text-gray-300">{bounty.rupees_price}</span>
               //       </div>
               //       <div className="flex flex-col-reverse md:flex-row justify-between items-end md:items-center md:gap-2">
               //          <div className="text-sm text-gray-300">{bounty.due_date}</div>
               //          <div className=" bg-indigo-900 px-2 py-1 rounded-full text-sm">{bounty.status}</div>
               //       </div>
               //    </div>
   
               //    <div>
               //       <h3 className="text-2xl md:text-3xl">{`${bounty.title.substring(0,40)+"..."}`}</h3>
               //    </div>
               //    <div className="text-sm text-gray-300">
               //    {`${bounty.description.substring(0,100) + "..."}`}
               //    </div>
               //    <div className="flex justify-between items-center">
               //       <div className="flex justify-between items-center gap-3">
               //          <div className="flex justify-center items-center gap-2">
               //             <Image
               //             className="h-auto w-8 sm:w-8 sm:h-8 rounded-full"
               //             src={userImage}
               //             alt="user image"
               //             />
                           
               //          </div>
               //          <div className="flex flex-col md:flex-row md:items-center md:gap-2">
               //             <p>{bounty.creator}</p>
               //             <div className="text-gray-300 text-sm">{bounty.posting_date}</div>
               //          </div>
                        
               //       </div>
               //       <div>
               //          {bounty.No_of_applicants} Applicants
               //       </div>
               //    </div>
               // </div>

               // </div>
               // ))
//          }
         
//          </div>
         
//       </div>

      
//     </div>
//   )
// }

// export default page

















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
      image : "/img/1.png"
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
      image : "/img/2.png"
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
      image : "/img/3.png"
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
      image : "/img/4.png"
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
            <div className="px-4 md:px-8 lg:px-12 py-10 md:py-20 rounded-md  h-[20rem] overflow-hidden flex flex-col items-center justify-center">
                <BackgroundBeams
                    className="flex items-center flex-col justify-center px-2 md:px-10 w-full h-full"
                ></BackgroundBeams>
                <h2 className="text-white text-4xl md:text-6xl font-bold text-center">
                    Create Your Bounties
                </h2>
                <p className="text-white text-lg md:text-2xl max-w-xl mt-6 text-center">
                    create and rent your bounties
                </p>
                <div className="flex flex-row  items-center gap-4 mt-6">
                    <Button size="lg" className="text-sm lg:text-xl font-semibold text-primary-muted bg-gradient-to-br from-indigo-600 to-indigo-700 border border-transparent text-white rounded z-10 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 focus:ring-offset-white py-3 px-6 dark:focus:ring-offset-gray-800 transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-blue-gray-500/20 focus:scale-[1.02] focus:opacity-[0.85] focus:shadow-none active:scale-100 active:opacity-[0.85] active:shadow-none disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none flex justify-center items-center gap-2">
                        <p>Create a Bounty</p>
                        <Plus size={20}/>
                    </Button>

                    <Link href="/">
                        <Button
                            size="lg"
                            className=" py-3 text-sm lg:text-xl font-extrabold text-primary-muted bg-white text-indigo-600 rounded z-10 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-800 transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-blue-gray-500/20 focus:scale-[1.02] focus:opacity-[0.85] focus:shadow-none active:scale-100 active:opacity-[0.85] active:shadow-none disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none"
                        >
                            <Link href="/#">Join Discord →</Link>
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

                <div className="pt-16 text-lg">
                    <a className="hover:text-indigo-500  flex justify-center items-center gap-1" href="#"> 
                        <p>Read More</p>
                        <div><ChevronDown /></div>
                    </a>
                    
                </div>

                
            </div>
        </div>
    );
};

export default page;
