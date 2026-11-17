"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import GlobalCard from "@/app/card";
import { motion } from "framer-motion";
import { Sparkles, Image as ImageIcon, Video, Music, Type, Search, SlidersHorizontal } from "lucide-react";
import { BackButton } from "@/components/ui/helper/backbutton";

type ModelType = "all" | "image" | "video" | "audio" | "text";

const filterTabs: { id: ModelType; label: string; icon: any; iconColor: string }[] = [
  { id: "all",   label: "All Models", icon: Sparkles,   iconColor: "text-primary"      },
  { id: "image", label: "Image",      icon: ImageIcon,  iconColor: "text-[#d946ef]"    },
  { id: "video", label: "Video",      icon: Video,      iconColor: "text-[#f97316]"    },
  { id: "audio", label: "Audio",      icon: Music,      iconColor: "text-[#22c55e]"    },
  { id: "text",  label: "Text",       icon: Type,       iconColor: "text-[#0ea5e9]"    },
];

const VALID_FILTERS: ModelType[] = ["all", "image", "video", "audio", "text"];

function toValidFilter(value: string | undefined): ModelType {
  if (!value) return "all";
  return VALID_FILTERS.includes(value as ModelType) ? (value as ModelType) : "all";
}

export default function AllModelsPageContent() {
  const [models, setModels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();
  const params = useParams();

  // Always derive filter from URL — stays in sync with back/forward navigation
  const rawFilter = Array.isArray(params.filter) ? params.filter[0] : params.filter;
  const activeFilter = toValidFilter(rawFilter as string | undefined);

  // Push new URL when filter tab is clicked
  const handleFilterChange = (filter: ModelType) => {
    if (filter === "all") {
      router.push("/generate/models", { scroll: false });
    } else {
      router.push(`/generate/models/${filter}`, { scroll: false });
    }
  };

  useEffect(() => {
    const fetchModels = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/models/getAllModel?limit=0`,
          { credentials: "include" }
        );
        const data = await res.json();
        setModels(data.data || []);
      } catch (err) {
        console.error("Failed to fetch models:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchModels();
  }, []);

  const filteredModels = models.filter((m) => {
    const matchesType = activeFilter === "all" || m.type === activeFilter;
    const matchesSearch =
      searchQuery.trim() === "" ||
      m.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.organization?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.description?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesSearch;
  });

  const activeTab = filterTabs.find((t) => t.id === activeFilter)!;

  return (
    <div className="w-full min-h-screen relative pb-20">
      {/* Back Button + Hero Header — left aligned */}
      <div className="px-4 py-8 relative mt-10 md:mt-12">
        <div className="flex flex-wrap items-center gap-4 mb-4">
          <BackButton fallbackUrl="/generate" />

          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 border rounded-full bg-secondary-foreground/10 border-secondary-foreground"
          >
            <Sparkles className="w-3.5 h-3.5 text-secondary-foreground" />
            <span className="text-xs font-medium text-secondary-foreground">All AI Models</span>
          </motion.div>
        </div>

        <motion.h1
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.05 }}
          className="text-3xl md:text-5xl font-bold text-secondary-foreground mb-3"
        >
          Explore All Models
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.45, delay: 0.1 }}
          className="text-muted-foreground text-base md:text-lg max-w-2xl"
        >
          Discover the full collection of AI models — from image and video to audio and text generation, all in one place.
        </motion.p>
      </div>

      {/* Search + Filters Row */}
      <div className="relative max-w-6xl mx-auto mb-8 flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Search */}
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

        {/* Filter Tabs */}
        <div className="flex items-center gap-2 flex-wrap justify-center">
          {filterTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => handleFilterChange(tab.id)}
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

      {/* Count Badge */}
      <div className="max-w-6xl mx-auto mb-5 flex items-center gap-2">
        <SlidersHorizontal className="w-4 h-4 text-muted-foreground" />
        <span className="text-sm text-muted-foreground">
          {loading ? "Loading..." : `${filteredModels.length} model${filteredModels.length !== 1 ? "s" : ""} found`}
          {activeFilter !== "all" && (
            <span className="ml-1 font-medium text-secondary-foreground">
              in {activeTab.label}
            </span>
          )}
        </span>
      </div>

      {/* Models Grid */}
      <div className="max-w-6xl mx-auto">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {Array.from({ length: 12 }).map((_, i) => (
              <div
                key={`skeleton-${i}`}
                className="h-[340px] bg-card/30 animate-pulse rounded-2xl border border-border/40"
              />
            ))}
          </div>
        ) : filteredModels.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-16 h-16 rounded-full bg-card/50 border border-border/40 flex items-center justify-center mb-4">
              <Search className="w-7 h-7 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-1">No models found</h3>
            <p className="text-muted-foreground text-sm">
              Try adjusting your search or filter to find what you&apos;re looking for.
            </p>
            <button
              onClick={() => { setSearchQuery(""); handleFilterChange("all"); }}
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
      </div>
    </div>
  );
}
