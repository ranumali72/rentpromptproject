import { useState, useEffect } from "react";
import { compressImage } from "@/lib/imageUtils";
import { MediaUploadEntry } from "@/hooks/useMediaUploadState";

function ImageUploader({ model, setBase64Image, base64Image, onFileSelect, uploadEntry }: any) {
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  useEffect(() => {
    if (!base64Image) {
      setUploadedFileName("");
      setImageFile(null);
    }
  }, [base64Image]);

  const handleFileChange = async (event) => {
    const file = event.target.files[0];
    if (file) {
      if (onFileSelect) {
        onFileSelect(file);
      } else {
        await processFile(file);
      }
    } else if (!file && uploadedFileName) {
      resetFile();
    }
  };

  const handleDrop = async (event) => {
    event.preventDefault();
    setIsDragOver(false);
    const file = event.dataTransfer.files[0];
    if (file) {
      if (onFileSelect) {
        onFileSelect(file);
      } else {
        await processFile(file);
      }
    } else {
      resetFile();
    }
  };

  const resetFile = () => {
    setBase64Image("");
    setUploadedFileName("");
    setImageFile(null);
  };

  const processFile = async (file: File) => {
    setLoading(true);
    setUploadedFileName(file.name);

    try {
      // Compress the image to max 1024x1024 to save base64 payload size
      const compressedBase64 = await compressImage(file, 1024, 1024, 0.8);
      setBase64Image(compressedBase64);
      setImageFile(file);
    } catch (err) {
      console.error("Failed to compress image:", err);
      // Fallback to raw if compression fails
      const reader = new FileReader();
      reader.onloadend = () => {
        setBase64Image(reader.result as string);
        setImageFile(file);
      };
      reader.readAsDataURL(file);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mb-8">
      <label
        htmlFor="image"
        className="card-title text-card-foreground font-bold mb-2 block"
      >
        {model.name === "PuLID-Image Editing" ? (
          <>
            Upload Face Image <span className="text-red-500">*</span>
          </>
        ) : (
          <>
            Upload Image
            {model?.mediaCapabilities?.image?.acceptsInput && (
              <span className="text-red-500">*</span>
            )}
          </>
        )}
      </label>
      <div
        className={`card-border-enhanced bg-card flex items-center justify-center w-full h-48 border border-dashed rounded-xl transition-shadow duration-300 ${
          isDragOver ? "bg-secondary border-card-foreground shadow-lg" : ""
        }`}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
      >
        <label
          htmlFor="image"
          className={`relative flex flex-col items-center justify-center text-center w-full h-full cursor-pointer transition-shadow duration-300 rounded-xl ${
            loading || uploadEntry?.status === "uploading" ? "bg-secondary" : "bg-card"
          }`}
        >
          {loading || uploadEntry?.status === "uploading" ? (
            <div className="flex items-center">
              <svg
                className="animate-spin mr-2 text-card-foreground"
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" strokeOpacity="0.5" />
                <path d="M4 12a8 8 0 1 1 16 0" />
              </svg>
              <p className="card-title text-card-foreground">Uploading...</p>
            </div>
          ) : (
            <>
              {isDragOver ? (
                <p className="card-title text-card-foreground">
                  Drop the image here!
                </p>
              ) : uploadedFileName || base64Image || uploadEntry?.localPreview ? (
                <div className="flex flex-col items-center p-2">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="48"
                    height="48"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="lucide lucide-file-image text-card-foreground"
                  >
                    <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
                    <path d="M14 2v4a2 2 0 0 0 2 2h4" />
                    <circle cx="10" cy="12" r="2" />
                    <path d="m20 17-1.296-1.296a2.41 2.41 0 0 0-3.408 0L9 22" />
                  </svg>
                  <div className="mt-4 space-y-2 text-center">
                    {uploadEntry?.status === "failed" ? (
                      <>
                        <p>
                          <span className="text-red-500 font-semibold text-base">
                            Upload Failed,{" "}
                          </span>
                          <span className="card-title text-card-foreground font-semibold text-base italic underline decoration-dotted">
                            Tap to retry
                          </span>
                        </p>
                        {uploadEntry.error && (
                          <p className="text-red-500/80 text-xs max-w-xs truncate">
                            {uploadEntry.error}
                          </p>
                        )}
                      </>
                    ) : (
                      <>
                        <p>
                          <span className="text-green-400 font-semibold text-base">
                            Image uploaded,{" "}
                          </span>
                          <span className="card-title text-card-foreground font-semibold text-base italic underline decoration-dotted">
                            Tap to change
                          </span>
                        </p>
                        <p className="text-green-400 text-sm font-medium">
                          Uploaded:{" "}
                          <span className="card-title text-card-foreground">
                            {uploadedFileName || "Saved image"}
                          </span>
                        </p>
                      </>
                    )}
                  </div>
                </div>
              ) : (
                <>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="48"
                    height="48"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-card-foreground mb-3"
                  >
                    <path d="M16 5h6" />
                    <path d="M19 2v6" />
                    <path d="M21 11.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5" />
                    <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                    <circle cx="9" cy="9" r="2" />
                  </svg>
                  <p className="card-title text-card-foreground">
                    Tap or Drop to upload
                  </p>
                  <p className="card-subtitle text-card-foreground">
                    Accepted formats: PNG, JPG, & WEBP
                  </p>
                </>
              )}
            </>
          )}
          {model?.mediaCapabilities?.image?.acceptsInput && (
            <input
              id="image"
              type="file"
              name="image"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          )}
          {model?.mediaCapabilities?.image?.optional && (
            <input
              id="image"
              type="file"
              name="image"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          )}
        </label>
      </div>
    </div>
  );
}

export default ImageUploader;
