"use client";
import React from "react";
import { Label } from "../ui/label";

import { GithubIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "./servicesinput";

export function GetInTouch() {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    console.log("Form submitted");
  };
  return (
    <div className="w-full mx-auto rounded-none md:rounded-2xl p-4 md:p-8">
      <h1 className="text-3xl font-bold tracking-tight sm:text-3xl text-center">
        Write to us
      </h1>
      <form className="my-8" onSubmit={handleSubmit}>
        <div className="flex flex-col md:flex-row space-y-2 md:space-y-0 md:space-x-2 mb-4">
          <LabelInputContainer>
            <Label htmlFor="firstname">User Name</Label>
            <Input
              id="firstname"
              className="bg-transparent placeholder:text-slate-400 focus:text-slate-400"
              placeholder="Enter you name"
              type="text"
            />
          </LabelInputContainer>
          <LabelInputContainer>
            <Label htmlFor="phone-number">Phone</Label>
            <Input
              id="phone-number"
              className="bg-transparent placeholder:text-slate-400 focus:text-slate-400"
              placeholder="Enter your number"
              type="text"
            />
          </LabelInputContainer>
        </div>
        <LabelInputContainer className="mb-4">
          <Label htmlFor="email">Email Address</Label>
          <Input
            id="email"
            className="bg-transparent placeholder:text-slate-400 focus:text-slate-400"
            placeholder="Enter your Email"
            type="email"
          />
        </LabelInputContainer>
        <LabelInputContainer className="mb-4">
          <Label htmlFor="org-name">Organization Name</Label>
          <Input
            id="org-name"
            className="bg-transparent placeholder:text-slate-400 focus:text-slate-400"
            placeholder="Organization name"
            type="text"
          />
        </LabelInputContainer>
        <LabelInputContainer className="mb-4">
          <Label htmlFor="org-name">Your Queries</Label>
          <textarea
            name="comment"
            placeholder="Enter your comment here"
            className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background text-slate-400 file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-slate-400e focus:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          ></textarea>
        </LabelInputContainer>

        <button
          className="bg-background relative group/btn from-black dark:from-zinc-900 dark:to-zinc-900 to-neutral-600 block dark:bg-zinc-800 w-full text-white rounded-md h-10 font-medium shadow-[0px_1px_0px_0px_#ffffff40_inset,0px_-1px_0px_0px_#ffffff40_inset] dark:shadow-[0px_1px_0px_0px_var(--zinc-800)_inset,0px_-1px_0px_0px_var(--zinc-800)_inset]"
          type="submit"
        >
          Send &rarr;
          <BottomGradient />
        </button>
      </form>
    </div>
  );
}

const BottomGradient = () => {
  return (
    <>
      <span className="group-hover/btn:opacity-100 block transition duration-500 opacity-0 absolute h-px w-full -bottom-px inset-x-0 bg-gradient-to-r from-transparent via-cyan-500 to-transparent" />
      <span className="group-hover/btn:opacity-100 blur-sm block transition duration-500 opacity-0 absolute h-px w-1/2 mx-auto -bottom-px inset-x-10 bg-gradient-to-r from-transparent via-indigo-500 to-transparent" />
    </>
  );
};

const LabelInputContainer = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  return (
    <div className={cn("flex flex-col space-y-2 w-full", className)}>
      {children}
    </div>
  );
};
