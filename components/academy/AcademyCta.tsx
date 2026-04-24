"use client";

import Link from "next/link";
import { Button } from "../ui/button";
import { ArrowRight, BookOpen, Users, Award } from "lucide-react";
import CtaBg from "../main/background/testimonialbg";
import CurvedLoop from "../home/CurvedLoop";
import { useState } from "react";
import CourseQueryModal from "./CourseQueryModal";

export default function AcademyCta() {
  const [queryModalOpen, setQueryModalOpen] = useState(false);

  return (
    <div className="relative flex flex-col items-center mt-16 mx-auto overflow-hidden">
      
      {/* Content */}
      <div className="relative z-10 flex flex-col items-center justify-center px-4 py-16 sm:py-20 md:py-24 lg:py-32 text-center max-w-5xl mx-auto">
        {/* Headline */}
        <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6">
          Ready to Master AI?
        </h2>
        
        <p className="text-lg sm:text-xl md:text-2xl text-gray-200 mb-8 max-w-3xl">
         Join thousands of learners transforming their careers through the best AI online courses, hands-on workshops, and guided mentorship.
        </p>
        
        {/* Feature highlights */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10 w-full max-w-4xl">
          <div className="flex flex-col items-center text-white">
            <div className="bg-primary/20 p-3 rounded-full mb-3">
              <BookOpen className="h-6 w-6" />
            </div>
            <h3 className="font-semibold text-lg mb-1">Expert-led prompt engineering courses</h3>
            {/* <p className="text-sm text-gray-300">Learn from industry professionals</p> */}
          </div>
          
          <div className="flex flex-col items-center text-white">
            <div className="bg-primary/20 p-3 rounded-full mb-3">
              <Users className="h-6 w-6" />
            </div>
            <h3 className="font-semibold text-lg mb-1">Community support from peers learning together
</h3>
            {/* <p className="text-sm text-gray-300">Connect with fellow learners</p> */}
          </div>
          
          <div className="flex flex-col items-center text-white">
            <div className="bg-primary/20 p-3 rounded-full mb-3">
              <Award className="h-6 w-6" />
            </div>
            <h3 className="font-semibold text-lg mb-1">Certified Completion to validate your skills</h3>
            {/* <p className="text-sm text-gray-300">Earn recognized certificates</p> */}
          </div>
        </div>
        
        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-center">
          <Link href="#workshops" className="w-full sm:w-auto">
            <Button
              size="lg"
              className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground font-semibold px-8 py-3 text-base transition-all duration-200 ease-in-out transform hover:-translate-y-1"
            >
              Start Today
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
          
          <Button
            variant="outline"
            size="lg"
            onClick={() => setQueryModalOpen(true)}
            className="w-full sm:w-auto border-border text-white hover:bg-white hover:text-primary font-semibold px-8 py-3 text-base transition-all duration-200 ease-in-out"
          >
            Contact Us
          </Button>
        </div>
        
        {/* Additional info */}
        <p className="text-sm text-gray-300 mt-6">
       Whether you’re searching for free AI courses, a structured ai course for beginners, or an advanced ai prompt engineering course, RentPrompts Academy is built to help you learn, build, and grow — all in one place.
        </p>
      </div>

      {/* Query Modal */}
      <CourseQueryModal
        isOpen={queryModalOpen}
        onClose={() => setQueryModalOpen(false)}
        course={{
          id: "general",
          title: "Academy Support",
        }}
        onSuccess={() => setQueryModalOpen(false)}
      />
    </div>
  );
}