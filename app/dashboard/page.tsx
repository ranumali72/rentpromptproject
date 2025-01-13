import ProfileSidebar from "@/components/ProfileSidebar";
import { Icons } from "@/components/Icons";
import Container from "@/components/ui/container";
import { spacelists } from "@/app/(mainapp)/(profile)/data/spacelists";
import { Each } from "@/components/each";
import { DashboardCard } from "@/components/ui/dashboardcard";

import EaringCard from "@/components/ui/earingcard";
import TopHeader from "@/components/ui/topheader";
import { cookies } from "next/headers";
import { getServerSideUser } from "@/lib/payload-utils";
import ProductsList from "@/components/ui/dashboard/productslist";
import BlogList from "@/components/ui/dashboard/blogslist";
import BountyList from "@/components/ui/dashboard/bountylist";
import EarningsSelect from "@/components/ui/dashboard/earnigcardselect";
import DataTable from "@/components/ui/dashboard/datatable";
import DataCards from "@/components/ui/dashboard/datatable";

const CardData = [
  {
    title: "Create Product",
    description: "Easily create and manage your products.",
    Icon: "Speaker",
    href: "/dashboard/createproducts",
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
    href: "/dashboard/createblogs",
    disabled: false,
  },
];

const DashBoard = async () => {
  const nextCookies = cookies();
  const { user } = await getServerSideUser(nextCookies);

  const earningsData = [
    {
      title: "Balance",
      value: user?.coinBalance.toFixed(2),
      tooltipMessage: "Your Currect Balance",
    },
    {
      title: "Last 7 Days",
      value: "150",
      tooltipMessage: "Your Last 7 Days Earing",
    },
    {
      title: "Last 28 Days",
      value: "600",
      tooltipMessage: "Your Last 28 Days Earing",
    },
    {
      title: "Total Earnings",
      value: "2000",
      tooltipMessage: "Your Total Earning",
    },
  ];
  // console.log("user DashBoard", user);
  return (
    <div className="items-center">
      <TopHeader title={"Dashboard"} />
      <div className="border-t">
        <div className="">
          <div className="h-full px-4 py-6 lg:px-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Each
                of={earningsData}
                render={(item, index) => (
                  <EaringCard
                    key={index}
                    title={item.title}
                    value={item.value}
                    tooltipMessage={item.tooltipMessage}
                  />
                )}
              />
            </div>
            {/* <EarningsSelect/> */}

            <div className="mt-10">
              <h3 className="text-base md:text-3xl font-bold text-white">
                Getting started
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-5">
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
            <DataCards userId={user?.id} />
            {/* <ProductsList userId={user?.id} title="Products" />
              <BlogList userId={user?.id} title="Blogs" />
              <BountyList userId={user?.id} title="Bounty" /> */}
          </div>

          {/* </div> */}
          {/* </div> */}
        </div>
      </div>
    </div>
  );
};
export default DashBoard;
