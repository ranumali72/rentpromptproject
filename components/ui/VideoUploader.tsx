import { useState, useEffect } from "react";
import { Upload } from "lucide-react";
import { MediaUploadEntry } from "@/hooks/useMediaUploadState";

interface VideoUploaderProps {
  model: any;
  setBase64Video: (video: string) => void;
  base64Video: string;
  variant?: string;
  onFileSelect?: (file: File) => void;
  uploadEntry?: MediaUploadEntry | null;
}

function VideoUploader({
  model,
  setBase64Video,
  base64Video,
  variant,
  onFileSelect,
  uploadEntry,
}: VideoUploaderProps) {
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [loading, setLoading] = useState(false);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  useEffect(() => {
    if (!base64Video) {
      setUploadedFileName("");
      setVideoFile(null);
    }
  }, [base64Video]);


  // Upload video directly to R2 and get URL
  const uploadVideoToR2 = async (file: File) => {
    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("file", file);
      formData.append("type", "video");

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/media/upload`,
        {
          method: "POST",
          body: formData,
          credentials: "include",
        },
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Upload failed");
      }

      const data = await response.json();

      if (data.success && data.url) {
        setBase64Video(data.url); // Store R2 URL, not base64
        setUploadedFileName(file.name);
        setVideoFile(file);
      } else {
        throw new Error("Upload failed");
      }
    } catch (error: any) {
      console.error("Video upload error:", error);
      alert(`Upload failed: ${error.message}`);
      // Reset file input on error
      setBase64Video("");
      setUploadedFileName("");
      setVideoFile(null);
    } finally {
      setLoading(false);
    }
  };

  const handleVideoChange = async (event) => {
    const file = event.target.files[0];
    if (file) {
      if (onFileSelect) {
        onFileSelect(file);
        return;
      }
      // Validate file size (max 50MB - direct upload prevents stack overflow)
      const maxSize = 50 * 1024 * 1024; // 50MB
      if (file.size > maxSize) {
        alert(
          "Video file size must be less than 50MB. Please compress your video or use a shorter clip.",
        );
        event.target.value = ""; // Reset input
        return;
      }

      await uploadVideoToR2(file);
    } else if (!file && uploadedFileName) {
      resetFile();
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragOver(false);
    const file = event.dataTransfer.files[0];
    if (file) {
      if (onFileSelect) onFileSelect(file);
      else processFile(file);
    }
    else resetFile();
  };

  const resetFile = () => {
    setBase64Video("");
    setUploadedFileName("");
    setVideoFile(null);
  };

  const processFile = async (file) => {
    // Validate file size (max 50MB - direct upload prevents stack overflow)
    const maxSize = 50 * 1024 * 1024; // 50MB
    if (file.size > maxSize) {
      alert(
        "Video file size must be less than 50MB. Please compress your video or use a shorter clip.",
      );
      return;
    }

    await uploadVideoToR2(file);
  };

  if (variant === "RentForm") {
    return (
      <div className="space-y-2">
        <label className="card-title text-card-foreground font-bold mb-2 block">
          Video{" "}
          {model?.mediaCapabilities?.video?.acceptsInput &&
            !model?.mediaCapabilities?.video?.optional && (
              <span className="text-red-500">*</span>
            )}
        </label>
        <input
          id="rentform-video"
          type="file"
          name={"video"}
          accept="video/*"
          onChange={handleVideoChange}
          className="hidden"
        />
        <label
          htmlFor="rentform-video"
          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl border border-dashed border-border hover:border-primary/50 bg-background text-xs text-white transition-all cursor-pointer"
        >
          <Upload className="w-3.5 h-3.5 text-white" />
          {uploadedFileName ? "Replace video" : "Add video"}
        </label>
        {loading ? (
          <p className="text-xs text-muted-foreground">Uploading...</p>
        ) : uploadedFileName ? (
          <p className="text-xs text-green-500">Uploaded: {uploadedFileName}</p>
        ) : null}
      </div>
    );
  }

  return (
    <div className="mb-8">
      <label
        htmlFor="video"
        className="card-title text-card-foreground font-bold mb-2 block"
      >
        Upload Video
        {model?.mediaCapabilities?.video?.acceptsInput &&
          !model?.mediaCapabilities?.video?.optional && (
            <span className="text-red-500">*</span>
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
          htmlFor="video"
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
                  Drop the video here!
                </p>
              ) : uploadedFileName || base64Video || uploadEntry?.localPreview ? (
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
                    className="lucide lucide-file-video text-card-foreground"
                  >
                    <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
                    <path d="M14 2v4a2 2 0 0 0 2 2h4" />
                    <path d="m10 11 5 3-5 3v-6Z" />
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
                            Video uploaded,{" "}
                          </span>
                          <span className="card-title text-card-foreground font-semibold text-base italic underline decoration-dotted">
                            Tap to change
                          </span>
                        </p>
                        <p className="text-green-400 text-sm font-medium">
                          Uploaded:{" "}
                          <span className="card-title text-card-foreground">
                            {uploadedFileName || "Saved video"}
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
                    <path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5" />
                    <rect x="2" y="6" width="14" height="12" rx="2" />
                  </svg>
                  <p className="card-title text-card-foreground">
                    Tap or Drop to upload
                  </p>
                  <p className="card-subtitle text-card-foreground">
                    Accepted formats: MP4, MOV, WebM
                  </p>
                </>
              )}
            </>
          )}
          <input
            id="video"
            type="file"
            name="video"
            accept="video/*"
            onChange={handleVideoChange}
            className="hidden"
          />
        </label>
      </div>
    </div>
  );
}

export default VideoUploader;
