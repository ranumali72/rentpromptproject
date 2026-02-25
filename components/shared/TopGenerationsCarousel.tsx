"use client";
import React, { useRef, useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Sparkles, Star, Loader2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
interface GenerationItem {
    id: string;
    prompt?: string;
    imageUrl?: string;
    votes?: number;
    creatorName?: string;
    user?: {
        username?: string;
        user_name?: string;
        profileImage?: string | { url?: string };
    };
}

interface TopGenerationsCarouselProps {
    title: string;
    generations: GenerationItem[];
    loading: boolean;
    period: "week" | "month" | "all";
    onPeriodChange: (period: "week" | "month" | "all") => void;
    viewAllHref?: string;
}

export default function TopGenerationsCarousel({
    title,
    generations,
    loading,
    period,
    onPeriodChange,
    viewAllHref,
}: TopGenerationsCarouselProps) {
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const [showLeftScroll, setShowLeftScroll] = useState(false);
    const [showRightScroll, setShowRightScroll] = useState(true);

    const checkScrollButtons = () => {
        if (scrollContainerRef.current) {
            const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
            setShowLeftScroll(scrollLeft > 0);
            setShowRightScroll(scrollLeft < scrollWidth - clientWidth - 10);
        }
    };

    const scrollCarousel = (direction: "left" | "right") => {
        if (scrollContainerRef.current) {
            scrollContainerRef.current.scrollBy({
                left: direction === "left" ? -300 : 300,
                behavior: "smooth",
            });
        }
    };

    useEffect(() => {
        checkScrollButtons();
        window.addEventListener("resize", checkScrollButtons);
        return () => window.removeEventListener("resize", checkScrollButtons);
    }, [generations]);

    return (
        <div className="space-y-4">
            {/* Header */}
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between px-2 gap-3 md:gap-0">
                <div className="flex items-center justify-between w-full md:w-auto">
                    <h3 className="text-xl md:text-3xl text-secondary-foreground font-black">
                        {title}
                    </h3>
                    {viewAllHref && (
                        <Link
                            href={viewAllHref}
                            className="text-xs text-muted-foreground hover:text-primary transition-colors flex items-center gap-1 md:hidden"
                        >
                            View all →
                        </Link>
                    )}
                </div>

                <div className="flex items-center gap-4">
                    <div className="flex gap-2">
                        {(["week", "month", "all"] as const).map((p) => (
                            <button
                                key={p}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    e.preventDefault();
                                    onPeriodChange(p);
                                }}
                                className={cn(
                                    "px-2 md:px-3 py-0.5 md:py-1 rounded-full text-xs font-normal md:font-bold transition-all border",
                                    period === p
                                        ? "bg-secondary-foreground/10 border-secondary-foreground text-secondary-foreground shadow-[0_0_10px_rgba(167,139,250,0.2)]"
                                        : "bg-white/5 border-white/5 text-muted-foreground hover:bg-white/10 hover:text-white"
                                )}
                            >
                                {p === "week" ? "This Week" : p === "month" ? "This Month" : "All Time"}
                            </button>
                        ))}
                    </div>
                    {viewAllHref && (
                        <Link
                            href={viewAllHref}
                            className="text-xs text-muted-foreground hover:text-primary transition-colors hidden md:flex items-center gap-1"
                        >
                            View all →
                        </Link>
                    )}
                </div>
            </div>

            {/* Carousel */}
            <div className="relative w-full group/carousel">
                {showLeftScroll && !loading && (
                    <button
                        onClick={(e) => { e.stopPropagation(); e.preventDefault(); scrollCarousel("left"); }}
                        className="absolute left-0 top-1/2 -translate-y-1/2 z-40 p-2 rounded-full bg-black/60 border border-white/10 text-white shadow-xl hover:bg-black/80 hover:scale-110 transition-all"
                    >
                        <ChevronLeft className="w-6 h-6" />
                    </button>
                )}
                {showRightScroll && !loading && (
                    <button
                        onClick={(e) => { e.stopPropagation(); e.preventDefault(); scrollCarousel("right"); }}
                        className="absolute right-0 top-1/2 -translate-y-1/2 z-40 p-2 rounded-full bg-black/60 border border-white/10 text-white shadow-xl hover:bg-black/80 hover:scale-110 transition-all"
                    >
                        <ChevronRight className="w-6 h-6" />
                    </button>
                )}

                <div
                    ref={scrollContainerRef}
                    onScroll={checkScrollButtons}
                    className="flex overflow-x-auto gap-4 md:gap-8 pb-6 md:pb-12 snap-x mandatory no-scrollbar cursor-grab active:cursor-grabbing scroll-smooth"
                >
                    <div className="shrink-0 md:w-0 snap-start" />

                    {loading ? (
                        [...Array(6)].map((_, i) => (
                            <div key={i} className="flex-none w-[140px] md:w-[200px] aspect-[2/3] rounded-xl bg-secondary/30 animate-pulse snap-center" />
                        ))
                    ) : generations.length === 0 ? (
                        <div className="w-full h-40 flex items-center justify-center text-muted-foreground border border-dashed rounded-xl shrink-0">
                            No generations available
                        </div>
                    ) : (
                        generations.slice(0, 10).map((gen, index) => (
                            <motion.div
                                key={gen.id}
                                initial={{ opacity: 0, scale: 0.9 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.05 }}
                                className="group relative flex-none w-[160px] md:w-[240px] aspect-[2/3] snap-start pt-4"
                            >
                                {/* Big Rank Number - purple */}
                                <div
                                    className="absolute -left-2 md:-left-6 bottom-0 z-20 text-[6rem] md:text-[9rem] leading-none font-black text-transparent select-none transition-opacity duration-300 group-hover:opacity-0"
                                    style={{ WebkitTextStroke: "2px rgba(167,139,250,0.6)" }}
                                >
                                    {index + 1}
                                </div>
                                <div
                                    className="absolute -left-2 md:-left-6 bottom-0 z-40 text-[6rem] md:text-[9rem] leading-none font-black select-none transition-opacity duration-300 group-hover:opacity-0"
                                    style={{ color: "rgba(139,92,246,0.10)" }}
                                >
                                    {index + 1}
                                </div>

                                {/* Card */}
                                <div className="relative w-full h-full rounded-2xl overflow-hidden bg-card border border-white/10 shadow-2xl transition-transform duration-300 group-hover:scale-105 group-hover:z-30 group-hover:shadow-[0_0_30px_rgba(168,85,247,0.3)]">
                                    {gen.imageUrl ? (
                                        <Image
                                            src={gen.imageUrl}
                                            alt="Generation"
                                            fill
                                            className="object-cover transition-transform duration-700 group-hover:scale-110"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center bg-secondary text-muted-foreground">
                                            <Sparkles className="w-8 h-8 opacity-20" />
                                        </div>
                                    )}

                                    <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-60 group-hover:opacity-90 transition-opacity" />

                                    {/* Hover Content */}
                                    <div className="absolute inset-0 flex flex-col justify-end p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black/40 backdrop-blur-[2px]">
                                        <div className="transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300 space-y-2">
                                            <p className="text-white font-bold line-clamp-2 text-sm leading-tight">"{gen.prompt}"</p>
                                            <div className="flex items-center justify-between text-xs pt-2 border-t border-white/10">
                                                <Link
                                                    href={`/users/${gen.user?.username || gen.user?.user_name || "anonymous"}`}
                                                    onClick={(e) => e.stopPropagation()}
                                                    className="flex items-center gap-2 text-white/80 hover:text-primary transition-colors"
                                                >
                                                    <Avatar className="w-5 h-5 border border-white/20">
                                                        <AvatarImage src={typeof gen.user?.profileImage === "string" ? gen.user.profileImage : gen.user?.profileImage?.url} />
                                                        <AvatarFallback className="text-[8px] bg-black">
                                                            {(gen.creatorName || gen.user?.user_name || "A").charAt(0)}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                    <span className="truncate max-w-[80px]">{gen.creatorName || gen.user?.user_name || "Anon"}</span>
                                                </Link>
                                                <div className="flex items-center gap-1 text-yellow-500 font-bold">
                                                    <Star className="w-3 h-3 fill-current" /> {gen.votes}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Mobile Stats */}
                                    <div className="absolute bottom-2 right-2 flex md:hidden items-center gap-1 px-2 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-[10px] font-bold">
                                        <Star className="w-3 h-3 text-yellow-500 fill-current" />
                                        <span>{gen.votes}</span>
                                    </div>
                                </div>
                            </motion.div>
                        ))
                    )}

                    <div className="flex-none md:w-0" />
                </div>
            </div>
        </div>
    );
}
