import ProfileSidebar from "@/components/ProfileSidebar";
import { Icons } from "@/components/Icons";
import Container from "@/components/ui/container";
import { spacelists } from "@/app/(profile)/data/spacelists";
import { Each } from "@/components/each";
import { DashboardCard } from "@/components/ui/dashboardcard";

import EaringCard from "@/components/ui/earingcard";
import TopHeader from "@/components/ui/topheader";
import { cookies } from "next/headers";
import { getServerSideUser } from "@/lib/payload-utils";
import ProductsList from "@/components/ui/dashboard/productslist";
import BlogList from "@/components/ui/dashboard/blogslist";
import BountyList from "@/components/ui/dashboard/bountylist";

const CardData = [
  {
    title: "Create Product",
    description: "Easily create and manage your products.",
    Icon: "Speaker",
    href: "/dashboard/allproducts",
    disabled: false,
  },
  {
    title: "Create Bounty",
    description: "Set up bounties and reward users for contributions.",
    Icon: "Speaker",
    href: "/dashboard/createbounty",
    disabled: false,
  },
  {
    title: "Create Blog",
    description: "Share your thoughts by creating engaging blogs.",
    Icon: "Speaker",
    href: "/dashboard/allblogs",
    disabled: false,
  },
];

const earningsData = [
  { title: "Balance", value: "$0" },
  { title: "Last 7 Days", value: "$150" },
  { title: "Last 28 Days", value: "$600" },
  { title: "Total Earnings", value: "$2000" },
];

const DashBoard = async () => {
  const nextCookies = cookies();
  const { user } = await getServerSideUser(nextCookies);

  // console.log("user DashBoard",user)
  return (
    <div className="block md:block md:mt-14 items-center">
      <TopHeader title={"Welcome to RentPrompts"} />
      <Container>
        <div className="border-t">
          <div className="">
            {/* <div className="grid lg:grid-cols-5 "> */}
            {/* <div className="hidden lg:block">
                <ProfileSidebar playlists={spacelists} />
              </div> */}
            {/* <div className="col-span-3 lg:col-span-4 lg:border-l"> */}
            <div className="h-full px-4 py-6 lg:px-8">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Each
                  of={earningsData}
                  render={(item, index) => (
                    <EaringCard
                      key={index}
                      title={item.title}
                      value={item.value}
                    />
                  )}
                />
              </div>
              <div className="my-10">
                <h3 className="text-base md:text-3xl font-bold text-white">
                  Getting started
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 my-5">
                  <Each
                    of={CardData}
                    render={(item, index) => (
                      <DashboardCard
                        key={index}
                        title={item.title}
                        description={item.description}
                        Icon={item.Icon}
                        href={item.href}
                        disabled={item.disabled}
                      />
                    )}
                  />
                </div>
              </div>
            </div>
            {/* <ItemsList userId={user?.id}/> */}
            <div className="py-4 px-6 lg:px-8">
              <ProductsList userId={user?.id} title="Products" />
              <BlogList userId={user?.id} title="Blogs" />
              <BountyList userId={user?.id} title="Bounty" />
            </div>

            {/* </div> */}
            {/* </div> */}
          </div>
        </div>
      </Container>
    </div>
  );
};
export default DashBoard;
