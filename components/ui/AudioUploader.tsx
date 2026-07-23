import { useState } from "react";
import { toast } from "sonner";
import { MediaUploadEntry } from "@/hooks/useMediaUploadState";

interface AudioUploaderProps {
  model: any;
  /** Called with the selected File — the parent (useMediaUploadState.addAudio)
   *  validates + uploads to R2 and reflects status via `uploadEntry`. */
  onFileSelect: (file: File) => void;
  uploadEntry?: MediaUploadEntry | null;
}

/**
 * Audio input picker for models that accept a reference audio (e.g. Seedance 2.0
 * `reference_audios`). Mirrors VideoUploader's delegate mode: it never uploads
 * itself — it hands the File to the parent hook, which pre-uploads to R2 and
 * drives the status shown here. Kept additive and self-contained.
 */
function AudioUploader({ model, onFileSelect, uploadEntry }: AudioUploaderProps) {
  const [isDragOver, setIsDragOver] = useState(false);

  const required =
    model?.mediaCapabilities?.audio?.acceptsInput &&
    !model?.mediaCapabilities?.audio?.optional;

  const handleFile = (file?: File | null) => {
    if (!file) return;
    // The native file picker's `accept="audio/*"` filter is unreliable across
    // browsers/OSes (e.g. can surface video files), so re-validate here — the
    // one place both the click-to-browse and drag-and-drop paths funnel through.
    if (!file.type.startsWith("audio/")) {
      toast.error(`"${file.name}" is not an audio file.`);
      return;
    }
    onFileSelect(file);
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    handleFile(event.target.files?.[0]);
    event.target.value = ""; // allow re-selecting the same file
  };

  const handleDrop = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsDragOver(false);
    const file = Array.from(event.dataTransfer.files).find((f) =>
      f.type.startsWith("audio/"),
    );
    handleFile(file);
  };

  const isUploading = uploadEntry?.status === "uploading";
  const hasValue = !!uploadEntry?.localPreview || !!uploadEntry?.uploadedUrl;
  const failed = uploadEntry?.status === "failed";

  return (
    <div className="mb-8">
      <label
        htmlFor="audio"
        className="card-title text-card-foreground font-bold mb-2 block"
      >
        Upload Audio
        {required && <span className="text-red-500">*</span>}
      </label>
      <div
        className={`card-border-enhanced bg-card flex items-center justify-center w-full h-40 border border-dashed rounded-xl transition-shadow duration-300 ${
          isDragOver ? "bg-secondary border-card-foreground shadow-lg" : ""
        }`}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop as any}
      >
        <label
          htmlFor="audio"
          className={`relative flex flex-col items-center justify-center text-center w-full h-full cursor-pointer transition-shadow duration-300 rounded-xl ${
            isUploading ? "bg-secondary" : "bg-card"
          }`}
        >
          {isUploading ? (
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
          ) : isDragOver ? (
            <p className="card-title text-card-foreground">Drop the audio here!</p>
          ) : hasValue ? (
            <div className="flex flex-col items-center p-2">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="44"
                height="44"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-card-foreground"
              >
                <path d="M9 18V5l12-2v13" />
                <circle cx="6" cy="18" r="3" />
                <circle cx="18" cy="16" r="3" />
              </svg>
              <div className="mt-4 space-y-2 text-center">
                {failed ? (
                  <>
                    <p>
                      <span className="text-red-500 font-semibold text-base">
                        Upload Failed,{" "}
                      </span>
                      <span className="card-title text-card-foreground font-semibold text-base italic underline decoration-dotted">
                        Tap to retry
                      </span>
                    </p>
                    {uploadEntry?.error && (
                      <p className="text-red-500/80 text-xs max-w-xs truncate">
                        {uploadEntry.error}
                      </p>
                    )}
                  </>
                ) : (
                  <p>
                    <span className="text-green-400 font-semibold text-base">
                      Audio uploaded,{" "}
                    </span>
                    <span className="card-title text-card-foreground font-semibold text-base italic underline decoration-dotted">
                      Tap to change
                    </span>
                  </p>
                )}
              </div>
            </div>
          ) : (
            <>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="44"
                height="44"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-card-foreground mb-3"
              >
                <path d="M9 18V5l12-2v13" />
                <circle cx="6" cy="18" r="3" />
                <circle cx="18" cy="16" r="3" />
              </svg>
              <p className="card-title text-card-foreground">
                Tap or Drop to upload
              </p>
              <p className="card-subtitle text-card-foreground">
                Accepted formats: MP3, WAV, OGG, M4A
              </p>
            </>
          )}
          <input
            id="audio"
            type="file"
            name="audio"
            accept="audio/mpeg,audio/mp3,audio/wav,audio/ogg,audio/x-m4a"
            onChange={handleChange}
            className="hidden"
          />
        </label>
      </div>
    </div>
  );
}

export default AudioUploader;
