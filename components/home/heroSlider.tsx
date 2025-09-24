"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import Hero from "./hero";
import Slider from "./SlideWiget";

interface HeroSliderProps {
    user:any
    // Add your props here if needed
}
const HeroSlider: React.FC<HeroSliderProps> = () => {
    const containerRef = useRef<HTMLDivElement>(null);

    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start start", "end start"],
    });

    const opacity = useTransform(scrollYProgress, [0, 0.9], [1, 0]);
    const scale = useTransform(scrollYProgress, [0, 0.9], [1, 0.95]);
    const display = useTransform(scrollYProgress,
        [0, 0.9, 0.91],
        ["block", "block", "none"]
    );

    const fadeZoomInVariants = {
        visible: { opacity: 1, scale: 1 },
        hidden: { opacity: 0, scale: 0.8 },
    };

    // Compact height for tight content spacing
    return (
        <div ref={containerRef} className="h-[100vh] sm:h-[105vh] md:h-[110vh] lg:h-[115vh]">
            <motion.div
                variants={fadeZoomInVariants}
                initial="hidden"
                animate="visible"
                style={{ opacity, scale, display }}
                className="sticky top-0 left-0 right-0 h-full flex items-start justify-center pt-16 md:pt-20"
            >
                <Hero />
            </motion.div>
            {/* <div className="absolute bottom-0 w-full">
                <Slider />
            </div> */}
        </div>
    );
};
export default HeroSlider;