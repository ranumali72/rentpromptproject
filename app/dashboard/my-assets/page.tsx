"use client";

import { useEffect, useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, MoreVertical, Music, PlusCircleIcon } from "lucide-react";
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
import { ChevronLeft, ChevronRight } from "lucide-react";
import { StoragePurchaseModal } from "@/components/StoragePurchaseModal";
import ConfirmationModal from "@/components/ui/dashboard/confirmdelete";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useUser } from "@/app/context/UserContext";


interface SavedItems {
  modelName: any;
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
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const { user, setUser, isLoadingUser } = useUser();
  const searchParams = useSearchParams();

  // Initialize mediaType from ?type= URL param (set by My Stuff sidebar links)
  const typeParam = searchParams.get("type") as "image" | "video" | "audio" | null;
  const [mediaType, setMediaType] = useState<"image" | "video" | "audio">(
    typeParam && ["image", "video", "audio"].includes(typeParam) ? typeParam : "image"
  );

  // sourceTab: 'model' or 'ai-apps'
  const [sourceTab, setSourceTab] = useState<"model" | "ai-apps">("model");
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const router = useRouter();
  const [currentlyPlaying, setCurrentlyPlaying] = useState(null);
  const videoRef = useRef(null);
  // In your component where you handle deletions:
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  const fetchSavedImages = async (pageNum: number, isInitial = false) => {
    const type = 'marketplace'
    try {
      if (isInitial) setLoading(true);
      else setLoadingMore(true);

      const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/myaiassets/getMyAssets/${type}?limit=20&depth=1&page=${pageNum}`, {method: 'GET', credentials: 'include'});
      if (!response.ok) throw new Error("Failed to fetch images");
      const responseData = await response.json();
      
      const newDocs = responseData.data.docs || [];
      
      if (isInitial) {
        setItems(newDocs);
      } else {
        setItems(prev => [...prev, ...newDocs]);
      }
      
      setHasNextPage(responseData.data.hasNextPage || false);

    } catch (error) {
      toast.error("Failed to load your saved images");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    fetchSavedImages(1, true);
  }, []);

  const handleLoadMore = () => {
    if (!loadingMore && hasNextPage) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchSavedImages(nextPage, false);
    }
  };



  // Sync mediaType when URL param changes (e.g. browser back/forward)
  useEffect(() => {
    if (typeParam && ["image", "video", "audio"].includes(typeParam)) {
      setMediaType(typeParam);
    }
  }, [typeParam]);

  useEffect(() => {
    setSourceTab("model");
  }, [mediaType]);

  const filteredItems = items.filter(
    (item) => item.mediaType === mediaType
  );

  const handleDeleteClick = (itemID: string) => {
    setItemToDelete(itemID);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    setIsDeleting(true)

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/myaiassets/${itemToDelete}`, {
        method: "DELETE", credentials: 'include'
      });
      if (!response.ok) throw new Error("Failed to delete image");
      setItems((prev) => prev.filter((item) => item.id !== itemToDelete));
      toast.success(` ${mediaType} deleted successfully`);
      setIsDeleting(false)
    } catch (error) {
      setIsDeleting(false)
      console.error("Error deleting image:", error);
      toast.error(`Failed to delete ${mediaType} `);
    } finally {
      setIsDeleting(false)
      setIsDeleteModalOpen(false);
      setItemToDelete(null);
    }
  };

  const handleDownload = async (item: SavedItems) => {
    try {
      const proxyUrl = `/api/proxy-asset?url=${encodeURIComponent(item.media.url)}`;
      const response = await fetch(proxyUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = item.media.filename || `download.${item.mediaType}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error downloading file:", error);
      toast.error("Failed to download file");
    }
  };

  const handleShare = async (item: SavedItems) => {
    try {
      // First, fetch the file
      const proxyUrl = `/api/proxy-asset?url=${encodeURIComponent(item.media.url)}`;
      const response = await fetch(proxyUrl);
      if (!response.ok) throw new Error('Failed to fetch file');
      const blob = await response.blob();
      const file = new File([blob], item.media.filename || `file.${item.mediaType}`, {
        type: item.media.mimeType || blob.type,
      });

      // Check if Web Share API supports files
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: item.media.filename || 'My Media',
          files: [file],
        });
      } else {
        // Fallback for browsers that don't support file sharing
        // Create a temporary download link
        const url = URL.createObjectURL(file);
        const a = document.createElement('a');
        a.href = url;
        a.download = file.name;
        document.body.appendChild(a);
        a.click();

        // Clean up
        setTimeout(() => {
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        }, 100);

        toast.success("File downloaded - you can now share it manually");
      }
    } catch (error) {
      if (error.name !== 'AbortError') {
        console.error("Error sharing file:", error);
        toast.error("Failed to share file");
      }
    }
  };



  const formatBytes = (bytes: number | undefined, decimals = 2) => {
    if (bytes === 0 || bytes === undefined) return '0 Bytes';

    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];

    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  };

  // Only block render on the data fetch — user context may load slightly later
  // (StorageStatus has its own !user guard, so it safely hides itself until user loads)
  if (loading) {
    return (
      <>
        <TopHeader user={user} title="My Assets" buttonName="My Assets" />
        <div className="mx-auto px-4 pb-8">
          {/* Media type buttons + storage bar */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
            <div className="flex gap-2">
              <Skeleton className="h-9 w-24 rounded-xl" />
              <Skeleton className="h-9 w-24 rounded-xl" />
              <Skeleton className="h-9 w-24 rounded-xl" />
            </div>
            <div className="flex items-center gap-4 ml-auto">
              <Skeleton className="h-8 w-36 rounded-full" />
              <Skeleton className="h-8 w-36 rounded-full" />
            </div>
          </div>

          {/* Asset card grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="relative rounded-lg overflow-hidden shadow-md bg-gray-900"
              >
                <Skeleton className="w-full aspect-[4/3] rounded-lg" />
                <div className="px-2 py-2 space-y-2">
                  <Skeleton className="h-2.5 w-3/4 rounded" />
                  <Skeleton className="h-2.5 w-1/2 rounded" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </>
    );
  }

  const StorageStatus = () => {
    const [showPurchaseModal, setShowPurchaseModal] = useState(false);

    if (!user) return null;

    // Calculate total used storage in MB
    const usedMB = items.reduce((sum, item) => {
      return sum + (item.media.filesize || 0) / (1024 * 1024);
    }, 0);

    const limitMB = user.storageLimitMB; // Default to 30 MB if not set

    const percentage = Math.min(100, (usedMB / limitMB) * 100);

    return (
      <>
        <div className="flex items-center gap-4 ml-auto">
          <div className="text-sm text-gray-300 mt-2">
            <div className="w-30 h-2 bg-gray-700 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${percentage > 90
                  ? 'bg-red-500'
                  : 'bg-gradient-to-r from-indigo-500 to-purple-500'
                  }`}
                style={{ width: `${percentage}%` }}
              ></div>
            </div>
            Storage: {usedMB.toFixed(1)}/{limitMB} MB
          </div>
          <Badge
            className="px-4 py-1.5 text-sm font-medium shadow-sm"
            variant="default"
            onClick={() => setShowPurchaseModal(true)}
            role="button"
          >
             Purchase Storage
          </Badge>
        </div>

        <StoragePurchaseModal
          isOpen={showPurchaseModal}
          onClose={() => setShowPurchaseModal(false)}
          onPurchaseSuccess={(newLimit) => {
            setUser({ ...user, storageLimitMB: newLimit });
            toast.success(`Storage limit increased to ${newLimit}MB!`);
          }}
        />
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
      <div className=" mx-auto px-4 pb-8">
        {/* Media Type Buttons */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div className="flex gap-2">
            <Button
              size="sm"
              onClick={() => setMediaType("image")}
              className={`px-4 py-2 rounded-xl transition-all duration-300 font-semibold border-2 ${mediaType === "image"
                ? "bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-md border-transparent"
                : "bg-transparent text-gray-300 border-gray-600 hover:border-indigo-500 hover:text-black hover:bg-white/90"
                }`}
            >
              📷 Image
            </Button>
            <Button
              size="sm"
              onClick={() => setMediaType("video")}
             className={`px-4 py-2 rounded-xl transition-all duration-300 font-semibold border-2 ${mediaType === "video"
                ? "bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-md border-transparent"
                : "bg-transparent text-gray-300 border-gray-600 hover:border-indigo-500 hover:text-black hover:bg-white/90"
                }`}
            >
              🎥 Video
            </Button>
            <Button
              size="sm"
              onClick={() => setMediaType("audio")}
              className={`px-4 py-2 rounded-xl transition-all duration-300 font-semibold border-2 ${mediaType === "audio"
                ? "bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-md border-transparent"
                : "bg-transparent text-gray-300 border-gray-600 hover:border-indigo-500 hover:text-black hover:bg-white/90"
                }`}
            >
              🎧 Audio
            </Button>
          </div>

          <div className="w-full sm:w-auto sm:text-right">
            <StorageStatus />
          </div>
        </div>
        {filteredItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16">
            <p className="text-lg text-gray-500 mb-4">
              No {mediaType}s found
            </p>
            <Button onClick={() => router.push(`/generate/${mediaType}`)}>
              <PlusCircleIcon className="w-5 h-5 mr-2" />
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
                      <div className="p-3 md:p-5  rounded-xl border bg-gray-900/60 backdrop-blur-md shadow-md">
                      {/* Header with icon and filename */}
                      <div className="flex items-start gap-3 mb-4 md:mb-6">
                        <div className="flex  w-12 items-center justify-center rounded-lg bg-indigo-600/20 border border-indigo-500/30">
                          <Music className="w-8 h-8  text-indigo-400" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm sm:text-base text-white font-medium truncate whitespace-pre-wrap">
                            {item.media.filename || "Audio file"}
                          </p>
                          <p className="text-[11px] text-gray-400">
                            Added on{" "}
                            {new Date(item.createdAt).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </p>
                        </div>
                      </div>

                      {/* Audio element with default controls */}
                      {/* Audio element with default controls */}
                  <audio
                    controls
                    className="w-full"
                    onPlay={() => setCurrentlyPlaying(item.id)}
                    onPause={() => {
                      if (currentlyPlaying === item.id) setCurrentlyPlaying(null);
                    }}
                    ref={(audio) => {
                      if (audio && currentlyPlaying !== item.id) {
                        audio.pause();
                      }
                    }}
                  >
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
  ${isAudio ? "static bg-transparent pt-0" : "bg-gradient-to-t from-black/90 via-black/80 to-transparent"}
  px-2 pb-1 space-y-0.25
`}>
                    <p className="text-white text-[10px] truncate">
                      Saved on{" "}
                      {new Date(item.createdAt).toLocaleString("en-US", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                      {item.media.filesize && ` - ${formatBytes(item.media.filesize)}`}
                    </p>
                    {item.modelName && (
                      <p className="text-white text-[10px] truncate">
                        {item.source === "ai-apps" ? "AI App" : "Model"}: {item.modelName}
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
                            handleDeleteClick(item.id);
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

        {/* Load More Button */}
        {hasNextPage && (
          <div className="flex justify-center mt-12 mb-8">
            <Button 
              onClick={handleLoadMore} 
              disabled={loadingMore}
              variant="outline"
              className="px-8 py-6 rounded-full border-indigo-500/50 hover:bg-indigo-500/10 hover:text-indigo-400 text-gray-300 transition-all font-semibold"
            >
              {loadingMore ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Loading More...
                </>
              ) : (
                "Load More Assets"
              )}
            </Button>
          </div>
        )}

        <Dialog open={openDialog} onOpenChange={setOpenDialog}>
          <DialogPortal>
            <div className="fixed inset-0 z-50 flex items-center justify-center">
              <DialogOverlay className="fixed inset-0 bg-black/60 backdrop-blur-sm" />
              <DialogContent className="max-w-5xl w-full bg-black text-white fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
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
                {filteredItems.length > 1 && (
                  <>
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
                  </>
                )}
              </DialogContent>
            </div>
          </DialogPortal>
        </Dialog>

      </div>
      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        loading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setIsDeleteModalOpen(false)}
        title="Confirm Deletion"
        message="Are you sure you want to delete this asset ? "
      />
    </>
  );
}