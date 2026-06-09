"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import axios from "axios";
import { useCoinBalance } from "@/lib/userStore";
import EditImage from "./editImage";
import NameAndDetail from "./nameAndDetail";
import ApiKeyFetch from "./ApiKeyFetch";
import Link from "next/link";
import { Rocket, Star, Layers, Coins } from "lucide-react";

interface UserProfileProps {
  user: any;
}

const UserProfile = ({ user }: UserProfileProps) => {
  const [rappCount, setRappCount] = useState<number | null>(null);
  const [productCount, setProductCount] = useState<number | null>(null);

  const coinBalance = useCoinBalance();

  const userId = user.id;
  const follower = user?.followersLength ?? 0;
  const following = user?.followingLength ?? 0;

  const displaycoinBalance = coinBalance.toFixed(1);

  useEffect(() => {
    const fetchRappCount = async () => {
      try {
        const { data } = await axios.get(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/getRappCount/${userId}`
        );
        const count = data.count.totalDocs;
        setRappCount(count);
      } catch (err) {
        console.error("Error fetching rapps:", err);
        setRappCount(0);
      }
    };
    fetchRappCount();
  }, [userId]);

  useEffect(() => {
    const fetchProductCount = async () => {
      try {
        const { data } = await axios.get(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/getProductCount/${userId}`
        );
        const count = data.count.totalDocs;
        setProductCount(count);
      } catch (err) {
        console.error("Error fetching rapps:", err);
        setProductCount(0);
      }
    };
    fetchProductCount();
  }, [userId]);

  return (
    <>
      <EditImage user={user} />

      <div className="pb-6 pt-4">
        {/* Header Identity Row: Username/Profession (left), Socials (right) */}
        <div className="w-full">
          <NameAndDetail user={user} rappCount={rappCount ?? 0} />
        </div>

        {/* Mobile View: 4-Column horizontal stats row (Joules, AI Apps, Assets, Top Creator) with icons */}
        <div className="flex md:hidden flex-col items-center w-full mt-6 gap-5">
          <div className="flex items-center justify-between w-full px-1 text-center">
            <div className="flex flex-col items-center flex-1">
              <Image
                src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                alt="Joules"
                width={18}
                height={18}
                className="w-[18px] h-[18px] object-contain mb-1"
              />
              <span className="text-sm font-bold text-white">{displaycoinBalance}</span>
              <span className="text-[9px] text-slate-500 font-semibold uppercase tracking-wider mt-0.5">Joules</span>
            </div>
            <div className="h-8 w-[1px] bg-white/10" />
            <div className="flex flex-col items-center flex-1">
              <Rocket className="w-[18px] h-[18px] text-white mb-1" />
              {rappCount === null ? (
                <div className="h-[20px] w-6 bg-white/10 rounded animate-pulse my-0.5" />
              ) : (
                <span className="text-sm font-bold text-white">{rappCount}</span>
              )}
              <span className="text-[9px] text-slate-500 font-semibold uppercase tracking-wider mt-0.5">AI Apps</span>
            </div>
            <div className="h-8 w-[1px] bg-white/10" />
            <div className="flex flex-col items-center flex-1">
              <Layers className="w-[18px] h-[18px] text-white mb-1" />
              {productCount === null ? (
                <div className="h-[20px] w-6 bg-white/10 rounded animate-pulse my-0.5" />
              ) : (
                <span className="text-sm font-bold text-white">{productCount}</span>
              )}
              <span className="text-[9px] text-slate-500 font-semibold uppercase tracking-wider mt-0.5">Assets</span>
            </div>
            <div className="h-8 w-[1px] bg-white/10" />
            <div className="flex flex-col items-center flex-1">
              <Star className="w-[18px] h-[18px] text-white mb-1" />
              <span className="text-sm font-bold text-white">Top</span>
              <span className="text-[9px] text-slate-500 font-semibold uppercase tracking-wider mt-0.5">Creator</span>
            </div>
          </div>
        </div>

        {/* V5 Grid Layout: 4 Feature Cards (Joules, Apps, Creator status, Assets) */}
        <div className="hidden md:grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
          {/* Joules Card */}
          <div className="bg-white/[0.02] border border-white/[0.05] hover:border-white/[0.1] rounded-2xl p-4 flex items-center gap-4 transition-all duration-300">
            <Image
              src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
              alt="Joules"
              width={22}
              height={22}
              className="w-[22px] h-[22px] object-contain shrink-0"
            />
            <div className="flex flex-col">
              <div className="flex items-baseline gap-1.5">
                <span className="text-xl font-bold text-white">{displaycoinBalance}</span>
                <span className="text-xs font-semibold text-slate-300">Joules</span>
              </div>
              <span className="text-[10px] text-slate-500 font-medium">Balance</span>
            </div>
          </div>

          {/* AI Apps Card */}
          <div className="bg-white/[0.02] border border-white/[0.05] hover:border-white/[0.1] rounded-2xl p-4 flex items-center gap-4 transition-all duration-300">
            <Rocket className="w-[22px] h-[22px] text-white shrink-0" />
            <div className="flex flex-col">
              <div className="flex items-baseline gap-1.5">
                {rappCount === null ? (
                  <div className="h-[28px] w-12 bg-white/10 rounded animate-pulse" />
                ) : (
                  <span className="text-xl font-bold text-white">{rappCount}</span>
                )}
                <span className="text-xs font-semibold text-slate-300">AI Apps</span>
              </div>
              <span className="text-[10px] text-slate-500 font-medium">Published</span>
            </div>
          </div>

          {/* Assets Card */}
          <div className="bg-white/[0.02] border border-white/[0.05] hover:border-white/[0.1] rounded-2xl p-4 flex items-center gap-4 transition-all duration-300">
            <Layers className="w-[22px] h-[22px] text-white shrink-0" />
            <div className="flex flex-col">
              <div className="flex items-baseline gap-1.5">
                {productCount === null ? (
                  <div className="h-[28px] w-12 bg-white/10 rounded animate-pulse" />
                ) : (
                  <span className="text-xl font-bold text-white">{productCount}</span>
                )}
                <span className="text-xs font-semibold text-slate-300">Assets</span>
              </div>
              <span className="text-[10px] text-slate-500 font-medium">Listed</span>
            </div>
          </div>

          {/* Top Creator Card */}
          <div className="bg-white/[0.02] border border-white/[0.05] hover:border-white/[0.1] rounded-2xl p-4 flex items-center gap-4 transition-all duration-300">
            <Star className="w-[22px] h-[22px] text-white shrink-0" />
            <div className="flex flex-col">
              <div className="flex items-baseline gap-1.5">
                <span className="text-sm font-bold text-white">Top Creator</span>
              </div>
              <span className="text-[10px] text-slate-500 font-medium">This month</span>
            </div>
          </div>
        </div>

      </div>
      
      {/* API Key Section styled as a clean standalone glass strip */}
      <div id="api-key-section" className="mb-6 bg-white/[0.02] backdrop-blur-md border border-white/[0.08] rounded-2xl px-6 py-4">
        <ApiKeyFetch /> 
      </div>
    </>
  );
};
export default UserProfile;
