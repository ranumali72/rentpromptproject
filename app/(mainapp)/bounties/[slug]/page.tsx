import React, { ReactNode } from "react";
import Link from "next/link";
import { User } from "@/server/payload-types";
import {
  ArrowLeft,
  Users,
  UserCircleIcon,
  Calendar,
  Clock,
  UsersIcon,
} from "lucide-react";
import ApplyBounty from "@/components/ApplyBounty";
import BountyShareButton from "@/components/BountyShareButton";
import Loader from "@/components/Loader";
import { cookies } from "next/headers";
import { getServerSideUser } from "../../../../lib/payload-utils";
import { Metadata } from "next";
import ApplicationTabs from "@/components/bountysteps/bountyChat";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import Container from "@/components/ui/container";
import ApplicationStatusMessage from "@/components/bountysteps/ApplicantStatus";
import { Button } from "@/components/ui/button";

interface PageProps {
  params: {
    slug: string;
  };
}

async function fetchBountyData(slug: string) {
  const response = await fetch(
    `${
      process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL
    }/api/bounties?depth=2&where[slug][equals]=${encodeURIComponent(slug)}`,
    {
      method: "GET",
    }
  );

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error("Bounty not found");
    }
    throw new Error("API fetch failed");
  }

  const data = await response.json();
  const bounty = data?.docs?.[0];

  if (!bounty) {
    throw new Error("Bounty not found");
  }

  return bounty;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  try {
    const bountyData = await fetchBountyData(params.slug);

    const bountieTitle = bountyData?.title ?? "Default Bounty Title";
    const bountieContent =
      bountyData?.content?.slice(0, 150) ?? "Default description";
    const bountieUrl = `${process.env.NEXT_PUBLIC_SERVER_URL}/bounties/${params.slug}`;
    const bountieimg =
      "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095914.webp";

    return process.env.SERVER_ENV === "prod"
      ? {
          title: bountieTitle,
          description: bountieContent,
          alternates: {
            canonical: `/bounties/${bountyData?.slug}`,
          },
          openGraph: {
            title: bountieTitle,
            description: bountieContent,
            url: bountieUrl,
            siteName: "Rentprompt.com",
            images: [bountieimg],
          },
          verification: {
            google: "s_neV4ms92S8ZM-27si9kwUBcBMpnK_q9mPCH_CyHzo",
          },
        }
      : null;
  } catch (error) {
    return {
      title: "Bounty Not Found",
      description: "The requested bounty could not be found.",
    };
  }
}

