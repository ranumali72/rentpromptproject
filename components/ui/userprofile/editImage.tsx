import React, { useEffect, useState } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { toast } from "sonner";
import { PencilIcon, Loader2 } from "lucide-react";
import Image from "next/image";
import { Button } from "../button";
import { useFetchCoinBalance } from "@/lib/userStore";

interface EditImageProps {
  user: any;
}

interface FormData {
  coverImage: FileList;
  profileImage: FileList;
}

const EditImage = ({ user }: EditImageProps) => {
  const [spinLoading, setSpinLoading] = useState<boolean>(false);
  const [showUpdateButton, setShowUpdateButton] = useState<boolean>(false);
  const [coverImagePreview, setCoverImagePreview] = useState<string | null>(
    null
  );
  const [coverImageUrl, setCoverImageUrl] = useState(user?.coverImage);
  const [color, setColor] = useState("");
  const [profileImagePreview, setprofileImagePreview] = useState<string | null>(
    null
  );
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
    setShowUpdateButton(true);
    const file = e.target.files?.[0] || null;

    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCoverImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setCoverImagePreview(null);
    }
  };

  const handleProfileImageFileChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setShowUpdateButton(true);
    const file = e.target.files?.[0] || null;

    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setprofileImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setprofileImagePreview(null);
    }
  };

  const handleOnSubmitImage: SubmitHandler<FormData> = async ( formData ) => {
    if (!user) {
      toast.error("Please login to use this space");
      return;
    }

    setSpinLoading(true);

    if (formData.coverImage && formData.coverImage.length > 0) {
      const fileFormData = new FormData();
      Array.from(formData.coverImage).forEach((file) => {
        fileFormData.append("file", file);
      });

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
    } else if (formData.profileImage && formData.profileImage.length > 0) {
      const fileFormData = new FormData();
      Array.from(formData.profileImage).forEach((file) => {
        fileFormData.append("file", file);
      });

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
            window.location.reload();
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
    <div className="rounded-xl pb-3 mb-4">
      <form onSubmit={handleSubmit(handleOnSubmitImage)}>
        <div
          className="relative mt-1 flex h-40 w-full justify-center rounded-t-lg bg-cover pb-6"
          style={{
            backgroundImage: `url(${encodeURI(
              coverImagePreview ?? coverImageUrl
            )})`,
            backgroundColor: color,
            backgroundSize: "cover",
            backgroundPosition: "center",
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
            className="absolute right-[8px] top-[5px] cursor-pointer"
          >
            <PencilIcon fill="black" className="w-4" />
          </label>

          <div className="absolute -bottom-12 flex h-[87px] w-[87px] items-center justify-center rounded-full border-[4px] border-white bg-pink-400 dark:!border-navy-700">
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
              <label
                htmlFor="profileImageInput"
                className="absolute right-[-3px] bottom-[6px] text-[#1e1b4b] bg-white rounded-[5px] text-[12px] px-[5px] cursor-pointer"
              >
                <PencilIcon className="w-[0.7rem] h-[1.3rem] text-white" />
              </label>

              <Image
                width={87}
                height={87}
                className="h-full w-full rounded-full object-cover"
                src={profileImagePreview ?? profileImage}
                alt="Profile Image"
              />
            </div>
          </div>

          {showUpdateButton && (
            <div className="absolute cursor-pointer rounded-[5px] bg-white -bottom-[32px] right-[5px]">
              <Button
                type="submit"
                className="text-[#1e1b4b] text-[12px] !min-h-0 !h-8 px-2"
              >
                {spinLoading ? 
                  <>
                    Updating <Loader2 className="ml-1 h-4 w-4 spin-animation" />
                  </> : "Update Image"}
              </Button>
            </div>
          )}
        </div>
      </form>
    </div>
  );
};

export default EditImage;
