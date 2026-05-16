"use client";

import React from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useAuthModal } from "@/components/Auth/AuthModal";
import { useAuth } from "@/app/context/AuthContext";

export default function CommunityCTA() {
  const { openModal } = useAuthModal();
  const { isAuthenticated } = useAuth();

  return (
    <section className="py-4 relative overflow-hidden">
      <div className="container px-4 mx-auto text-center space-y-8">
        <motion.h2
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-4xl md:text-7xl font-black tracking-tighter leading-none text-white max-w-4xl mx-auto"
        >
          Ready to Join <br />
          the <span className="text-secondary-foreground">Revolution?</span>
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="text-muted-foreground text-sm md:text-lg max-w-2xl mx-auto leading-relaxed"
        >
          Thirty thousand builders, creators, and learners are already earning with AI.
          Pick your path — and start building your AI future today.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
        >
          {isAuthenticated ? (
            <Link href="/dashboard">
              <Button
                size="lg"
                className="font-black rounded-xl px-10 h-14 text-lg shadow-lg transition-all hover:scale-105 active:scale-95"
              >
                Go to Dashboard
              </Button>
            </Link>
          ) : (
            <Button
              size="lg"
              onClick={() => openModal("signup")}
              className="font-black rounded-xl px-10 h-14 text-lg shadow-lg transition-all hover:scale-105 active:scale-95"
            >
              Join for Free
            </Button>
          )}
          <Link href="https://discord.gg/kPkYbzMvN3">
            <Button variant="outline" size="lg" className="bg-white/5 border-white/10 hover:bg-white/10 text-white font-black rounded-xl px-10 h-14 text-lg backdrop-blur-sm transition-all hover:scale-105 active:scale-95">
              Join Discussion on Discord
            </Button>
          </Link>
        </motion.div>
      </div>

      {/* Background Decorative Glow */}
      <div className="absolute -z-10 bottom-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-64 bg-primary/20 blur-[120px] rounded-full opacity-30" />
    </section>
  );
}