const Page = async ({ params: { slug } }: PageProps) => {
  const nextCookies = cookies();
  const { user } = await getServerSideUser(nextCookies);

  let bounty;
  try {
    bounty = await fetchBountyData(slug);
  } catch (error) {
    if (error.message === "Bounty not found") {
      notFound();
    }
    return <div>Error loading bounty. Please try again later.</div>;
  }

  const calculateDaysLeft = () => {
    const completionDate = new Date(bounty.completionDate as string);
    const currentDate = new Date();
    const timeDiff = completionDate.getTime() - currentDate.getTime();
    const daysLeft = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
    return daysLeft;
  };

  // Helper to remove time from date
  const getDateOnly = (date: Date) =>
    new Date(date.getFullYear(), date.getMonth(), date.getDate());

  // Parse bounty dates
  const completionDate = new Date(bounty.completionDate as string);
  const applyExpireDate = new Date(bounty.applyExpireDate as string);
  const currentDate = new Date();

  // Get date-only for accurate comparisons
  const today = getDateOnly(currentDate);
  const applyExpireDay = getDateOnly(applyExpireDate);
  const completionDay = getDateOnly(completionDate);

  // Condition: Can still apply?
  const isApplyExpired = today > applyExpireDay;

  // Condition: Show "Completed" only AFTER completion date
  const isCompleted = bounty.status === "completed" && today > completionDay;

  // Condition: Expired based on completionDate
  const isExpired = today > completionDay;

  const daysLeft = calculateDaysLeft();

  const bountyUser = bounty.user as User;
  const userName =
    bountyUser && typeof bountyUser !== "string"
      ? bountyUser.email.split("@")[0]
      : "Anonymous";

  const userImage = (bounty?.user as any)?.profileImage?.url;

  const applicant = bounty.applicants as any[];
  const applicantsCount = applicant.length;

  const isApplicantsLimitReached =
    applicantsCount >= (bounty.applicantsLimit as number);




// const currentDate = new Date();

// Helper to remove time from date
const getDateOnly = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

// Parse bounty dates
const completionDate = new Date(bounty.completionDate as string);
const applyExpireDate = new Date(bounty.applyExpireDate as string);

// Get date-only for accurate comparisons
const today = getDateOnly(currentDate);
const applyExpireDay = getDateOnly(applyExpireDate);
const completionDay = getDateOnly(completionDate);

// Condition: Can still apply?
const isApplyExpired = today > applyExpireDay;

// Condition: Show "Completed" only AFTER completion date
const isCompleted = bounty.status === "completed" && today > completionDay;

// Condition: Expired based on completionDate
const isExpired = today > completionDay;

// console.log(bounty)
  return (
  <>
    <Loader />
    <Container>
      {(bounty?.applicants as any)?.map((applicant: any) => {
        if (applicant?.userId === user?.id) {
          return <ApplicationStatusMessage applicant={applicant} key={applicant.id} />;
        }
        return null;
      })}

      <div className="flex flex-col md:flex-row mx-auto justify-center gap-8 w-11/12 py-6 mt-20 md:mt-16">
        <Link href="/bounties" className="left-2" prefetch>
          <Button
          variant="secondaryContrast"
          className="border-2">
            <div className="flex items-center text-md font-bold">
              <ArrowLeft size={18} />
            </div>
          </Button>
        </Link>

        <div className="w-full md:w-1/3 mx-auto">
          <div className="bg-card rounded-xl shadow-xl p-4 mb-6">
            <div className="gap-6">
              <h1 className="text-2xl md:text-3xl font-bold capitalize text-secondary-foreground">
                {bounty.title as string}
              </h1>
              <div className="text-3xl md:text-4xl font-extrabold flex items-center mt-4">
                {bounty.estimatedPrice === 0 ? (
                  <div className="px-4 py-2 rounded-full bg-gradient-to-r from-green-500 to-green-600 text-white text-xl font-bold uppercase tracking-wider shadow-md transition-all duration-300 ease-in-out hover:scale-105">
                    FREE
                  </div>
                ) : (
                  <>
                    <h3 className="text-3xl text-muted-foreground">
                      Earn {bounty.estimatedPrice as ReactNode}
                    </h3>
                    <Image
                      src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                      alt="Coin"
                      width="100"
                      height="100"
                      className="w-7 h-8 md:w-9 md:h-10 ml-2"
                      loading="lazy"
                    />
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-2 my-4">
              {bounty.bountyType && (
                <Badge variant="secondary" className="uppercase">
                  {bounty.bountyType as string}
                </Badge>
              )}
              {Array.isArray((bounty as any)?.tags) &&
                (bounty as any).tags.map((item: string) => (
                  <Badge key={item} variant="tech" className="uppercase">
                    {item}
                  </Badge>
                ))}
            </div>

            <div className="my-2">
              <p className="text-muted-foreground text-sm flex items-center">
                <Clock size={14} className="mr-1" />
                {(() => {
                  const createdAtDate = new Date(bounty.createdAt as any);
                  const currentDate = new Date();
                  const timeDifference = currentDate.getTime() - createdAtDate.getTime();
                  const daysDifference = Math.floor(timeDifference / (1000 * 3600 * 24));
                  if (daysDifference >= 7) {
                    const weeksDifference = Math.floor(daysDifference / 7);
                    return `Posted ${weeksDifference} week${weeksDifference > 1 ? "s" : ""} ago`;
                  } else {
                    return `Posted ${daysDifference} day${daysDifference > 1 ? "s" : ""} ago`;
                  }
                })()}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Image
                src={
                  userImage ||
                  "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095914.webp"
                }
                width="100"
                height="100"
                alt={`${userName}'s Profile`}
                className="w-10 h-10 md:w-12 md:h-12 rounded-full object-cover border-2 border-[hsl(var(--ring))]"
                loading="lazy"
              />
              <Link
                href={`/users/${(bounty?.user as { user_name: string })?.user_name}`}
                prefetch
              >
                <p className="text-lg md:text-lg text-secondary-foreground font-bold">
                  {(bounty?.user as { user_name: string })?.user_name ?? userName}
                </p>
              </Link>
            </div>
          </div>

          <div className="bg-card rounded-xl shadow-xl p-4 mb-6">
            <div className="space-y-1 ">
              <div className="flex justify-between items-center py-2 border-b border-border">
                <h3 className="text-base font-semibold flex items-center text-secondary-foreground">
                  <UsersIcon size={16} className="mr-2" />
                  Total Applicants:
                </h3>
                <p className="text-base text-muted-foreground font-medium">
                  {(applicant as any[]).length !== 0
                    ? `${(applicant as any[]).length} Applicants`
                    : "N/A"}
                </p>
              </div>

              <div className="flex justify-between items-center py-2 border-b border-border">
                <h3 className="text-base font-semibold flex items-center text-secondary-foreground">
                  <UsersIcon size={16} className="mr-2" />
                  Approval Limit:
                </h3>
                <p className="text-base text-muted-foreground font-medium">
                  {bounty?.applicantsLimit as number}
                </p>
              </div>

              <div className="flex justify-between items-center py-2 border-b border-border">
                <h3 className="text-base font-semibold flex items-center text-secondary-foreground">
                  <Calendar size={16} className="mr-2" />
                  Application Deadline:
                </h3>
                <p className="text-base text-muted-foreground font-medium">
                  {bounty?.applyExpireDate
                    ? new Date(bounty.applyExpireDate as string).toLocaleDateString()
                    : "N/A"}
                </p>
              </div>

              <div className="flex justify-between items-center py-2 border-b border-border">
                <h3 className="text-base font-semibold flex items-center text-secondary-foreground">
                  <Calendar size={16} className="mr-2" />
                  Completion Deadline:
                </h3>
                <p className="text-base text-muted-foreground font-medium">
                  {bounty?.completionDate
                    ? new Date(bounty.completionDate as string).toLocaleDateString()
                    : "N/A"}
                </p>
              </div>
            </div>

            <div className="flex justify-between items-center mt-6">
              <div className="flex gap-2">
                <button className="bg-card text-primary p-2 hover:bg-primary hover:text-primary-foreground rounded-lg transition-all duration-150">
  <Link
    href="https://discord.gg/kPkYbzMvN3"
    target="_blank"
    rel="noreferrer"
  >
    <span className="sr-only">Discord</span>
    <Users size={20} />
  </Link>
</button>


                <BountyShareButton />
              </div>

              <ApplyBounty
                bounty={bounty}
                index={0}
                user={user}
                bountyStatus=""
                isApplicantsLimitReached={isApplicantsLimitReached}
              />
            </div>
            <div className="text-lg text-[hsl(var(--muted-foreground))]">
              {isExpired ? " " : ``}
            </div>
          </div>
        </div>

        <div className="w-full md:w-2/3">
          <ApplicationTabs bounty={bounty} user={user} />
        </div>
      </div>
    </Container>
  </>
);
};

export default Page;
