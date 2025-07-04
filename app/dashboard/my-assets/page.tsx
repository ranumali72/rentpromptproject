"use client";

import { useEffect, useState, useRef, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { Loader2, Eye, Trash2, Share2, MoreVertical } from "lucide-react";
import Image from "next/image";
import { toast } from "sonner";
import TopHeader from "@/components/ui/topheader";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

import { Dialog, DialogContent, DialogOverlay, DialogPortal } from "@/components/ui/dialog";
import { ChevronLeft, ChevronRight, Cross } from "lucide-react";
import { Cross1Icon } from "@radix-ui/react-icons";


interface SavedItems {
  sourceName: any;
  id: string;
  source?: string; // "model" or "ai-apps"
  image: string | { url: string; };
  mediaType: "image" | "video" | "audio";
  media: {
    mimeType: any;
    id: string;
    url: string;
    filename: string;
    width: number;
    height: number;
    filesize?: number;
  };
  createdAt: string;

}

export default function SavedImagesPage() {
  const [items, setItems] = useState<SavedItems[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  // mediaType: 'image' or 'video'
  const [mediaType, setMediaType] = useState<"image" | "video" | "audio">("image");

  // sourceTab: 'model' or 'ai-apps'
  const [sourceTab, setSourceTab] = useState<"model" | "ai-apps">("model");
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const router = useRouter();
  const [currentlyPlaying, setCurrentlyPlaying] = useState(null);
  const videoRef = useRef(null);

 useEffect(() => {
    const fetchSavedImages = async () => {
      try {
        setLoading(true);
        const response = await fetch("/api/myassets/get-all-assets?limit=0");
        if (!response.ok) throw new Error("Failed to fetch images");
        const responseData = await response.json(); 
        console.log("data", responseData)
     setItems(responseData.data || [])
        console.log("responseData.data",responseData.data)
      } catch (error) {

        toast.error("Failed to load your saved images");
      } finally {
        setLoading(false);
      }
    };
    fetchSavedImages();
  }, []);

  // Fetch user data
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_SERVER_URL}/api/users/meapi`
        );
        if (!response.ok) throw new Error("Network response was not ok");
        const data = await response.json();
        setUser(data.data);
      } catch (error) {
        console.error("Error fetching user data:", error);
      }
    };

    fetchUserData();
  }, []);

  useEffect(() => {
    setSourceTab("model");
  }, [mediaType]);

  const filteredItems = items.filter(
    (item) => item.mediaType === mediaType
  );





  const handleDelete = async (itemID: string) => {
  
  
  try {
    const response = await fetch(`/api/myassets/${itemID}`, {
      method: "DELETE",
    });
    
    if (!response.ok) throw new Error("Failed to delete image");
    
    setItems((prev) => prev.filter((item) => item.id !== itemID));
    toast.success("asset deleted successfully");
  } catch (error) {
    console.error("Error deleting image:", error);
    toast.error("Failed to delete image");
  }
};




  // const handleDownload = async (item: SavedItems) => {
  //   try {
  //     const response = await fetch(item.media.url);
  //     const blob = await response.blob();
      
  //     const url = window.URL.createObjectURL(blob);
  //     const a = document.createElement('a');
  //     a.href = url;
  //     a.download = item.media.filename || `download.${item.mediaType === 'image' ? 'png' : item.mediaType === 'video' ? 'mp4' : 'mp3'}`;
  //     document.body.appendChild(a);
  //     a.click();
  //     document.body.removeChild(a);
  //     window.URL.revokeObjectURL(url);
      
  //     toast.success('Download started');
  //   } catch (error) {
  //     console.error('Download failed:', error);
  //     toast.error('Failed to download file');
  //   }
  // };

  // // Share function
  // const handleShare = async (item: SavedItems) => {
  //   try {
  //     const response = await fetch(item.media.url);
  //     const blob = await response.blob();
  //     const file = new File([blob], item.media.filename || `shared.${item.mediaType === 'image' ? 'png' : item.mediaType === 'video' ? 'mp4' : 'mp3'}`, {
  //       type: item.media.mimeType || 'application/octet-stream'
  //     });

  //     if (navigator.share) {
  //       await navigator.share({
  //         files: [file],
  //         title: 'Check out this media!',
  //       });
  //     } else {
  //       // Fallback for browsers without Web Share API
  //       const url = window.URL.createObjectURL(blob);
  //       const a = document.createElement('a');
  //       a.href = url;
  //       a.download = file.name;
  //       document.body.appendChild(a);
  //       a.click();
  //       document.body.removeChild(a);
  //       window.URL.revokeObjectURL(url);
  //       toast.info('File downloaded instead (sharing not supported)');
  //     }
  //   } catch (error) {
  //     if (error.name !== 'AbortError') {
  //       console.error('Sharing failed:', error);
  //       toast.error('Failed to share file');
  //     }
  //   }
  // };



   // FIXED DOWNLOAD FUNCTION (WORKS WITH R2)
  const handleDownload = (item: SavedItems) => {
    try {
      // Create temporary URL with unique token
      const url = `${item.media.url}?download=1&t=${Date.now()}`;
      const a = document.createElement('a');
      a.href = url;
      a.download = item.media.filename || `download.${item.mediaType === 'image' ? 'png' : item.mediaType === 'video' ? 'mp4' : 'mp3'}`;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      
      toast.success('Download started');
    } catch (error) {
      console.error('Download failed:', error);
      toast.error('Failed to download file');
    }
  };

  // FIXED SHARE FUNCTION (WORKS WITH R2)
  const handleShare = async (item: SavedItems) => {
    try {
      if (navigator.share) {
        // Create shareable URL with token
        const shareUrl = `${window.location.origin}/share/${item.id}?t=${Date.now()}`;
        await navigator.share({
          title: 'Check out this media!',
          text: `Look what I created!`,
          url: shareUrl,
        });
      } else {
        // Fallback for desktop browsers
        navigator.clipboard.writeText(item.media.url);
        toast.info('Link copied to clipboard');
      }
    } catch (error) {
      if (error.name !== 'AbortError') {
        console.error('Sharing failed:', error);
        toast.error('Failed to share file');
      }
    }
  };


//  const handleDownload = async (item: SavedItems) => {
//     try {
//       // Create a unique URL with cache-busting parameter
//       const url = `${item.media.url}?download=true&t=${Date.now()}`;
      
//       // Fetch the file with credentials if needed
//       const response = await fetch(url, {
//         credentials: 'include',
//         mode: 'cors'
//       });
      
//       if (!response.ok) throw new Error('Failed to fetch file');
      
//       const blob = await response.blob();
//       const blobUrl = URL.createObjectURL(blob);
      
//       // Create proper filename with extension
//       const fileExt = item.mediaType === 'image' 
//         ? item.media.mimeType?.split('/')[1] || 'png'
//         : item.mediaType === 'video' ? 'mp4' : 'mp3';
      
//       const fileName = item.media.filename || 
//         `download-${Date.now()}.${fileExt}`;
      
//       // Create and trigger download
//       const a = document.createElement('a');
//       a.href = blobUrl;
//       a.download = fileName;
//       a.style.display = 'none';
//       document.body.appendChild(a);
//       a.click();
      
//       // Cleanup
//       setTimeout(() => {
//         document.body.removeChild(a);
//         URL.revokeObjectURL(blobUrl);
//       }, 100);
      
//       toast.success('Download started');
//     } catch (error) {
//       console.error('Download failed:', error);
//       toast.error('Failed to download file');
      
//       // Fallback to direct download if blob method fails
//       const fallbackUrl = `${item.media.url}?download=true&t=${Date.now()}`;
//       window.open(fallbackUrl, '_blank');
//     }
//   };
    // FIXED SHARE FUNCTION - SHARES ACTUAL FILE
  // const handleShare = async (item: SavedItems) => {
  //   try {
  //     // First fetch the file
  //     const response = await fetch(item.media.url);
  //     const blob = await response.blob();
      
  //     // Create a proper file with correct extension
  //     const fileExt = item.mediaType === 'image' ? 
  //       (item.media.mimeType?.split('/')[1] || 'png') :
  //       item.mediaType === 'video' ? 'mp4' : 'mp3';
        
  //     const fileName = item.media.filename || 
  //       `shared-file.${fileExt}`;
      
  //     const file = new File([blob], fileName, {
  //       type: item.media.mimeType || 
  //         (item.mediaType === 'image' ? 'image/png' : 
  //          item.mediaType === 'video' ? 'video/mp4' : 'audio/mpeg')
  //     });

  //     if (navigator.share && navigator.canShare?.({ files: [file] })) {
  //       await navigator.share({
  //         files: [file],
  //         title: 'Check out this media!',
  //         text: `Here's a ${item.mediaType} I created`,
  //       });
  //     } else {
  //       // Fallback for browsers that don't support file sharing
  //       const url = URL.createObjectURL(blob);
  //       const a = document.createElement('a');
  //       a.href = url;
  //       a.download = fileName;
  //       document.body.appendChild(a);
  //       a.click();
  //       document.body.removeChild(a);
  //       setTimeout(() => URL.revokeObjectURL(url), 100);
  //       toast.info('File downloaded (sharing not supported)');
  //     }
  //   } catch (error) {
  //     if (error.name !== 'AbortError') {
  //       console.error('Sharing failed:', error);
  //       toast.error('Failed to share file');
  //     }
  //   }
  // };



  const formatBytes = (bytes: number | undefined, decimals = 2) => {
    if (bytes === 0 || bytes === undefined) return '0 Bytes';

    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];

    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const StorageStatus = () => {

    if (!user || !items.length) return null;

    // Calculate total used storage in MB
    const usedMB = items.reduce((sum, item) => {
      return sum + (item.media.filesize || 0) / (1024 * 1024);
    }, 0);

    const limitMB = user.storageLimitMB; // Default to 30 MB if not set
    console.log("user.storagelimit", limitMB)
    const percentage = Math.min(100, (usedMB / limitMB) * 100);

    return (
      <>
        <div className="w-full mb-6 p-4 bg-gray-800 rounded-lg border border-gray-700">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-300">Storage</span>
            <span className="text-sm font-medium text-gray-300">
              : {usedMB.toFixed(2)} MB / {limitMB} MB
            </span>

          </div>
          <div className="w-full bg-gray-700 rounded-full h-2.5">
            <div
              className={`h-2.5 rounded-full transition-all duration-300 ${percentage > 90 ? 'bg-red-500' : 'bg-gradient-to-r from-indigo-500 to-purple-500'
                }`}
              style={{ width: `${percentage}%` }}
            ></div>
          </div>

        </div>

      </>
    );
  };

  const calculateUsedStorage = (): number => {
    if (!items.length) return 0;

    const totalBytes = items.reduce((sum, item) => {
      return sum + (item.media.filesize || 0);
    }, 0);

    return totalBytes / (1024 * 1024); // Convert bytes to MB
  };
  return (
    <>
      <TopHeader user={user} title="My Assets" buttonName="My Assets" />
      <div className="container mx-auto px-4 pb-8">
        {/* Media Type Buttons */}
        <div className="flex flex-wrap items-center gap-4 mb-8">

          <div className="flex gap-2">
            <Button
              size="sm"
              onClick={() => setMediaType("image")}
              className={`px-4 py-2 rounded-xl transition-all duration-300 font-semibold border-2 ${mediaType === "image"
                ? "bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-md border-transparent"
                : "bg-transparent text-gray-300 border-gray-600 hover:border-indigo-500 hover:text-white"
                }`}
            >
              📷 Image
            </Button>
            <Button
              size="sm"
              onClick={() => setMediaType("video")}
              className={`px-4 py-2 rounded-xl transition-all duration-300 font-semibold border-2 ${mediaType === "video"
                ? "bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-md border-transparent"
                : "bg-transparent text-gray-300 border-gray-600 hover:border-pink-500 hover:text-white"
                }`}
            >
              🎥 Video
            </Button>
            <Button
              size="sm"
              onClick={() => setMediaType("audio")}
              className={`px-4 py-2 rounded-xl transition-all duration-300 font-semibold border-2 ${mediaType === "audio"
                ? "bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-md border-transparent"
                : "bg-transparent text-gray-300 border-gray-600 hover:border-green-500 hover:text-white"
                }`}
            >
              🎧 Audio
            </Button>
          </div>

          <div className="ml-auto">
            <StorageStatus />
          </div>
        </div>
        {filteredItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16">
            <p className="text-lg text-gray-500 mb-4">
              No {mediaType} found
            </p>
            <Button onClick={() => router.push(`/generate/${mediaType}`)}>
              Generate New
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredItems.map((item) => {
              const isVideo = item.mediaType === "video";
              const isAudio = item.mediaType === "audio";

              return (
                <div
                  key={item.id}
                  className={`relative group rounded-lg overflow-hidden shadow-md bg-gray-900 ${!isAudio ? "cursor-pointer" : ""
                    }`}
                >
                  {/* Media Content */}
                  <div className={`relative ${isAudio ? "z-20" : "z-0"}`}>
                    {isAudio ? (
                      <div className="p-4 pb-12 mt-8"> {/* Increased padding-bottom */}
                        <audio controls
                          className="w-full"
                          onPlay={() => setCurrentlyPlaying(item.id)}
                          onPause={() => {
                            if (currentlyPlaying === item.id) setCurrentlyPlaying(null);
                          }}
                          ref={(audio) => {
                            if (audio && currentlyPlaying !== item.id) {
                              audio.pause();
                            }
                          }}>
                          <source src={item.media.url} type="audio/mpeg" />
                          Your browser does not support the audio element.
                        </audio>
                      </div>
                    ) : isVideo ? (
                      <video
                        src={item.media.url}
                        controls
                        className="w-full aspect-[4/3] object-cover rounded-lg"
                        onClick={() => {
                          const index = filteredItems.findIndex((i) => i.id === item.id);
                          setSelectedIndex(index);
                          setOpenDialog(true);
                        }}
                      />
                    ) : (
                      <Image
                        src={item.media.url}
                        alt={item.media.filename}
                        width={300}
                        height={225}
                        className="w-full aspect-[4/3] object-cover rounded-lg"
                        onClick={() => {
                          const index = filteredItems.findIndex((i) => i.id === item.id);
                          setSelectedIndex(index);
                          setOpenDialog(true);
                        }}
                      />
                    )}
                  </div>

                  {/* Footer - now properly positioned for all media types */}
                  <div className={`
          absolute bottom-0 left-0 right-0 
          ${isAudio ? "static bg-transparent pt-0" : "bg-gradient-to-t from-black/80 to-transparent"}
          p-2 space-y-0.5
        `}>
                    <p className="text-white text-[10px] truncate">
                      Saved on{" "}
                      {new Date(item.createdAt).toLocaleString("en-US", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                      {item.media.filesize && ` - ${formatBytes(item.media.filesize)}`}
                    </p>
                    {item.sourceName && (
                      <p className="text-white text-[10px] truncate">
                        {item.source === "ai-apps" ? "AI App" : "Model"}: {item.sourceName}
                      </p>
                    )}
                  </div>

                  {/* Overlay buttons - one version that works for all media types */}
                  <div className="absolute top-2 right-2 z-30">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="rounded-full bg-gray-800/80 hover:bg-gray-700/90 backdrop-blur-sm"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <MoreVertical className="w-4 h-4 text-white" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        className="w-36 z-40"
                        align="end"  
                        sideOffset={1}

                        onClick={(e) => e.stopPropagation()}
                      >
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation();
                           handleDownload(item);
                          }}
                        >
                          Download
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation();
                            handleShare(item);
                          }}
                        >
                          Share
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(item.id);
                          }}
                          className="text-red-600 focus:text-red-600"
                        >
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <Dialog open={openDialog} onOpenChange={setOpenDialog}>
          <DialogPortal>
            <div className="fixed inset-0 z-50 flex items-center justify-center">
              <DialogOverlay className="fixed inset-0 bg-black/60 backdrop-blur-sm" />
              <DialogContent className="max-w-5xl w-full bg-black text-white relative fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                {selectedIndex !== null && filteredItems[selectedIndex] && (
                  <div className="flex justify-center items-center">
                    {filteredItems[selectedIndex].mediaType === "video" ? (
                      <video
                        src={filteredItems[selectedIndex].media.url}
                        controls
                        autoPlay
                        className="w-full max-h-[70vh] object-contain rounded"
                      />
                    ) : (
                      <Image
                        src={filteredItems[selectedIndex].media.url}
                        alt="Selected"
                        width={800}
                        height={600}
                        className="w-full max-h-[70vh] object-contain rounded"
                      />
                    )}
                  </div>
                )}

                {/* Navigation Buttons */}
                <div className="absolute top-1/2 left-4 transform -translate-y-1/2">
                  <Button
                    variant="ghost"
                    onClick={() =>
                      setSelectedIndex((prev) =>
                        prev !== null
                          ? (prev - 1 + filteredItems.length) % filteredItems.length
                          : 0
                      )
                    }
                  >
                    <ChevronLeft />
                  </Button>
                </div>
                <div className="absolute top-1/2 right-4 transform -translate-y-1/2">
                  <Button
                    variant="ghost"
                    onClick={() =>
                      setSelectedIndex((prev) =>
                        prev !== null
                          ? (prev + 1) % filteredItems.length
                          : 0
                      )
                    }
                  >
                    <ChevronRight />
                  </Button>
                </div>

                {/* Close Button */}
                <Button
                  variant="outline"
                  className="absolute top-2 right-2"
                  onClick={() => setOpenDialog(false)}
                >
                  <Cross1Icon />
                </Button>
              </DialogContent>
            </div>
          </DialogPortal>
        </Dialog>

      </div>
    </>
  );
}
