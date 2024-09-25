"use client";
import React, { useState } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { SpaceModal } from "@/components/SpaceModal";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface Bounty {
  id: string;
  estimatedPrice: string;
  rupees_price: string;
  due_date: string;
  status: string;
  title: string;
  content: string;
  creator: string;
  createdAt: string;
  No_of_applicants: string;
  image: string;
  completionDate: string;
  bountyType: string;
  tags: string[];
  needsApproval: boolean;
}

interface FormData {
  title: string;
  content: string;
  completionDate: string;
  estimatedPrice: string;
  bountyType: string;
  user: string;
  images: FileList;
  product_files: FileList;
  tags: string[];
  needsApproval: boolean;
}

type User = {
  id: string;
  user: User | null;
  bounties: string[];
  coinBalance: number;
};

interface PageProps {
  bounty: any;
  user: User | null;
  bountyStatus: string;
  handleEdit: any;
}

const Page: React.FC<PageProps> = ({ bounty }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentBounty, setCurrentBounty] = useState<Bounty | null>(null);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, setValue, reset, formState, watch } =
    useForm<FormData>();
  const today = new Date().toISOString().split("T")[0];

  // Edit the existing bounty
  const handleEditSubmit: SubmitHandler<FormData> = async (formData, e) => {
    // console.log("images:", formData.images);
    // console.log("formData:::::::::::::::::::::::::", formData);
    setLoading(true);
    try {
      const formDataToSend = new FormData();
      formDataToSend.append("title", formData.title);
      formDataToSend.append("content", formData.content);
      formDataToSend.append("completionDate", formData.completionDate);
      formDataToSend.append("bountyType", formData.bountyType);
      formDataToSend.append("needsApproval", (formData as any).needsApproval);

      formData.tags.forEach((tag: string) => {
        formDataToSend.append("tags", tag);
      });

      if (formData.product_files && formData.product_files.length > 0) {
        const fileFormData = new FormData();

        // Convert FileList to Array
        Array.from(formData.product_files).forEach((file) => {
          fileFormData.append("file", file);
        });

        try {
          const mediaRes = await fetch(
            `${process.env.NEXT_PUBLIC_SERVER_URL}/api/product_files`,
            {
              method: "POST",
              credentials: "include",
              body: fileFormData,
            }
          );

          const mediaData = await mediaRes.json();
          // console.log("mediaData>>>>>>>>>>>>>>>>>>>", mediaData);

          if (mediaRes.ok) {
            const uploadedFilesIds = mediaData.doc.id;
            formDataToSend.append("product_files", uploadedFilesIds);

            try {
              const bountyRes = await fetch(
                `${process.env.NEXT_PUBLIC_SERVER_URL}/api/bounties/${currentBounty?.id}`,
                {
                  method: "PATCH",
                  credentials: "include",
                  body: formDataToSend,
                }
              );
              
              const bountyData = await bountyRes.json();
              // console.log("bountyData:>>>>>>>>>>>>>>>>>>>", bountyData);

              if (bountyRes.ok) {
                setIsModalOpen(false);
                toast.success("Bounty Updated Successfully");
                reset();
                window.location.reload();
              } else {
                console.error("Error:", bountyData);
                toast.error("Bounty update failed");
              }
            } catch (bountyError) {
              console.error("Error updating bounty:", bountyError);
              toast.error("Failed to update bounty. Please try again.");
            }
          } else {
            console.error("Error uploading media:", mediaData);
            toast.error("Media upload failed. Please try again.");
          }
        } catch (mediaError) {
          console.error("Media upload error:", mediaError);
          toast.error("Media upload failed. Please try again.");
        }
      } else {
        try {
          const req = await fetch(
            `${process.env.NEXT_PUBLIC_SERVER_URL}/api/bounties/${currentBounty?.id}`,
            {
              method: "PATCH",
              credentials: "include",
              body: formDataToSend,
            }
          );

          const data = await req.json();
          // console.log("daaaaata:>>>>>>>>>>>>>>>>>>", data);

          if (data.message === "Updated successfully.") {
            setIsModalOpen(false);
            toast.success("Bounty Updated Successfully");
            reset();
            window.location.reload(); // Reload the page after a successful operation
          } else {
            // throw new Error('Bounty update failed');
            toast.error("Bounty update failed");
          }
        } catch (error) {
          console.error("Error updating bounty:", error);
          toast.error("Failed to update bounty. Please try again.");
        }
      }
    } catch (err) {
      console.log(err);
      toast.error("Bounty Update Failed, Please try again");
    } finally{
      setLoading(false)
    }
  };

  const handleEdit = (bounty: Bounty) => {
    setCurrentBounty(bounty);
    setIsModalOpen(true);
    setValue("title", bounty.title);
    setValue("content", bounty.content);
    setValue("completionDate", bounty.completionDate);
    setValue("estimatedPrice", bounty.estimatedPrice);
    setValue("bountyType", bounty.bountyType);
    setValue("tags", bounty.tags);
    setValue("needsApproval", bounty.needsApproval);
  };

  const tagOptions = [
    { value: "ai/ml", label: "AI/ML" },
    { value: "prompt", label: "Prompt" },
    { value: "finetuning", label: "Finetuning" },
    { value: "blockchain", label: "Blockchain" },
    { value: "frontend", label: "Frontend" },
    { value: "backend", label: "Backend" },
    { value: "ui/ux", label: "UI/UX" },
    { value: "fullstack", label: "Fullstack" },
    { value: "design", label: "Design" },
    { value: "testing", label: "Testing" },
    { value: "assets", label: "Assets" },
    { value: "bug", label: "Bug" },
    { value: "chatbot", label: "Chatbot" },
  ];

  return (
    <>
      <Button
        variant="outline"
        className=" flex bg-indigo-700 px-2  hover:bg-white hover:text-indigo-900 "
        onClick={() => {
          handleEdit(bounty);
        }}
      >
        Edit
      </Button>

      {/* ------------------------ Space Modal----------------------------- */}
      <SpaceModal
        title="Edit Bounty"
        description="Edit your bounty here"
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      >
        <div className="space-y-4 py-2 pb-4">
          <form
            onSubmit={handleSubmit(handleEditSubmit)}
            encType="multipart/form-data"
          >
            <div className="space-y-1 h-[400px] overflow-auto mb-2">
              <div className="pr-2">
            <div className="py-2 col-span-12 lg:col-span-10">
              <label>
                Bounty Title : <sup className="text-red-500 font-bold">*</sup>
              </label>
              <input
                className="border border-gray-200 px-2 py-1 focus-visible:ring-0 focus-visible:ring-transparent w-full bg-transparent outline-none"
                placeholder="Name your bounty"
                type="text"
                required
                {...register("title")}
              />
            </div>
            <div className="py-2 col-span-12 lg:col-span-10">
              <label>
                Bounty Description :{" "}
                <sup className="text-red-500 font-bold">*</sup>
              </label>
              <textarea
                className="border border-gray-200 px-2 py-1 focus-visible:ring-0 focus-visible:ring-transparent w-full bg-transparent outline-none"
                placeholder="Your bounty description"
                required
                rows={5}
                {...register("content")}
              />
            </div>
            <div className="py-2 col-span-12 lg:col-span-10">
              <label>
                Bounty Completion Date :{" "}
                <sup className="text-red-500 font-bold">*</sup>
              </label>
              <input
                className="border border-gray-200 px-2 py-1 focus-visible:ring-0 focus-visible:ring-transparent w-full bg-transparent outline-none"
                placeholder="Bounty completion date"
                type="date"
                required
                min={today}
                {...register("completionDate")}
              />
            </div>
            <div className="py-2 col-span-12 lg:col-span-10">
              <label>
                Bounty Estimate Credits :{" "}
                <sup className="text-red-500 font-bold">*</sup>
              </label>
              <input
                className="border border-gray-200 px-2 py-1 focus-visible:ring-0 focus-visible:ring-transparent w-full bg-transparent outline-none"
                placeholder="Can't edit the price of bounty"
                type="number"
                min={0}
                required
                {...register("estimatedPrice")}
                disabled
              />
              <p className="text-sm text-gray-400">
                Can&apos;t change the bounty price{" "}
              </p>
            </div>

            <div className="py-2 col-span-12 lg:col-span-10">
              <label>
                Bounty Related to:{" "}
                <sup className="text-red-500 font-bold">*</sup>
              </label>
              <Select
                {...register("bountyType")}
                onValueChange={(value) => {
                  setValue("bountyType", value);
                }}
                required
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select Bounty Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ai">Artificial Intelligence (AI)</SelectItem>
                  <SelectItem value="blockchain">Blockchain</SelectItem>
                  <SelectItem value="ml">Machine Learning (ML)</SelectItem>
                  <SelectItem value="web">Web Application</SelectItem>
                  <SelectItem value="mobile">Mobile Application</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="py-2 col-span-12 lg:col-span-10">
              <label>Related Files :</label>
              <input
                className="border border-gray-200 px-2 py-1 focus-visible:ring-0 focus-visible:ring-transparent w-full bg-transparent outline-none"
                placeholder="Name your bounty"
                type="file"
                multiple
                {...register("product_files")}
              />
            </div>

            <div className="py-2 col-span-12 lg:col-span-10">
              <label>
                Tags: <sup className="text-red-500 font-bold">*</sup>
              </label>
              <select
                className="border border-gray-200 px-2 py-1 focus-visible:ring-0 focus-visible:ring-transparent w-full bg-transparent outline-none"
                {...register("tags")} // Register the field
                multiple // Enable multiple selection
                required
              >
                {/* Map through tagOptions to generate option elements */}
                {tagOptions.map((option, index) => (
                  <option key={index} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1">
            <input
                  type="checkbox"
                  {...register("needsApproval" as any)}
                  className="h-4 w-4"
                />
                <label>
                    Send for Approval
                </label>
            </div>
            </div>
            </div>

            <div className="pt-6 space-x-2 flex items-center justify-end">
              <Button variant="outline" onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>{loading ? "Updating..." : "Update"}</Button>
            </div>
          </form>
        </div>
      </SpaceModal>
    </>
  );
};
export default Page;
