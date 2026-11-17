"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import GlobalCard from "@/app/card";
import { motion } from "framer-motion";
import { useUser } from "@/app/context/UserContext";
import { useInViewOnce } from "@/hooks/useInViewOnce";
import { useAllModels, isAdminUser } from "@/hooks/useAllModels";
import {
  Sparkles,
  Image as ImageIcon,
  Video,
  Music,
  Type,
  Search,
  SlidersHorizontal,
  LucideIcon,
} from "lucide-react";

type ModelType = "all" | "image" | "video" | "audio" | "text";

interface ModelItem {
  id: string;
  name: string;
  description?: string;
  type: ModelType;
  organization?: string;
  organizationImage?: string;
  modelImage?: string | { url: string };
  slug?: string;
  isFeatured?: boolean;
  createdAt?: string;
  created_at?: string;
}

const filterTabs: { id: ModelType; label: string; icon: LucideIcon; iconColor: string }[] = [
  { id: "all",   label: "All Models", icon: Sparkles,   iconColor: "text-primary"   },
  { id: "image", label: "Image",      icon: ImageIcon,  iconColor: "text-[#d946ef]" },
  { id: "video", label: "Video",      icon: Video,      iconColor: "text-[#f97316]" },
  { id: "audio", label: "Audio",      icon: Music,      iconColor: "text-[#22c55e]" },
  { id: "text",  label: "Text",       icon: Type,       iconColor: "text-[#0ea5e9]" },
];

