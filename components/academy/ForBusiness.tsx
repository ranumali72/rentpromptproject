"use client";
import type { JSX } from "react";

import React from "react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Users, Video, Crown, Handshake } from "lucide-react";

interface Feature {
  icon: JSX.Element;
  title: string;
  desc: string;
}

const features: Feature[] = [
  {
    icon: <Video className="w-8 h-8 text-lime-400" />,
    title: "Self-paced video content",
    desc: "Learn on your own schedule with flexible lessons from our ai courses online free library and premium tracks.",
  },
  {
    icon: <Users className="w-8 h-8 text-lime-400" />,
    title: "Office hours with Mentors",
    desc: "Clear blockers quickly with expert guidance from industry professionals.",
  },
  {
    icon: <Crown className="w-8 h-8 text-lime-400" />,
    title: "Project driven approach",
    desc: "Gain practical, job-ready skills through real-world projects — not just theory.",
  },
  {
    icon: <Handshake className="w-8 h-8 text-lime-400" />,
    title: "Access to network of 1000+ learners",
    desc: "Join a growing network of learners who want to learn AI free and build meaningful AI-powered solutions.",
  },
];

const Forbusiness: React.FC = () => {
  return (
    <section id="business" className="w-full bg-transparent py-16 md:px-8 px-6">
      {/* Header Section */}
      <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row md:justify-between md:items-center gap-6">
        <div>
          <h2 className="text-4xl md:text-6xl font-semibold leading-tight">
            Upgrade your Team;<br className="hidden md:block" /> Upscale your Business
          </h2>
          <p className="text-gray-400 mt-4 max-w-2xl">
          Empower your organization with tailored AI learning paths. Our enterprise programs combine ai prompt engineering courses and practical training to drive efficiency, innovation, and growth.
          </p>
        </div>
   
            <Button
                      variant="outline"
                      size="lg"
                      asChild
                        className="inline-flex items-center text-center justify-center gap-2 transition-all duration-200 ease-in-out transform hover:-translate-y-1"
                      >
                        <a href="mailto:business@rentprompts.com">
                          Upgrade Your Team
                          <span className="absolute inset-x-0 w-1/2 mx-auto -bottom-px bg-gradient-to-r from-transparent via-indigo-500 to-transparent h-px" />
                        </a>
                      </Button>
      </div>

      {/* Features Section */}
      <div className="max-w-[1400px] mx-auto mt-16">
        <h3 className="text-xl font-semibold mb-8">Why learn with Rentprompts Academy ?</h3>

        <div className="grid sm:grid-cols-2 gap-10">
          {features.map((feature, i) => (
            <motion.div
              key={i}
              className="flex items-start gap-4"
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.6,
                delay: i * 0.15,
                ease: "easeOut",
              }}
              viewport={{ once: true }}
            >
              <motion.div
                whileHover={{
                  scale: 1.05,
                  boxShadow: "0px 0px 20px rgba(91, 53, 230, 0.3)",
                }}
                transition={{ type: "spring", stiffness: 200, damping: 15 }}
                className="bg-primary border border-border rounded-2xl p-5 flex items-center justify-center min-w-[72px] min-h-[72px]"
              >
                {feature.icon}
              </motion.div>

              <div>
                <h4 className="text-lg font-semibold mb-1">{feature.title}</h4>
                <p className="text-gray-400">{feature.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Forbusiness;