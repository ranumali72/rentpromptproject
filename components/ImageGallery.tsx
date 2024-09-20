"use client";

import { useState } from "react";
import Image from "next/image";

interface ImageGalleryProps {
  images: string[];
}

const ImageGallery: React.FC<ImageGalleryProps> = ({ images }) => {
  const [selectedImage, setSelectedImage] = useState<string>(
    images[0] || "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/DummyRapps.png"
  );

  return (
    <div>
      <div className="mb-4">
        <Image
          width="500"
          height="500"
          src={selectedImage}
          alt="Selected Image"
          className="h-60 lg:h-96 object-cover rounded mr-3 mb-3 w-full"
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
              onClick={() => setSelectedImage(url)}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default ImageGallery;
