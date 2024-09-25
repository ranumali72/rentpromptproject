"use client";

import { useState, useEffect } from "react";
import Image from "next/image";

interface ImageGalleryProps {
  images: string[];
}

const ImageGallery: React.FC<ImageGalleryProps> = ({ images }) => {
  const [selectedImage, setSelectedImage] = useState<string>(
    images[0] ||
      "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/DummyRapps.png"
  );
  const [isFullImageOpen, setIsFullImageOpen] = useState<boolean>(false);
  const handleImageClick = (url: string) => {
    setSelectedImage(url);
    setIsFullImageOpen(true); // Open the popup
  };

  const closePopup = () => {
    setIsFullImageOpen(false); // Close the popup
  };

  // Handle closing the popup with the ESC key
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closePopup();
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <div>
      <div className="mb-4">
        <Image
          width="500"
          height="500"
          src={selectedImage}
          alt="Selected Image"
          className="h-60 lg:h-96 object-cover rounded mr-3 mb-3 w-full cursor-pointer"
          onClick={() => setIsFullImageOpen(true)}
        />
      </div>
      <div className="flex overflow-x-scroll whitespace-nowrap space-x-4 mb-4 no-scrollbar">
        {images.map((url, i) => (
          <div key={i}>
            <Image
              width="500"
              height="500"
              src={url}
              alt={`Thumbnail ${i}`}
              className="object-cover min-w-36 h-28 cursor-pointer"
              // onClick={() => setSelectedImage(url)}
              onClick={() => handleImageClick(url)}
            />
          </div>
        ))}
      </div>

      {/* Full-Image Popup */}
      {isFullImageOpen && (
        <div
          className="fixed inset-0 z-50 bg-black bg-opacity-75 flex items-center justify-center"
          onClick={closePopup}
        >
          {/* Close Button */}
          <button
            onClick={closePopup}
            className="absolute top-4 right-4 bg-white text-black rounded-full p-2 text-2xl font-bold z-60"
            aria-label="Close full image"
          >
            &times;
          </button>

          {/* Full Image */}
          <Image
            src={selectedImage}
            className="max-w-full max-h-full object-contain"
            height={800}
            width={800}
            alt="Full Image"
          />
        </div>
      )}
    </div>
  );
};

export default ImageGallery;
