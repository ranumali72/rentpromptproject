"use client";
import React, { useState, useEffect } from "react";
import { Rocket, Package, Trophy, GraduationCap, FileText, RefreshCw } from "lucide-react";
import ExpandableList from "@/components/ui/ExpandableList";
import ProductExpandableList from "@/components/ui/productExpandableList";
import Bounty from "./Bounty";
import Blog from "./Blog";
import Course from "./Course";
import RemixList from "./RemixList";

interface WorkGalleryProps {
  rappsData: any;
  productsData: any;
  bountiesData: any;
  blogsData: any;
  coursesData: any;
  remixesData: any;
  user: any;
  userId: string;
}

const WorkGallery: React.FC<WorkGalleryProps> = ({
  rappsData,
  productsData,
  bountiesData,
  blogsData,
  coursesData,
  remixesData,
  user,
  userId,
}) => {
  const tabs = [
    { id: "rapps", label: "AI Apps", count: rappsData?.totalDocs ?? 0, hasData: rappsData?.docs?.length > 0, icon: Rocket },
    { id: "products", label: "Products", count: productsData?.totalDocs ?? 0, hasData: productsData?.docs?.length > 0, icon: Package },
    { id: "bounties", label: "Bounties", count: bountiesData?.totalDocs ?? 0, hasData: bountiesData?.docs?.length > 0, icon: Trophy },
    { id: "courses", label: "Courses", count: coursesData?.totalDocs ?? 0, hasData: coursesData?.docs?.length > 0, icon: GraduationCap },
    { id: "blogs", label: "Blogs", count: blogsData?.totalDocs ?? 0, hasData: blogsData?.docs?.length > 0, icon: FileText },
    { id: "remixes", label: "Remixes", count: remixesData?.totalDocs ?? 0, hasData: remixesData?.docs?.length > 0, icon: RefreshCw },
  ].filter(tab => tab.hasData);

  // Set the first available tab as default active tab
  const [activeTab, setActiveTab] = useState<string>("");

  useEffect(() => {
    if (tabs.length > 0 && !activeTab) {
      setActiveTab(tabs[0].id);
    }
  }, [tabs, activeTab]);

  if (tabs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center w-full py-24 mb-16 rounded-2xl border border-white/[0.06] bg-white/[0.02]">
        <div className="relative flex items-center justify-center w-24 h-24 mb-6 rounded-full bg-slate-800/50 border border-white/[0.05] shadow-[0_0_40px_rgba(139,92,246,0.15)]">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-violet-400 opacity-80">
            <path d="M20 12V7C20 5.89543 19.1046 5 18 5H13.5L11.5 3H5C3.89543 3 3 3.89543 3 5V19C3 20.1046 3.89543 21 5 21H11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M18 22C19.6569 22 21 20.6569 21 19C21 17.3431 19.6569 16 18 16C16.3431 16 15 17.3431 15 19C15 20.6569 16.3431 22 18 22Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M21 16L22.5 14.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M13.5 14.5L15 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M11 11H13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.5"/>
            <path d="M11 15H13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.5"/>
          </svg>
        </div>
        <h3 className="text-slate-200 font-semibold text-lg tracking-wide mb-2">Workspace is Empty</h3>
        <p className="text-slate-500 text-sm text-center max-w-xs leading-relaxed">
          Looks like there are no published works here yet. Check back later!
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 w-full mb-16">
      {/* Horizontal scrollable tab buttons with border bottom */}
      <div className="flex items-center gap-6 md:gap-8 overflow-x-auto overflow-y-hidden [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] border-b border-white/[0.08] w-full">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const TabIcon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 pb-3.5 text-xs md:text-sm font-semibold tracking-wide transition-all shrink-0 cursor-pointer border-b-2 -mb-[1px] ${
                isActive
                  ? "border-violet-500 text-white"
                  : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              <TabIcon className={`w-3.5 h-3.5 md:w-4 md:h-4 ${isActive ? "text-violet-400" : "text-slate-500"}`} />
              <span>{tab.label}</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded-md ${
                isActive ? "bg-violet-500/20 text-violet-400" : "bg-white/[0.05] text-slate-500"
              }`}>
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tab Content Area */}
      <div className="w-full mt-2">
        {activeTab === "rapps" && rappsData.docs && (
          <div className="w-full">
            <ExpandableList 
              initialItems={rappsData.docs} 
              user={user} 
              totalDocs={rappsData.totalDocs}
              userId={userId}
              apiEndpoint={`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/rapps/get-user-approved-rapps`}
            />
          </div>
        )}

        {activeTab === "products" && productsData.docs && (
          <div className="w-full">
            <ProductExpandableList 
              initialItems={productsData.docs} 
              user={user} 
              totalDocs={productsData.totalDocs}
              userId={userId}
              apiEndpoint={`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/products/get-user-approved-products`}
            />
          </div>
        )}

        {activeTab === "bounties" && bountiesData.docs && (
          <div className="w-full">
            <Bounty 
              initialItems={bountiesData.docs} 
              user={user} 
              totalDocs={bountiesData.totalDocs}
              userId={userId}
              apiEndpoint={`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties/get-user-approved-bounties`}
            />
          </div>
        )}

        {activeTab === "blogs" && blogsData.docs && (
          <div className="w-full">
            <Blog 
              initialItems={blogsData.docs} 
              user={user} 
              totalDocs={blogsData.totalDocs}
              userId={userId}
              apiEndpoint={`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/blogs/get-user-approved-blogs`}
            />
          </div>
        )}

        {activeTab === "courses" && coursesData.docs && (
          <div className="w-full">
            <Course 
              initialItems={coursesData.docs} 
              user={user} 
              totalDocs={coursesData.totalDocs}
              userId={userId}
              apiEndpoint={`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/courses/get-user-approved-courses`}
            />
          </div>
        )}

        {activeTab === "remixes" && remixesData.docs && (
          <div className="w-full">
            <RemixList 
              initialItems={remixesData.docs} 
              user={user} 
              totalDocs={remixesData.totalDocs}
              userId={userId}
              apiEndpoint={`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/community-generations/get-user-approved-remixes`}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default WorkGallery;
