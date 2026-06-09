import React, { useEffect, useState } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { toast } from "sonner";
import { PencilIcon, Loader2 } from "lucide-react";
import Image from "next/image";
import { Button } from "../button";
import { useFetchCoinBalance } from "@/lib/userStore";
import { cn } from "@/lib/utils";
import { useUser } from "@/app/context/UserContext";

interface EditImageProps {
  user: any;
}

interface FormData {
  coverImage: FileList;
  profileImage: FileList;
}

const EditImage = ({ user }: EditImageProps) => {
  const { refreshUser } = useUser();
  const [spinLoading, setSpinLoading] = useState<boolean>(false);
  const [saveLoading, setSaveLoading] = useState<boolean>(false);
  const [showUpdateButton, setShowUpdateButton] = useState<boolean>(false);
  const [coverImagePreview, setCoverImagePreview] = useState<string | null>(
    null
  );
  const [coverImageUrl, setCoverImageUrl] = useState(user?.coverImage);

  useEffect(() => {
    setCoverImageUrl(user?.coverImage);
  }, [user]);
  const [color, setColor] = useState("");
  const [profileImagePreview, setprofileImagePreview] = useState<string | null>(
    null
  );
  
  // Custom Zoom Cropper States
  const [showCropModal, setShowCropModal] = useState<boolean>(false);
  const [imageToCrop, setImageToCrop] = useState<string | null>(null);
  const [zoom, setZoom] = useState<number>(1);
  const [xOffset, setXOffset] = useState<number>(0);
  const [yOffset, setYOffset] = useState<number>(0);
  const [croppedProfileFile, setCroppedProfileFile] = useState<File | null>(null);
  const [croppedCoverFile, setCroppedCoverFile] = useState<File | null>(null);
  const [croppingType, setCroppingType] = useState<"profile" | "cover" | null>(null);
  const [showPhotoMenu, setShowPhotoMenu] = useState<boolean>(false);
  const menuRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowPhotoMenu(false);
      }
    };

    if (showPhotoMenu) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showPhotoMenu]);

  const images = [
    `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/1.png`,
    `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/2.png`,
    `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/3.png`,
    `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/4.png`,
  ];
  const colors = ["#6EACDA", "#E3A5C7", "#E2E2B6", "#088395", "#824D74"];
  const fetchCoinBalance = useFetchCoinBalance();

  const getRandomImage = () => {
    const randomIndex = Math.floor(Math.random() * images.length);
    return images[randomIndex];
  };
  const getRandomColor = () => {
    const randomIndex = Math.floor(Math.random() * colors.length);
    return colors[randomIndex];
  };

  const randomImage = getRandomImage();

  const profileImage = user?.profileImage ?? randomImage;

  useEffect(() => {
    setColor(getRandomColor());
    fetchCoinBalance();
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors },
    clearErrors,
  } = useForm<FormData>();

  const handleCoverImageFileChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0] || null;

    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageToCrop(reader.result as string);
        setCroppingType("cover");
        setZoom(1);
        setXOffset(0);
        setYOffset(0);
        setShowCropModal(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProfileImageFileChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0] || null;

    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageToCrop(reader.result as string);
        setCroppingType("profile");
        setZoom(1);
        setXOffset(0);
        setYOffset(0);
        setShowCropModal(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEditCurrent = () => {
    setShowPhotoMenu(false);
    const currentSrc = profileImagePreview ?? profileImage;
    if (currentSrc) {
      setImageToCrop(currentSrc);
      setCroppingType("profile");
      setZoom(1);
      setXOffset(0);
      setYOffset(0);
      setShowCropModal(true);
    } else {
      toast.error("No image available to crop");
    }
  };

  const handleUploadNewClick = () => {
    setShowPhotoMenu(false);
    const input = document.getElementById("profileImageInput");
    if (input) {
      (input as HTMLInputElement).click();
    }
  };

  const handleRemoveProfile = async () => {
    setShowPhotoMenu(false);
    setSpinLoading(true);
    try {
      const req = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/update-profile-image`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ profileImage: null }),
        }
      );

      if (req.ok) {
        await refreshUser();
        setprofileImagePreview(null);
        toast.success("Profile Image Removed Successfully");
      } else {
        toast.error("Failed to remove profile image");
      }
    } catch (error) {
      console.error("Error removing profile image:", error);
      toast.error("Failed to remove profile image. Please try again.");
    } finally {
      setSpinLoading(false);
    }
  };

  const executeCrop = () => {
    if (!imageToCrop || !croppingType) return;
    if (!user) {
      toast.error("Please login to use this space");
      return;
    }
    
    setSaveLoading(true);
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.src = imageToCrop;
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const targetW = croppingType === "profile" ? 350 : 1200;
      const targetH = croppingType === "profile" ? 350 : 250;
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        setSaveLoading(false);
        return;
      }

      ctx.clearRect(0, 0, targetW, targetH);

      const W = img.width;
      const H = img.height;
      const C_W = croppingType === "profile" ? 224 : 360;
      const C_H = croppingType === "profile" ? 224 : 75;

      // Calculate the scaling factor used by object-contain in the preview
      const F = Math.min(C_W / W, C_H / H);

      // Width and height of the crop area in raw image pixels
      const sw = (C_W / zoom) / F;
      const sh = (C_H / zoom) / F;

      // Center of the crop area in raw image pixels, adjusting for CSS offset shifts
      const CenterRawX = W / 2 - (xOffset / F) / zoom;
      const CenterRawY = H / 2 + (yOffset / F) / zoom;

      // Top-left corner of the source rectangle
      const sx = CenterRawX - sw / 2;
      const sy = CenterRawY - sh / 2;

      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);
      
      canvas.toBlob(async (blob) => {
        if (!blob) {
          setSaveLoading(false);
          toast.error("Failed to crop image.");
          return;
        }

        const fileName = croppingType === "profile" ? "profile-crop.png" : "cover-crop.png";
        const croppedFile = new File([blob], fileName, { type: "image/png" });

        const fileFormData = new FormData();
        fileFormData.append("file", croppedFile);

        try {
          const mediaRes = await fetch(
            `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/media?depth=0`,
            {
              method: "POST",
              credentials: "include",
              body: fileFormData,
            }
          );

          const mediaData = await mediaRes.json();

          if (mediaRes.ok) {
            const uploadedFilesIds = mediaData.doc.id;
            const body = croppingType === "profile" 
              ? { profileImage: uploadedFilesIds }
              : { coverImage: uploadedFilesIds };

            const endpoint = croppingType === "profile"
              ? "update-profile-image"
              : "update-cover-image";

            const req = await fetch(
              `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/${endpoint}`,
              {
                method: "PATCH",
                credentials: "include",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify(body),
              }
            );

            if (req.ok) {
              await refreshUser();
              setprofileImagePreview(null);
              setCoverImagePreview(null);
              toast.success(`${croppingType === "profile" ? "Profile" : "Cover"} Image Updated Successfully`);
            } else {
              toast.error("Failed to update image on profile. Please try again.");
            }
          } else {
            console.error("Error uploading media:", mediaData);
            toast.error("Media upload failed. Please try again.");
          }
        } catch (error) {
          console.error("Upload error:", error);
          toast.error("Upload failed. Please try again.");
        } finally {
          setSaveLoading(false);
          setShowCropModal(false);
        }
      }, "image/png");
    };
  };

  const handleOnSubmitImage: SubmitHandler<FormData> = async ( formData ) => {
    if (!user) {
      toast.error("Please login to use this space");
      return;
    }

    setSpinLoading(true);

    if (croppedCoverFile) {
      const fileFormData = new FormData();
      fileFormData.append("file", croppedCoverFile);

      try {
        const mediaRes = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/media?depth=0`,
          {
            method: "POST",
            credentials: "include",
            body: fileFormData,
          }
        );

        const mediaData = await mediaRes.json();

        if (mediaRes.ok) {
          try {
            const uploadedFilesIds = mediaData.doc.id;
            const body = { coverImage: uploadedFilesIds };

            const req = await fetch(
              `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/update-cover-image`,
              {
                method: "PATCH",
                credentials: "include",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify(body),
              }
            );
            toast.success("Cover Image Updated Successfully");
            await refreshUser();
            setCoverImagePreview(null);
            setSpinLoading(false);
            setShowUpdateButton(false);
          } catch (error) {
            console.error("Error updating user profile:", error);
            toast.error("Failed to update profile image. Please try again.");
            setSpinLoading(false);
          }
        } else {
          setSpinLoading(false);
          console.error("Error uploading media:", mediaData);
          toast.error("Media upload failed. Please try again.");
        }
      } catch (mediaError) {
        setSpinLoading(false);
        console.error("Media upload error:", mediaError);
        toast.error("Media upload failed. Please try again.");
      }
    } else if (croppedProfileFile) {
      const fileFormData = new FormData();
      fileFormData.append("file", croppedProfileFile);

      try {
        const mediaRes = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/media?depth=0`,
          {
            method: "POST",
            credentials: "include",
            body: fileFormData,
          }
        );

        const mediaData = await mediaRes.json();

        if (mediaRes.ok) {
          try {
            const uploadedFilesIds = mediaData.doc.id;
            const body = { profileImage: uploadedFilesIds };

            const req = await fetch(
              `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/update-profile-image`,
              {
                method: "PATCH",
                credentials: "include",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify(body),
              }
            );
            toast.success("Profile Image Updated Successfully");
            await refreshUser();
            setprofileImagePreview(null);
            setSpinLoading(false);
            setShowUpdateButton(false);
          } catch (error) {
            console.error("Error updating user profile:", error);
            toast.error("Failed to update profile image. Please try again.");
            setSpinLoading(false);
          }
        } else {
          setSpinLoading(false);
          console.error("Error uploading media:", mediaData);
          toast.error("Media upload failed. Please try again.");
        }
      } catch (mediaError) {
        setSpinLoading(false);
        console.error("Media upload error:", mediaError);
        toast.error("Media upload failed. Please try again.");
      }
    }
  };

  return (
    <div className="rounded-t-2xl mb-4">
      <form onSubmit={handleSubmit(handleOnSubmitImage)}>
        <div
          className={`relative mt-4 md:mt-1 flex h-[210px] md:h-[257px] w-full justify-center rounded-t-2xl pb-6 transition-all duration-300 bg-slate-900 bg-no-repeat ${(coverImagePreview ?? coverImageUrl) ? "bg-cover" : "bg-cover md:bg-[length:100%_100%]"}`}
          style={{
            backgroundColor: (coverImagePreview ?? coverImageUrl) ? undefined : (color || undefined),
            backgroundImage: (coverImagePreview ?? coverImageUrl) ? `url(${encodeURI(coverImagePreview ?? coverImageUrl)})` : undefined,
            backgroundSize: (coverImagePreview ?? coverImageUrl) ? "cover" : undefined,
            backgroundPosition: (coverImagePreview ?? coverImageUrl) ? "center calc(70% - 2px)" : undefined,
          }}
        >
          <input
            type="file"
            className="hidden"
            id="coverImageInput"
            multiple
            {...register("coverImage", {
              onChange: (e) => handleCoverImageFileChange(e),
            })}
          />
          <label
            htmlFor="coverImageInput"
            className="absolute right-4 top-4 cursor-pointer bg-black/50 hover:bg-black/70 backdrop-blur-md text-white border border-white/10 text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all z-10"
          >
            <PencilIcon className="w-3.5 h-3.5" />
            <span>Edit cover</span>
          </label>

          <div className="absolute -bottom-[60px] left-1/2 -translate-x-1/2 md:ml-0 md:-bottom-24 md:left-8 md:translate-x-0 flex h-[120px] w-[120px] md:h-[160px] md:w-[160px] items-center justify-center rounded-full border-4 border-[#070010] bg-slate-900 shadow-xl shadow-black/50 z-20">
            <div className="w-full h-full relative">
              <input
                type="file"
                className="hidden"
                id="profileImageInput"
                multiple
                {...register("profileImage", {
                  onChange: (e) => handleProfileImageFileChange(e),
                })}
              />
              <div ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setShowPhotoMenu(!showPhotoMenu)}
                  className="absolute top-[85.3%] left-[85.3%] -translate-x-1/2 -translate-y-1/2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full p-2 cursor-pointer shadow-lg transition-all border border-indigo-500 z-30"
                >
                  <PencilIcon className="w-3.5 h-3.5 text-white" />
                </button>

                {showPhotoMenu && (
                  <div className="absolute right-0 bottom-10 mb-2 bg-[#0e0720] border border-white/10 rounded-xl shadow-2xl p-1.5 flex flex-col gap-1 z-40 w-32">
                    <button
                      type="button"
                      onClick={handleEditCurrent}
                      className="w-full text-left text-xs px-3 py-2 rounded-lg hover:bg-white/5 text-white/90 hover:text-white transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={handleUploadNewClick}
                      className="w-full text-left text-xs px-3 py-2 rounded-lg hover:bg-white/5 text-white/90 hover:text-white transition-colors block"
                    >
                      Upload new
                    </button>
                    <button
                      type="button"
                      onClick={handleRemoveProfile}
                      className="w-full text-left text-xs px-3 py-2 rounded-lg hover:bg-red-500/10 text-red-400 hover:text-red-300 transition-colors"
                    >
                      Remove photo
                    </button>
                  </div>
                )}
              </div>

              <Image
                width={160}
                height={160}
                className="h-full w-full rounded-full object-cover"
                src={profileImagePreview ?? profileImage}
                alt="Profile Image"
              />
            </div>
          </div>

        </div>
      </form>

      {/* Crop Modal */}
      {showCropModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/85 backdrop-blur-md">
          <div className="bg-[#0e0720] border border-white/10 rounded-2xl p-6 w-full max-w-md shadow-2xl flex flex-col items-center gap-6 text-white animate-in fade-in zoom-in-95 duration-200">
            <div className="w-full text-center">
              <h3 className="text-lg font-semibold tracking-wide">
                Crop {croppingType === "profile" ? "Profile Picture" : "Cover Image"}
              </h3>
              <p className="text-xs text-white/50 mt-1">Adjust zoom and position to fit the image perfectly</p>
            </div>

            {/* Preview Mask */}
            <div className={cn(
              "overflow-hidden border border-white/20 bg-black/40 relative flex items-center justify-center",
              croppingType === "profile" ? "w-56 h-56 rounded-full" : "w-[360px] h-[75px] rounded-lg"
            )}>
              {imageToCrop && (
                <img
                  src={imageToCrop}
                  alt="Crop Preview"
                  className="w-full h-full object-contain select-none pointer-events-none origin-center"
                  style={{
                    transform: `scale(${zoom}) translate(${xOffset}px, ${-yOffset}px)`,
                  }}
                />
              )}
            </div>

            {/* Control Sliders */}
            <div className="w-full space-y-4">
              {/* Zoom Slider */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-white/70">
                  <span>Zoom</span>
                  <span>{zoom.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min="0.2"
                  max="4"
                  step="0.05"
                  value={zoom}
                  onChange={(e) => setZoom(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
              </div>

              {/* Pan X Slider */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-white/70">
                  <span>Move Horizontal</span>
                  <span>{xOffset > 0 ? `+${xOffset}` : xOffset}px</span>
                </div>
                <input
                  type="range"
                  min="-300"
                  max="300"
                  step="1"
                  value={xOffset}
                  onChange={(e) => setXOffset(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
              </div>

              {/* Pan Y Slider */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-white/70">
                  <span>Move Vertical</span>
                  <span>{yOffset > 0 ? `+${yOffset}` : yOffset}px</span>
                </div>
                <input
                  type="range"
                  min="-300"
                  max="300"
                  step="1"
                  value={yOffset}
                  onChange={(e) => setYOffset(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 w-full mt-2">
              <Button
                type="button"
                disabled={saveLoading}
                onClick={() => {
                  setShowCropModal(false);
                  setImageToCrop(null);
                  setCroppedProfileFile(null);
                  setCroppedCoverFile(null);
                }}
                className="flex-1 bg-white/5 hover:bg-white/10 border border-white/10 text-white text-sm py-2 rounded-xl"
              >
                Cancel
              </Button>
              <Button
                type="button"
                disabled={saveLoading}
                onClick={executeCrop}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white text-sm py-2 rounded-xl shadow-lg shadow-indigo-600/20"
              >
                {saveLoading ? (
                  <span className="flex items-center justify-center gap-1.5">
                    Uploading <Loader2 className="w-4 h-4 animate-spin" />
                  </span>
                ) : (
                  "Apply"
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EditImage;
