"use client";

import React, { useState, useEffect, useRef } from "react";
import { ChevronDown, PlayCircle, Video, Lock, X, ListVideo, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import Image from "next/image";

import { Dialog, DialogContent } from "@/components/ui/dialog";

interface Lecture {
  title: string;
  duration?: string;
  isPreview?: boolean;
  lectureVideo?: {
    url: string;
    filename: string;
    mimeType: string;
  } | string; // Handle both populated object or ID string
}

interface Chapter {
  chapterTitle: string;
  lectures: Lecture[];
}

interface CourseDescriptionProps {
  curriculum: Chapter[];
  courseTitle?: string;
  courseThumbnailImageUrl?: string; // Static poster image shown in the list thumbnail (Udemy style)
  courseIntroVideoUrl?: string;     // Course intro/demo video URL — always shown at top of list
}

export interface CourseDescriptionHandle {
  openPreview: (lecture: Lecture) => void;
}

const CourseDescription = React.forwardRef<CourseDescriptionHandle, CourseDescriptionProps>(({ curriculum, courseTitle, courseThumbnailImageUrl, courseIntroVideoUrl }, ref) => {

  // Always expand the first section by default
  const [expandedSections, setExpandedSections] = useState<number[]>([0]);
  const [selectedLecture, setSelectedLecture] = useState<Lecture | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    setIsPlaying(false);
  }, [selectedLecture]);

  React.useImperativeHandle(ref, () => ({
    openPreview: (lecture: Lecture) => {
      // Called from the card play button — select the passed lecture.
      // The course intro entry (from courseIntroVideoUrl prop) will always be at top.
      // URL matching will highlight it correctly in the list.
      setSelectedLecture(lecture);
    }
  }));

  if (!curriculum || curriculum.length === 0) {
    return null;
  }
  
  // Flatten all lectures to find previewable ones for the modal list
  const allPreviewLectures = curriculum.flatMap(chapter => 
    chapter.lectures.filter(l => l.isPreview)
  );

  const totalSections = curriculum.length;
  const totalLectures = curriculum.reduce(
    (acc, chapter) => acc + (chapter.lectures?.length || 0),
    0
  );

  // Calculate total duration
  const parseDuration = (durationStr: string | undefined): number => {
    if (!durationStr) return 0;
    const parts = durationStr.split(':').map(Number);
    if (parts.some(isNaN)) return 0;
    
    let seconds = 0;
    if (parts.length === 3) { // HH:MM:SS
      seconds = parts[0] * 3600 + parts[1] * 60 + parts[2];
    } else if (parts.length === 2) { // MM:SS
      seconds = parts[0] * 60 + parts[1];
    } else {
      seconds = parts[0] || 0;
    }
    return seconds;
  };

  const totalSeconds = curriculum.reduce((acc, chapter) => {
    return acc + (chapter.lectures || []).reduce((chAcc, lecture) => {
      return chAcc + parseDuration(lecture.duration);
    }, 0);
  }, 0);

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);

  const totalDurationString = hours > 0 
    ? `${hours}h ${minutes}m total length`
    : `${minutes}m total length`;

  const toggleSection = (index: number) => {
    setExpandedSections((prev) =>
      prev.includes(index)
        ? prev.filter((i) => i !== index)
        : [...prev, index]
    );
  };

  const toggleAll = () => {
    if (expandedSections.length === totalSections) {
      setExpandedSections([]);
    } else {
      setExpandedSections(curriculum.map((_, i) => i));
    }
  };

  const handlePreview = (lecture: Lecture) => {
    if (lecture.isPreview) {
      setSelectedLecture(lecture);
    }
  };

  const getVideoUrl = (lecture: Lecture | null) => {
    if (!lecture?.lectureVideo) return null;
    if (typeof lecture.lectureVideo !== 'string' && lecture.lectureVideo.url) {
        return lecture.lectureVideo.url;
    }
    return null; // Handle ID-only case or missing url if needed, though backend mostly populates it
  };

  const isAllExpanded = expandedSections.length === totalSections && totalSections > 0;

  return (
    <>
      <div className="w-full text-left space-y-4 md:space-y-6 pt-10 lg:pt-14 lg:pb-3">
        
        {/* Header Section */}
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div className="space-y-6 md:space-y-4">
             <div className="flex items-center gap-3">
                <div className="w-8 h-8 md:w-10 md:h-10 bg-white/10 rounded-lg flex items-center justify-center shrink-0">
                   <ListVideo className="w-4 h-4 md:w-5 md:h-5 text-secondary-foreground" />
                </div>
                <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-secondary-foreground">
                  Course Content
                </h2>
             </div>
             
             {/* Stats & Line */}
             <div className="space-y-3">
               <div className="text-sm font-medium text-muted-foreground flex flex-wrap items-center gap-2 pl-0 md:pl-14">
                  <span>{totalSections} sections</span>
                  <span className="w-1 h-1 rounded-full bg-gray-500"></span>
                  <span>{totalLectures} lectures</span>
                  <span className="w-1 h-1 rounded-full bg-gray-500"></span>
                  <span>{totalDurationString}</span>
                </div>
             </div>
          </div>
          
          <Button
            variant="ghost" 
            onClick={toggleAll}
            className="text-white hover:text-muted-foreground font-semibold p-0 h-auto hover:bg-transparent shrink-0 self-start md:self-auto"
          >
            {isAllExpanded ? "Collapse all sections" : "Expand all sections"}
          </Button>
        </div>

        {/* Accordion List */}
        <div className="border border-white/10 rounded-xl overflow-hidden bg-black/20 backdrop-blur-sm">
          {curriculum.map((chapter, index) => {
            const isExpanded = expandedSections.includes(index);

            // Calculate chapter stats
            const chapterSeconds = (chapter.lectures || []).reduce((acc, lecture) => acc + parseDuration(lecture.duration), 0);
            const chHours = Math.floor(chapterSeconds / 3600);
            const chMinutes = Math.floor((chapterSeconds % 3600) / 60);
            const chapterDurationString = chHours > 0 
                ? `${chHours}hr ${chMinutes}min` 
                : `${chMinutes}min`;
            const lectureCount = chapter.lectures?.length || 0;
            
            return (
              <div key={index} className="border-b border-white/10 last:border-0">
                {/* Chapter Header */}
                <div 
                  onClick={() => toggleSection(index)}
                  className={cn(
                    "flex items-center justify-between p-4 md:p-5 cursor-pointer hover:bg-white/5 transition-colors select-none",
                    isExpanded ? "bg-white/5" : "bg-transparent"
                  )}
                >
                  <div className="flex items-center gap-4">
                    <ChevronDown 
                      className={cn(
                        "w-5 h-5 text-gray-400 transition-transform duration-300",
                        isExpanded ? "rotate-180" : ""
                      )} 
                    />
                    <h3 className="font-bold text-base md:text-lg text-muted-foreground">
                      {chapter.chapterTitle}
                    </h3>
                  </div>
                  
                  {/* Desktop Only Stats */}
                  <div className="hidden md:flex items-center gap-2 text-sm text-gray-500 font-medium whitespace-nowrap">
                     <span>{lectureCount} lectures</span>
                     <span className="w-1 h-1 rounded-full bg-gray-600"></span>
                     <span>{chapterDurationString}</span>
                  </div>

                </div>

                {/* Lectures List (only if expanded) */}
                {isExpanded && (
                  <div className="bg-black/40 border-t border-white/5 animate-in slide-in-from-top-2 duration-200">
                    {chapter.lectures?.map((lecture, lIndex) => {
                      return (
                        <div 
                          key={lIndex} 
                          className="flex items-center justify-between py-3 px-4 md:px-5 pl-12 md:pl-14 transition-colors group cursor-default"
                        >
                          {/* Left: Icon + Title */}
                          <div className="flex items-center gap-3 overflow-hidden">
                            <Video className={cn(
                              "w-4 h-4 shrink-0 text-gray-500"
                            )} />
                            
                            <span className={cn(
                              "text-sm md:text-base truncate pr-4 text-gray-300"
                            )}>
                              {lecture.title}
                            </span>
                          </div>

                          {/* Right: Preview + Duration */}
                          <div className="flex items-center gap-3 shrink-0 min-w-[60px] justify-end">
                            {/* Preview Button - Visible on all devices now */}
                            {lecture.isPreview && (
                               <div 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handlePreview(lecture);
                                  }}
                                  className="inline-flex items-center gap-1 cursor-pointer hover:underline text-primary group/preview"
                                >
                                  <PlayCircle className="w-3 h-3 text-primary fill-primary/20" />
                                  <span className="text-xs font-semibold">Preview</span>
                                </div>
                            )}
                            {/* Lock icon removed as per request */}
                            <span className="text-xs text-gray-500 w-[40px] text-right font-mono hidden sm:inline-block">
                              {lecture.duration || "--:--"}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

       {/* Udemy Style Video Preview Modal */}
       <Dialog open={!!selectedLecture} onOpenChange={(open) => !open && setSelectedLecture(null)}>
        <DialogContent 
          className="max-w-none w-full h-[100dvh] bg-transparent border-none shadow-none p-0 overflow-y-auto flex justify-center items-start pt-0 sm:pt-10 rounded-none sm:rounded-none data-[state=open]:slide-in-from-top-0 sm:data-[state=open]:slide-in-from-top-0 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none']"
          onClick={(e) => {
             // Close modal if clicking on the backdrop (the DialogContent itself, which covers screen)
             if (e.target === e.currentTarget) {
                setSelectedLecture(null);
             }
          }}
        >
          <div className="fixed top-[var(--rp-announcement-h,0px)] left-0 right-0 h-10 z-40 hidden sm:block backdrop-blur-sm" />
          <div className="w-full sm:max-w-3xl lg:max-w-4xl bg-[#1c1d1f] border-b sm:border border-white/10 flex flex-col min-h-[100dvh] sm:min-h-0 sm:h-auto relative shadow-2xl rounded-none sm:rounded-none">
          
          {/* Header */}
           <div className="p-4 border-b border-white/10 flex items-center justify-between bg-[#1c1d1f] 
            top-0 sm:top-10 z-50">
             <div className="space-y-1 pr-8">
                <div className="text-sm font-bold text-gray-400">Course Preview</div>
                <div className="text-base sm:text-lg font-bold text-white line-clamp-1">{courseTitle || "Course Preview"}</div>
             </div>
             
             <button 
               onClick={() => setSelectedLecture(null)}
               className="p-2 hover:bg-white/10 rounded-full transition-colors"
               aria-label="Close preview"
             >
               <X className="w-5 h-5 text-white" />
             </button>
          </div>

           <div className="w-full">
             {/* Main Player */}
             <div className="w-full bg-black aspect-video shrink-0 relative group">
                {getVideoUrl(selectedLecture) ? (
                   <>
                   <video 
                     ref={videoRef}
                     key={getVideoUrl(selectedLecture)} // Force reload on change
                     src={getVideoUrl(selectedLecture)!} 
                     controls
                     className="w-full h-full object-contain"
                     controlsList="nodownload"
                     onPlay={() => setIsPlaying(true)}
                     onPause={() => setIsPlaying(false)}
                     playsInline
                   />
                   {/* Invisible layer to catch clicks on iPad/Mobile while playing - leaves bottom 20% for controls */}
                   {isPlaying && (
                     <div
                        className="absolute inset-x-0 top-0 h-[80%] z-10 cursor-pointer"
                        onClick={() => {
                          if (videoRef.current) videoRef.current.pause();
                        }}
                     />
                   )}
                   
                   {!isPlaying && (
                      <div 
                        className="absolute inset-0 flex items-center justify-center bg-black/20 transition-all duration-300 cursor-pointer"
                        onClick={() => {
                          if (videoRef.current) videoRef.current.play();
                        }}
                      >
                        <div className="w-16 h-16 sm:w-20 sm:h-20 bg-white/90 rounded-full flex items-center justify-center shadow-2xl transform group-hover:scale-110 transition-transform duration-300">
                           <Play className="w-8 h-8 sm:w-10 sm:h-10 text-black fill-black ml-1" />
                        </div>
                      </div>
                   )}
                   </>
                ) : (
                   <div className="w-full h-full flex items-center justify-center text-gray-500 bg-zinc-900">
                      <div className="text-center">
                        <Video className="w-12 h-12 mx-auto mb-2 opacity-50" />
                        <p>Video not available</p>
                      </div>
                   </div>
                )}
             </div>

             {/* Free Sample Playlist */}
             <div className="bg-[#1c1d1f]">
                <div className="p-4 pb-2">
                   <h3 className="text-white font-bold text-md">Free Sample Videos:</h3>
                </div>
                 <div>
                     {(() => {
                       // Build the course intro entry from props — ALWAYS shown at top.
                       // This works for BOTH entry points:
                       //   1. Card play button → openPreview() sets selectedLecture w/ this URL → highlighted
                       //   2. Curriculum "Preview" button → sets selectedLecture to that lecture → intro stays at top but not highlighted
                       const introEntry = courseIntroVideoUrl && courseTitle
                         ? {
                             title: courseTitle,
                             duration: "",
                             isPreview: true,
                             _introMarker: true, // marker to identify this entry
                             lectureVideo: { url: courseIntroVideoUrl, filename: "preview", mimeType: "video/mp4" }
                           } as Lecture & { _introMarker?: boolean }
                         : null;

                       // Build display list: course intro always first, then curriculum preview lectures
                       const displayLectures: (Lecture & { _introMarker?: boolean })[] = introEntry 
                         ? [introEntry, ...allPreviewLectures]
                         : [...allPreviewLectures];

                       return displayLectures.map((lecture, i) => {
                        // isCourseIntro: is this the course intro entry at top?
                        const isCourseIntroEntry = !!(lecture as any)._introMarker;
                        
                        // isActive:
                        //   - For course intro entry: match by URL (since intro object is recreated each render)
                        //   - For curriculum lectures: match by reference
                        const selectedVideoUrl = selectedLecture?.lectureVideo && typeof selectedLecture.lectureVideo !== 'string'
                          ? selectedLecture.lectureVideo.url : null;
                        const isActive = isCourseIntroEntry
                          ? !!(selectedVideoUrl && courseIntroVideoUrl && selectedVideoUrl === courseIntroVideoUrl)
                          : selectedLecture === lecture;

                        return (
                           <div 
                             key={i}
                             onClick={() => setSelectedLecture(lecture)}
                            className={cn(
                              "flex items-center gap-3 px-4 py-3 border-b border-white/10 cursor-pointer transition-colors",
                              isActive ? "bg-[#2d2f31]" : "hover:bg-[#2d2f31]/50"
                            )}
                          >
                             {/* Thumbnail — course intro gets real image (Udemy style), others get dark bg + icon */}
                             <div className="w-[120px] h-[68px] bg-zinc-800 flex items-center justify-center shrink-0 border border-white/10 relative overflow-hidden flex-none">
                               {isCourseIntroEntry && courseThumbnailImageUrl ? (
                                 /* Real course poster image like Udemy shows instructor photo */
                                 <>
                                   <Image
                                     src={courseThumbnailImageUrl}
                                     alt={lecture.title}
                                     fill
                                     sizes="120px"
                                     className="object-cover"
                                   />
                                   {/* Play overlay on image */}
                                   <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                                     <div className={cn(
                                       "w-7 h-7 rounded-full flex items-center justify-center",
                                       isActive ? "bg-white" : "bg-black/60"
                                     )}>
                                       <Play className={cn("w-3.5 h-3.5 ml-0.5 fill-current", isActive ? "text-black" : "text-white")} />
                                     </div>
                                   </div>
                                 </>
                               ) : isActive ? (
                                  <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center">
                                      <PlayCircle className="w-8 h-8 text-black fill-current" />
                                  </div>
                               ) : (
                                  <div className="w-8 h-8 rounded-full bg-black/50 flex items-center justify-center">
                                      <Play className="w-4 h-4 text-white fill-white" />
                                  </div>
                               )}
                            </div>
                            
                            <div className="min-w-0 flex-1 flex items-start justify-between gap-3">
                               <div className="space-y-0.5 min-w-0">
                                  <p className={cn(
                                    "text-sm font-bold line-clamp-2 leading-tight",
                                    isActive ? "text-white" : "text-gray-200"
                                  )}>
                                    {lecture.title}
                                  </p>
                                  <span className="text-xs text-gray-400 block">
                                    {isCourseIntroEntry ? "Course intro" : "Video"}
                                  </span>
                               </div>
                               
                               {!isCourseIntroEntry && (
                                 <span className="text-sm text-gray-300 font-mono shrink-0 pt-0.5">
                                   {lecture.duration}
                                 </span>
                               )}
                            </div>
                         </div>
                        );
                     })
                   })()}
                    {allPreviewLectures.length === 0 && !courseIntroVideoUrl && (
                       <div className="p-8 text-center text-gray-500 text-sm">
                         No preview videos available.
                       </div>
                    )}
                </div>
             </div>
              </div>
           </div>
        </DialogContent>
      </Dialog>
    </>
  );
});

export default CourseDescription;
