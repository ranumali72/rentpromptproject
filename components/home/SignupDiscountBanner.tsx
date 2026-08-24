"use client";

import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { useUser } from "@/app/context/UserContext";
import { useAuthModal } from "@/components/Auth/AuthModal";
import { Button } from "@/components/ui/button";

const GUEST_BENEFITS = [
  "Get unlimited Nano Banana Pro",
  "Unlock your extra discount",
  "Access to Seedance 2.5",
];

const USER_BENEFITS = [
  "Track your Joule balance in real time",
  "Get early access to new AI models",
  "Manage all your apps from one dashboard",
];

const SignupDiscountBanner = () => {
  const { user } = useUser();
  const { openModal } = useAuthModal();

  return (
    <section className="py-8 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl border border-border/60 bg-gradient-to-br from-secondary via-card to-background">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary/30 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-accent/40 blur-3xl" />

          <div className="relative flex flex-col items-start gap-5 p-6 sm:gap-6 sm:p-10 md:p-14">
            {user ? (
              <>
                <h2 className="text-3xl font-extrabold uppercase leading-tight text-foreground sm:text-4xl md:text-5xl">
                  Welcome back,{" "}
                  <span className="text-primary">
                    {user.user_name ?? "creator"}
                  </span>
                </h2>

                <ul className="space-y-2">
                  {USER_BENEFITS.map((benefit) => (
                    <li
                      key={benefit}
                      className="flex items-center gap-2 text-sm text-muted-foreground sm:text-base"
                    >
                      <Check className="h-4 w-4 flex-none text-primary" />
                      {benefit}
                    </li>
                  ))}
                </ul>

                <Link href="/dashboard">
                  <Button size="lg" className="gap-2 rounded-full px-6">
                    Go to your dashboard
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <h2 className="text-3xl font-extrabold uppercase leading-tight text-foreground sm:text-4xl md:text-5xl">
                  Sign up and get your
                  <br />
                  <span className="text-primary">extra discount</span>
                </h2>

                <ul className="space-y-2">
                  {GUEST_BENEFITS.map((benefit) => (
                    <li
                      key={benefit}
                      className="flex items-center gap-2 text-sm text-muted-foreground sm:text-base"
                    >
                      <Check className="h-4 w-4 flex-none text-primary" />
                      {benefit}
                    </li>
                  ))}
                </ul>

                <Button
                  size="lg"
                  onClick={() => openModal("signup")}
                  className="rounded-full px-6"
                >
                  Sign up and get your discount
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default SignupDiscountBanner;
