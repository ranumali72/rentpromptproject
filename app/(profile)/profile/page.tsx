import { Metadata } from "next";
import Image from "next/image";
import { PlusCircleIcon } from "lucide-react";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { UserProduct } from "@/components/UserProduct";
import { SpaceEmptyPlaceholder } from "@/components/CreateSpace";
import ProfileSidebar from "@/components/ProfileSidebar";
import { YourProduct, madeForSpaces } from "../data/spaces";
import { spacelists } from "../data/spacelists";
import UserProfile from "@/components/ui/userprofile/userprofile";
import GeneralInfo from "@/components/ui/userprofile/generalinfo";
import AllProject from "@/components/ui/userprofile/allproject";

export const metadata: Metadata = {
  title: "Profile",
  description: "using the components.",
};

export default function ProfilePage() {
  return (
    <>
      {/* <div className="px-4 ">
        PROFILE
      </div> */}
      <div className="block md:block">
        <div className="border-t">
          <div className="bg-background">
            <div className="grid lg:grid-cols-5 ">
              <div className="hidden lg:block">
        {/* user profile sidebar */}
                <ProfileSidebar playlists={spacelists} />
              </div>
              <div className="col-span-3 lg:col-span-4 lg:border-l">
                <div className="h-full px-4 py-6 lg:px-8">
                  {/* userprofile section*/}
                  <UserProfile />

                  {/* General Information section*/}
                  <GeneralInfo />

                  {/* all project details section*/}
                  <AllProject />

                  
                    {/* in below this previous tabing */}
                  {/* <Tabs defaultValue="Product" className="h-full space-y-6">
                    <div className="space-between flex items-center">
                      <TabsList>
                        <TabsTrigger value="Product" className="relative">
                          Products
                        </TabsTrigger>
                        <TabsTrigger value="Space">Spaces</TabsTrigger>
                        <TabsTrigger value="live" disabled>
                          Rent
                        </TabsTrigger>
                      </TabsList>
                      <div className="ml-auto mr-4">
                        <Button>
                          <Link href={"/space"} className="flex">
                          <PlusCircleIcon className="mr-2 h-5 w-4" />
                          Create space
                          </Link>
                        </Button>
                      </div>
                    </div>
                    <TabsContent
                      value="Product"
                      className="border-none p-0 outline-none"
                    >
                      <div className="flex items-center justify-between">
                        <div className="space-y-1">
                          <h2 className="text-2xl font-semibold tracking-tight">
                            Listen Now
                          </h2>
                          <p className="text-sm text-muted-foreground">
                            Top picks for you. Updated daily.
                          </p>
                        </div>
                      </div>
                      <Separator className="my-4" />
                      <div className="relative">
                        <ScrollArea>
                          <div className="flex space-x-4 pb-4">
                            {YourProduct.map((album) => (
                              <UserProduct
                                key={album.name}
                                album={album}
                                className="w-[250px]"
                                aspectRatio="portrait"
                                width={250}
                                height={330}
                              />
                            ))}
                          </div>
                          <ScrollBar orientation="horizontal" />
                        </ScrollArea>
                      </div>
                      <div className="mt-6 space-y-1">
                        <h2 className="text-2xl font-semibold tracking-tight">
                          Made for You
                        </h2>
                        <p className="text-sm text-muted-foreground">
                          Your personal playlists. Updated daily.
                        </p>
                      </div>
                      <Separator className="my-4" />
                      <div className="relative">
                        <ScrollArea>
                          <div className="flex space-x-4 pb-4">
                            {madeForSpaces.map((album) => (
                              <UserProduct
                                key={album.name}
                                album={album}
                                className="w-[150px]"
                                aspectRatio="square"
                                width={150}
                                height={150}
                              />
                            ))}
                          </div>
                          <ScrollBar orientation="horizontal" />
                        </ScrollArea>
                      </div> 
                    </TabsContent>
                    <TabsContent
                      value="Space"
                      className="h-full flex-col border-none p-0 data-[state=active]:flex"
                    >
                      <div className="flex items-center justify-between">
                        <div className="space-y-1">
                          <h2 className="text-2xl font-semibold tracking-tight">
                            All Spaces
                          </h2>
                          <p className="text-sm text-muted-foreground">
                            Your Recent Spaces
                          </p>
                        </div>
                      </div>
                      <Separator className="my-4" /> 
                      <SpaceEmptyPlaceholder />
                    </TabsContent>
                  </Tabs> */}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
