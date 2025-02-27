"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { SpaceModal } from "@/components/SpaceModal";
import { Button } from "@/components/ui/button";
import ConfirmationModal from "../ui/dashboard/confirmdelete";

export const Step1 = ({ nextStep, setFormData, formData }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedBox, setSelectedBox] = useState(null);
  const [error, setError] = useState("");
  const router = useRouter();
  const boxDetails = [
    {
      name: "text(gpt)",
      values: "gpt",
      imgSrc:
        "https://cdn.iconscout.com/icon/premium/png-512-thumb/chatgpt-10003416-8143577.png?f=webp&w=256",
    },
    {
      name: "image",
      values: "image",
      imgSrc:
        "https://cdn.iconscout.com/icon/premium/png-512-thumb/image-3109656-2592807.png?f=webp&w=256",
    },
    {
      name: "video",
      values: "video",
      imgSrc:
        "https://icons.veryicon.com/png/o/miscellaneous/play-pc-play-page/video-web-play.png",
    },
    {
      name: "music",
      values: "music",
      imgSrc:
        "https://cdn.iconscout.com/icon/premium/png-512-thumb/music-887-537287.png?f=webp&w=256",
    },
    {
      name: "3D",
      values: "3D",
      imgSrc:
        "https://cdn.iconscout.com/icon/premium/png-512-thumb/3d-106-824114.png?f=webp&w=256",
    },
  ];

  useEffect(() => {
    const initialSelection = boxDetails.findIndex(
      (box) => box.values === formData.product_type
    );
    if (initialSelection !== -1) {
      setSelectedBox(initialSelection);
    }
  }, [formData]);

  const handleBoxClick = (index) => {
    console.log("index", index);
    setSelectedBox(index);
    setError("");
    setFormData((prevData) => ({
      ...prevData,
      product_type: boxDetails[index].values,
    }));
  };

  const handleNextStep = () => {
    if (selectedBox === null) {
      setError("Please select an option.");
    } else {
      nextStep();
    }
  };
  const confirmDelete = () => {
    localStorage.removeItem("productFormData");
    router.push("/dashboard");
  };

  const closeModal = () => setIsModalOpen(false);
  return (
    <>
      <div className="p-8 rounded-lg max-w-4xl mx-auto text-white">
        {/* <h3 className="md:text-4xl text-2xl font-extrabold text-center mb-8">
        Step 1 : Choose a Product Type
      </h3> */}
        <div className=" mb-3">
          <label className="text-sm">
            Select the type for the product{" "}
            <span className="text-red-500">*</span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-10 mb-6">
          {boxDetails.map((box, index) => (
            <div
              key={index}
              className={`relative flex flex-col items-center justify-center p-6 rounded-xl transition-all duration-300 cursor-pointer ${
                selectedBox === index
                  ? "bg-indigo-800 border-violet-500 shadow-white border-b-2 border-l-2 border-t-0 border-r-0 shadow-sm scale-105"
                  : "bg-indigo-800 border-violet-400 border-t-2 border-r-2 hover:scale-105 hover:shadow-lg"
              }`}
              onClick={() => handleBoxClick(index)}
            >
              <Image
                src={box.imgSrc}
                alt={box.name}
                width={64}
                height={64}
                className="mb-4 object-contain"
                loading="lazy"
              />
              <div className="text-lg font-semibold capitalize">{box.name}</div>
              {selectedBox === index && (
                <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-white/20 to-white/5"></div>
              )}
            </div>
          ))}
        </div>

        {error && (
          <p className="text-red-400 text-center text-lg font-medium mb-4">
            {error}
          </p>
        )}

        <div className="flex justify-between">
          <button
            onClick={()=>setIsModalOpen(true)}
            className="bg-white text-indigo-800 font-semibold py-2 px-6 rounded-lg shadow-md hover:bg-slate-200 hover:shadow-lg transition-all duration-300"
          >
            Cancel
          </button>
          <button
            onClick={handleNextStep}
            className="bg-indigo-600 hover:bg-indigo-700 text-white py-2 px-10 rounded-lg font-semibold shadow-md transition-all duration-300"
          >
            Save & Next
          </button>
        </div>
      </div>
      <ConfirmationModal
      component="prod1st"
        isOpen={isModalOpen}
        onConfirm={confirmDelete}
        onCancel={closeModal}
        title="Confirm Cancel"
        message={`Are you sure you want to cancel?`}
      />
      {/* {isModalOpen && (
        <SpaceModal
          title=""
          description=""
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
          }}
        >
          <div className="space-y-3 py-2 pb-2 bg-[#111C44] p-6 rounded shadow-lg max-w-sm w-full">
            <p className="text-2xl font-bold">
              Are you sure you want to cancel? This will erase all your filled data.
            </p>
            <div className="pt-6 space-x-2 flex items-center justify-end">
              <Button variant="outline" onClick={() => setIsModalOpen(false)}>
                Close
              </Button>
              <Button variant="outline" onClick={handleCancel}>
                Confirm
              </Button>
            </div>
          </div>
        </SpaceModal>
      )} */}
    </>
  );
};