export default function GenerateModelsSection() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<ModelType>("all");
  const [pausedNew, setPausedNew]     = useState(false);
  const scrollRefNew                  = useRef<HTMLDivElement>(null);
  const router                        = useRouter();

  // This section sits far below the fold on /generate (after the reels strip,
  // gallery and arena cards), so the ~200 KB catalogue is only requested once the
  // user approaches it — the skeleton below keeps its space reserved until then.
  // It used to be fetched on mount, competing with the above-the-fold content.
  const sectionRef = useRef<HTMLElement | null>(null);
  const shouldLoad = useInViewOnce(sectionRef);
  // The list is the same for every regular visitor, so it is fetched without
  // credentials (faster, edge-cacheable). Admins additionally get not-yet-approved
  // models from this endpoint, so for them it is still sent with credentials.
  const { user, isLoadingUser } = useUser();
  const withCredentials = isAdminUser(user);
  const modelsQuery = useAllModels<ModelItem>({
    enabled: shouldLoad && !isLoadingUser,
    withCredentials,
  });
  const models = modelsQuery.data ?? [];
  const loading = !modelsQuery.isSuccess && !modelsQuery.isError;

  useEffect(() => {
    if (modelsQuery.isError) {
      console.error("Failed to fetch models:", modelsQuery.error);
    }
  }, [modelsQuery.isError, modelsQuery.error]);

  // Auto-scroll for New Models strip
  useEffect(() => {
    const el = scrollRefNew.current;
    if (!el || loading) return;
    let pos = el.scrollLeft;
    let frameId: number;
    const step = () => {
      if (!pausedNew) {
        pos += 0.8;
        if (pos >= el.scrollWidth / 2) {
          pos -= el.scrollWidth / 2;
        }
        el.scrollLeft = pos;
      } else {
        pos = el.scrollLeft;
        // Optional: loop around when scrolling manually too far right
        if (pos >= el.scrollWidth / 2) {
          el.scrollLeft = pos - el.scrollWidth / 2;
          pos = el.scrollLeft;
        }
      }
      frameId = requestAnimationFrame(step);
    };
    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [loading, pausedNew]);

  // New Models — newest 8, looped for infinite scroll effect
  const newModels = [...models]
    .sort((a, b) => new Date(b.createdAt ?? b.created_at ?? 0).getTime() - new Date(a.createdAt ?? a.created_at ?? 0).getTime())
    .slice(0, 8);
  const loopedNew = [...newModels, ...newModels];

  const filteredModels = models.filter((m) => {
    const matchesType   = activeFilter === "all" || m.type === activeFilter;
    const matchesSearch =
      searchQuery.trim() === "" ||
      m.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.organization?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.description?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesSearch;
  });

  const activeTab = filterTabs.find((t) => t.id === activeFilter)!;

  return (
    <section ref={sectionRef} className="w-full py-8 md:px-4">

      {/* ── NEW MODELS horizontal strip ─────────────────────────── */}
      <div className="mb-10">
        <div className="mb-3">
          <h2 className="text-2xl md:text-3xl font-semibold text-secondary-foreground">
            New Models
          </h2>
          <p className="text-muted-foreground text-sm mt-0.5">
            Discover the latest AI models recently added to our collection.
          </p>
        </div>

        <div className="border-t-2 border-indigo-600 mt-3 relative">
          {loading ? (
            <div className="flex gap-6 overflow-x-hidden py-6">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="min-w-[280px] h-[340px] bg-card/30 animate-pulse rounded-2xl border border-border/40 shrink-0"
                />
              ))}
            </div>
          ) : (
            <div
              ref={scrollRefNew}
              className="flex gap-6 overflow-x-auto py-6 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
              style={{ scrollBehavior: "auto" }}
            >
              {loopedNew.map((m, idx) => (
                <div
                  key={`new-${m.id}-${idx}`}
                  className="min-w-[280px] sm:min-w-[300px] lg:min-w-[320px] shrink-0"
                  onMouseEnter={() => setPausedNew(true)}
                  onMouseLeave={() => setPausedNew(false)}
                >
                  <GlobalCard
                    id={m.id}
                    isModel={true}
                    showCostInfo={false}
                    isFeatured={m.isFeatured}
                    name={m.name}
                    description={m.description}
                    images={m.modelImage}
                    modelType={m.type}
                    modelName={m.organization}
                    href={`/generate/${m.type}/${m?.slug}`}
                    footerClass="pb-0"
                    productCard={true}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── ALL MODELS header ───────────────────────────────────── */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-1">
          <Sparkles className="w-4 h-4 text-primary" />
          <span className="text-xs font-medium text-secondary-foreground uppercase tracking-wider">
            AI Models
          </span>
        </div>
        <h2 className="text-2xl md:text-3xl font-bold text-foreground">
          Explore All Models
        </h2>
        <p className="text-muted-foreground text-sm mt-1">
          Discover the full collection — image, video, audio, and text generation.
        </p>
      </div>

      {/* Search + Filters Row */}
      <div className="flex flex-col md:flex-row gap-3 items-start md:items-center justify-between mb-5">
        <div className="relative w-full md:max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search models..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-card/60 border-2 border-border/50 rounded-xl pl-9 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition-all"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {filterTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveFilter(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 border flex-none
                  ${isActive
                    ? "bg-secondary-foreground/10 border-secondary-foreground/50 text-secondary-foreground"
                    : "bg-card/40 border-white/10 text-muted-foreground hover:bg-secondary-foreground/10 hover:border-secondary-foreground/50 hover:text-secondary-foreground"
                  }`}
              >
                <Icon className={`w-3.5 h-3.5 ${tab.iconColor}`} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Count badge */}
      <div className="flex items-center gap-2 mb-4">
        <SlidersHorizontal className="w-4 h-4 text-muted-foreground" />
        <span className="text-sm text-muted-foreground">
          {loading
            ? "Loading..."
            : `${filteredModels.length} model${filteredModels.length !== 1 ? "s" : ""} found`}
          {activeFilter !== "all" && (
            <span className="ml-1 font-medium text-secondary-foreground">
              in {activeTab.label}
            </span>
          )}
        </span>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={`skeleton-${i}`}
              className="h-[340px] bg-card/30 animate-pulse rounded-2xl border border-border/40"
            />
          ))}
        </div>
      ) : filteredModels.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-14 h-14 rounded-full bg-card/50 border border-border/40 flex items-center justify-center mb-4">
            <Search className="w-6 h-6 text-muted-foreground" />
          </div>
          <h3 className="text-base font-semibold text-foreground mb-1">No models found</h3>
          <p className="text-muted-foreground text-sm">Try adjusting your search or filter.</p>
          <button
            onClick={() => { setSearchQuery(""); setActiveFilter("all"); }}
            className="mt-4 px-4 py-2 rounded-xl bg-primary/10 border border-primary/20 text-primary text-sm font-medium hover:bg-primary/20 transition-colors"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <motion.div
          key={`${activeFilter}-${searchQuery}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
        >
          {filteredModels.map((m, idx) => (
            <motion.div
              key={`${m.id}-${idx}`}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.25, delay: Math.min(idx * 0.02, 0.3) }}
            >
              <GlobalCard
                id={m.id}
                isModel={true}
                showCostInfo={false}
                isFeatured={m.isFeatured}
                name={m.name}
                description={m.description}
                images={m.modelImage}
                modelType={m.type}
                modelName={m.organization}
                href={`/generate/${m.type}/${m?.slug}`}
                footerClass="pb-0"
                productCard={true}
              />
            </motion.div>
          ))}
        </motion.div>
      )}
    </section>
  );
}
