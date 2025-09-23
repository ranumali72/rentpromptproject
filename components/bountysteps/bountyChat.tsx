"use client";

import {
  ArrowLeft,
  File,
  Maximize,
  MessageCircle,
  MessageCircleIcon,
  Minimize,
  Paperclip,
  Send,
  User as UserIcon,
  X,
  RefreshCw,
  Loader2,
  AlertCircle,
  DownloadCloudIcon,
  Lock,
  EditIcon,
  XIcon,
  EyeIcon,
  Download,
  Eye,
  TableOfContents,
  List,
} from "lucide-react";
import React, {
  ReactNode,
  useState,
  useEffect,
  useRef,
  useCallback,
} from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import ApplicantProposalCard from "./applicantPropsalCard";

import BountyReward from "./bountyReward";
import axios from "axios";
import { toast } from "sonner";
import Link from "next/link";
import Image from "next/image";
import ImageEditor from "@toast-ui/react-image-editor";
import { Button } from "../ui/button";
import ApplicantList from "./appliCantlist";
interface BountyProps {
  bounty: any;
  user: any | null;
}

interface Message {
  id: string;
  sender: string;
  content: string;
  timestamp: Date;
  media?: {
    id: string;
    url: string;
    filename: string;
  };
  file?: {
    id: string;
    url: string;
    filename: string;
  };
}

interface Applicant {
  id: string;
  userId: string;
  userName: string;
  userImage?: string;
  approach: string;
  applicantStatus: "pending" | "approved" | "rejected";
  finalSubmissions?: Array<{
    file: any; // ID of product_files document
    submittedAt: string;
    notes?: string;
    status?: string;
    filename?: string; // For UI display
    url?: string; // For UI display
    rejectionReason?: string; // Reason for rejection
  }>;
  relatedFile?: string[]; // Array of product_files IDs
}

const ApplicationTabs: React.FC<BountyProps> = ({ bounty, user }) => {
  // Validate user and bounty IDs
  const isValidId = (id: any): boolean =>
    typeof id === "string" && /^[0-9a-fA-F]{24}$/.test(id);

  const isOwner =
    user &&
    isValidId(user.id) &&
    bounty?.user?.id &&
    user.id === bounty.user.id;
  const [activeTab, setActiveTab] = useState<"description" | "applicants">(
    "description"
  );
  const [selectedApplicant, setSelectedApplicant] = useState<Applicant | null>(
    null
  );
  const [chatOpen, setChatOpen] = useState(false);
  const [viewChat, setViewChat] = useState(false);
  const [maximized, setMaximized] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [chatRoomId, setChatRoomId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const finalSubmissionInputRef = useRef<HTMLInputElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [filePreview, setFilePreview] = useState<{
    type: "image" | "file";
    url: string;
    file: File;
    filename: string;
  } | null>(null);
  const [finalSubmissionPreview, setFinalSubmissionPreview] = useState<{
    status: any;
    url: string;
    file: File;
    filename: string;
    notes?: string;
  } | null>(null);
  const [submissionNotes, setSubmissionNotes] = useState("");
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    totalPages: 1,
    hasMore: true,
  });
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [loadingType, setLoadingType] = useState<
    null | "accepted" | "rejected"
  >(null);
  const [initialLoadComplete, setInitialLoadComplete] = useState(false);
  const [showFinalSubmission, setShowFinalSubmission] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [showRejectionPopup, setShowRejectionPopup] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");

  // Utility to sanitize relatedFile
  const sanitizeRelatedFile = (relatedFile: any): string[] => {
    if (!relatedFile || !Array.isArray(relatedFile)) return [];
    return relatedFile.filter((id) => isValidId(id));
  };
  // Scroll handling
  useEffect(() => {
    if (!chatContainerRef.current) return;

    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop =
        chatContainerRef.current.scrollHeight;
    }

    if (!initialLoadComplete && messages.length > 0) {
      chatContainerRef.current.scrollTop =
        chatContainerRef.current.scrollHeight;
      setInitialLoadComplete(true);
    } else if (messages.length > 0 && !isLoadingMore) {
      const container = chatContainerRef.current;
      const isNearBottom =
        container.scrollHeight - container.scrollTop <=
        container.clientHeight + 100;
      if (isNearBottom) {
        container.scrollTop = container.scrollHeight;
      }
    }
  }, [messages, initialLoadComplete, isLoadingMore]);
  // Scroll event for pagination
  useEffect(() => {
    const container = chatContainerRef.current;
    if (!container || !chatRoomId || !pagination.hasMore) return;

    const handleScroll = () => {
      if (container.scrollTop < 100 && !isLoadingMore && pagination.hasMore) {
        loadMoreMessages();
      }
    };

    container.addEventListener("scroll", handleScroll);
    return () => container.removeEventListener("scroll", handleScroll);
  }, [chatRoomId, isLoadingMore, pagination.hasMore]);

  // Fetch chat room
  useEffect(() => {
    if (!selectedApplicant) {
      return;
    }

    if (!user) {
      setError("User not authenticated");
      return;
    }

    if (!isValidId(selectedApplicant.userId)) {
      setError("Invalid applicant ID format");
      return;
    }

    const fetchChatRoom = async () => {
      try {
        setLoading(true);
        setError(null);
        setInitialLoadComplete(false);
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/chatrooms?where[bounty][equals]=${bounty.id}&where[applicant][equals]=${selectedApplicant.userId}&depth=1`,
          { credentials: "include" }
        );

        if (!response.ok) throw new Error("Failed to fetch chat room");

        const data = await response.json();
        if (data.docs && data.docs.length > 0) {
          setChatRoomId(data.docs[0].id);
          fetchMessages(data.docs[0].id, 1, true);
        } else {
          setChatRoomId(null);
          setMessages([]);
          setPagination({
            page: 1,
            limit: 20,
            totalPages: 1,
            hasMore: false,
          });
        }
      } catch (err) {
        console.error("Error fetching chat room:", err);
        setError("Failed to load chat room");
      } finally {
        setLoading(false);
      }
    };

    fetchChatRoom();
  }, [selectedApplicant, bounty.id, user]);

  // Fetch messages with pagination
  const fetchMessages = async (
    chatId: string,
    page: number,
    initialLoad = false
  ) => {
    try {
      if (initialLoad) {
        setLoading(true);
      } else {
        setIsLoadingMore(true);
      }

      setError(null);
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/chatrooms/${chatId}/messages?page=${page}&limit=${pagination.limit}&depth=2`,
        { method: "GET", credentials: "include" }
      );

      if (!response.ok) throw new Error("Failed to fetch messages");
      const data = await response.json();

      const formattedMessages: Message[] = data.docs.map((msg: any) => ({
        id: msg.id,
        sender: typeof msg.sender === "object" ? msg.sender.id : msg.sender,
        content: msg.text || "",
        timestamp: new Date(msg.createdAt),
        media: msg.media,
        file: msg.file,
      }));

      setPagination({
        page: data.page,
        limit: data.limit,
        totalPages: data.totalPages,
        hasMore: data.hasNextPage,
      });

      if (initialLoad) {
        setMessages(
          formattedMessages.sort(
            (a, b) => a.timestamp.getTime() - b.timestamp.getTime()
          )
        );
      } else {
        const previousScrollHeight =
          chatContainerRef.current?.scrollHeight || 0;

        setMessages((prev) => {
          const newMessages = formattedMessages.filter(
            (newMsg) =>
              !prev.some((existingMsg) => existingMsg.id === newMsg.id)
          );

          const merged = [...newMessages, ...prev];
          return merged.sort(
            (a, b) => a.timestamp.getTime() - b.timestamp.getTime()
          );
        });

        requestAnimationFrame(() => {
          if (chatContainerRef.current) {
            const newScrollHeight = chatContainerRef.current.scrollHeight;
            chatContainerRef.current.scrollTop =
              newScrollHeight - previousScrollHeight;
          }
        });
      }
    } catch (err) {
      console.error("Error fetching messages:", err);
      setError("Failed to load messages");
    } finally {
      setLoading(false);
      setIsLoadingMore(false);
    }
  };

  const downloadFile = async (fileName: string, displayFileName: string) => {
    toast.loading("Downloading...");

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/downloadUploadedFile/${fileName}`
      );

      if (!response.ok) {
        let errorMessage = `Download failed with status ${response.status}`;
        try {
          const errorText = await response.text();
          if (errorText) {
            errorMessage += `: ${errorText}`;
          }
        } catch (e) {}
        throw new Error(errorMessage);
      }

      const blob = await response.blob();
      if (!blob || blob.size === 0) {
        throw new Error("Downloaded file is empty.");
      }
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = displayFileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);

      toast.dismiss();
      toast.success("Download Successful");
    } catch (error: any) {
      console.error("Download error:", error);
      toast.dismiss();
      toast.error(error.message || "Download failed");
    }
  };

  const loadMoreMessages = useCallback(() => {
    if (!chatRoomId || isLoadingMore || !pagination.hasMore) return;

    const nextPage = pagination.page + 1;
    fetchMessages(chatRoomId, nextPage);
  }, [chatRoomId, isLoadingMore, pagination]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const isImage = file.type.startsWith("image/");

    if (isImage) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setFilePreview({
          type: "image",
          url: event.target?.result as string,
          file,
          filename: file.name,
        });
      };
      reader.readAsDataURL(file);
    } else {
      setFilePreview({
        type: "file",
        url: URL.createObjectURL(file),
        file,
        filename: file.name,
      });
    }
  };

  const handleFinalSubmissionSelect = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];

    setFinalSubmissionPreview({
      url: URL.createObjectURL(file),
      file,
      filename: file.name,
      notes: submissionNotes,
      status: "pending",
    });
  };

  const clearFilePreview = () => {
    setFilePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const clearFinalSubmissionPreview = () => {
    setFinalSubmissionPreview(null);
    setSubmissionNotes("");
    if (finalSubmissionInputRef.current) {
      finalSubmissionInputRef.current.value = "";
    }
  };

  const handleFileUpload = async (textToSend?: string) => {
    if (!filePreview || !chatRoomId || !user || !isValidId(user.id)) {
      setError("Invalid user ID or chat room");
      return;
    }

    let uploadData;
    try {
      setIsUploading(true);
      setError(null);
      const formData = new FormData();
      formData.append("file", filePreview.file);

      const uploadEndpoint =
        filePreview.type === "image"
          ? `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/media`
          : `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/product_files`;

      const uploadResponse = await fetch(uploadEndpoint, {
        method: "POST",
        credentials: "include",
        body: formData,
      });
      uploadData = await uploadResponse.json();

      if (!uploadResponse.ok) {
        console.error("Upload failed:", uploadData);
        throw new Error(uploadData.message || "File upload failed");
      }

      const messagePayload: any = {
        senderId: user.id,
        ...(filePreview.type === "image" && { mediaId: uploadData.doc.id }),
        ...(filePreview.type === "file" && { fileId: uploadData.doc.id }),
      };

      if (textToSend && textToSend.trim()) {
        messagePayload.text = textToSend;
      }

      const messageResponse = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/chatrooms/${chatRoomId}/send`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(messagePayload),
          credentials: "include",
        }
      );

      if (!messageResponse.ok) {
        throw new Error("Failed to send message");
      }

      await fetchMessages(chatRoomId, 1, true);
      clearFilePreview();
      if (textToSend) {
        setNewMessage("");
      }
    } catch (err) {
      console.error("Error uploading file:", err);
      setError(err instanceof Error ? err.message : "Failed to upload file");
    } finally {
      setIsUploading(false);
    }
  };

  function getFileId(fileReference: any): string {
    if (!fileReference) return "";

    if (typeof fileReference === "string") {
      return fileReference;
    }

    if (fileReference.id) {
      return fileReference.id;
    }

    if (fileReference._id) {
      return fileReference._id;
    }

    console.warn("Unrecognized file reference format:", fileReference);
    return "";
  }

  const handleSendFinalSubmission = async () => {
    if (
      !finalSubmissionPreview ||
      !selectedApplicant ||
      !user ||
      !isValidId(user.id)
    ) {
      setError("Invalid user or applicant");
      return;
    }

    try {
      setIsUploading(true);
      setError(null);

      // Check submission limit
      const currentSubmissions =
        selectedApplicant.finalSubmissions?.length || 0;
      if (currentSubmissions >= 3) {
        throw new Error(
          "You have reached the maximum number of submissions (3)"
        );
      }

      // Upload file
      const formData = new FormData();
      formData.append("file", finalSubmissionPreview.file);

      const uploadResponse = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/product_files`,
        {
          method: "POST",
          credentials: "include",
          body: formData,
        }
      );

      const uploadData = await uploadResponse.json();

      if (!uploadResponse.ok)
        throw new Error(uploadData.message || "File upload failed");

      // Prepare new submission
      const newSubmission = {
        file: uploadData.doc.id,
        submittedAt: new Date().toISOString(),
        notes: finalSubmissionPreview.notes || "",
        status: finalSubmissionPreview.status,
      };

      // Update bounty with sanitized submissions
      const updatedApplicants = (bounty.applicants || []).map(
        (app: Applicant) => {
          const sanitizedSubmissions = (app.finalSubmissions || []).map(
            (sub) => ({
              ...sub,
              file: getFileId(sub.file), // Using our helper function
            })
          );
          const sanitizedRelatedFiles = (app.relatedFile || []).map(getFileId);
          if (app.userId === selectedApplicant.userId) {
            return {
              ...app,
              relatedFile: sanitizedRelatedFiles,
              finalSubmissions: [...sanitizedSubmissions, newSubmission],
            };
          }
          return {
            ...app,
            relatedFile: sanitizedRelatedFiles,
            finalSubmissions: sanitizedSubmissions,
          };
        }
      );
      const updateResponse = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties/${bounty.id}?depth=0`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ applicants: updatedApplicants }),
          credentials: "include",
        }
      );
      const updateData = await updateResponse.json();
      if (!updateResponse.ok)
        throw new Error(updateData.message || "Update failed");

      // Update local state
      setSelectedApplicant((prev) =>
        prev
          ? {
              ...prev,
              finalSubmissions: [
                ...(prev.finalSubmissions || []),
                {
                  file: uploadData.doc.id,
                  submittedAt: newSubmission.submittedAt,
                  notes: newSubmission.notes,
                  status: newSubmission.status,
                  filename: finalSubmissionPreview.filename,
                  url: uploadData.doc.url,
                },
              ],
            }
          : null
      );

      clearFinalSubmissionPreview();
    } catch (err) {
      console.error("Error submitting final work:", err);
      setError(
        err instanceof Error ? err.message : "Failed to submit final work"
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleSendMessage = async () => {
    if (
      (!newMessage.trim() && !filePreview) ||
      !chatRoomId ||
      !user ||
      !isValidId(user.id)
    ) {
      setError("Invalid message or user ID");
      return;
    }

    try {
      setError(null);

      if (filePreview) {
        await handleFileUpload(newMessage.trim());
      } else {
        await sendTextMessage(newMessage);
        setNewMessage("");
      }
    } catch (err) {
      console.error("Error sending message:", err);
      setError("Failed to send message");
    }
  };

  const sendTextMessage = async (text: string) => {
    if (!chatRoomId || !user || !isValidId(user.id)) {
      setError("Invalid user ID or chat room");
      return;
    }

    setIsUploading(true);
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/chatrooms/${chatRoomId}/send`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text,
            senderId: user.id,
          }),
          credentials: "include",
        }
      );
      if (!response.ok) throw new Error("Failed to send message");
      await fetchMessages(chatRoomId, 1, true);
    } finally {
      setIsUploading(false);
    }
  };

  const refreshChat = async () => {
    if (!chatRoomId) return;
    try {
      setLoading(true);
      await fetchMessages(chatRoomId, 1, true);
    } catch (err) {
      console.error("Error refreshing chat:", err);
      setError("Failed to refresh chat");
    } finally {
      setLoading(false);
    }
  };

  const goBack = () => {
    setSelectedApplicant(null);
    setChatOpen(false);
    setViewChat(false);
    setMessages([]);
    setChatRoomId(null);
    setError(null);
    clearFilePreview();
    clearFinalSubmissionPreview();
    setInitialLoadComplete(false);
    setShowFinalSubmission(false);
  };

  const downloadImage = (url: string, filename: string) => {
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", filename || "image.jpg");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const isApprovedApplicant = (bounty.applicants || []).some(
    (app: Applicant) =>
      isValidId(app.userId) &&
      app.userId === user?.id &&
      app.applicantStatus === "approved"
  );

  const getChatHeaderName = () => {
    if (!selectedApplicant) return "";
    return isOwner
      ? selectedApplicant.userName
      : bounty.user?.user_name || "Bounty Owner";
  };

  const closePreview = (e: React.MouseEvent) => {
    e.stopPropagation();
    // console.log("closePreview");

    setPreviewImage(null);
  };
  const renderFileContent = (message: Message) => {
    const openPreview = (e: React.MouseEvent, url: string) => {
      e.stopPropagation();
      // console.log("openPreview : ", url);
      setPreviewImage(url);
    };

    if (message.media) {
      return (
        <>
          <div className="max-w-xs mb-2">
            <div className="relative group overflow-hidden rounded-md ">
              <img
                src={message.media.url}
                alt={message.media.filename}
                className="max-w-full h-auto rounded-md max-h-64 object-contain bg-card p-1 transition-transform group-hover:scale-[1.02]"
                onError={(e) => {
                  e.currentTarget.src = "/fallback-image.png";
                }}
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-indigo-900/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end gap-2 p-2">
                <button
                  onClick={(e) => openPreview(e, message.media.url)}
                  className="inline-flex items-center text-xs rounded-md transition-colors shadow-sm p-1 bg-black/30 hover:bg-black/50"
                >
                  <Eye size={16} className="text-primary-foreground" />
                </button>
                {/* <button
                  className="inline-flex items-center text-black text-xs rounded-md transition-colors shadow-sm p-1 bg-black/30 hover:bg-black/50"
                  onClick={() =>
                    downloadFile(message.media.filename, message.media.filename)
                  }
                >
                  <Download size={16} className="text-white" />
                </button> */}
              </div>
            </div>
          </div>

          {/* Image Preview Popup */}
        </>
      );
    } else if (message?.file) {
      return (
        <div className="flex items-center gap-2 p-2 mb-2 bg-indigo-800/70 rounded-md shadow-sm border border-indigo-600/30 hover:bg-indigo-700/70 transition-colors">
          <File size={16} className="flex-shrink-0 text-muted-foreground" />
          <span
            onClick={() =>
              downloadFile(
                message.file.filename, // This can be a filename or fileId depending on your API design
                message.file.filename
              )
            }
            rel="noopener noreferrer"
            className="text-muted-foreground text-sm hover:text-secondary-foreground transition-colors truncate max-w-[180px]"
          >
            {message.file.filename}
          </span>
          <button
            onClick={() =>
              downloadFile(message.file.filename, message.file.filename)
            }
            className="ml-1 p-1 rounded hover:bg-indigo-600 transition-colors"
            title="Download file"
          >
            <Download size={16} className="text-indigo-300 hover:text-white" />
          </button>
        </div>
      );
    }
    return null;
  };

  const renderFinalSubmissions = () => {
    if (!selectedApplicant?.finalSubmissions?.length) {
      return (
        <div className="p-4 text-center text-muted-foreground">
          No final submissions yet
        </div>
      );
    }

    return (
      <div className="space-y-3 p-4">
        {selectedApplicant?.finalSubmissions.map((submission, index) => (
          <>
            <div
              key={`${submission.file}-${index}`}
              className="flex items-center gap-3 p-3 bg-card rounded-lg"
            >
              <File size={16} className="flex-shrink-0 text-secondary-foreground" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-secondary-foreground truncate">
                  {submission.filename
                    ? submission.filename
                    : submission.file?.filename || `Submission ${index + 1}`}
                </p>
                <p className="text-xs text-muted-foreground">
                  Submitted on{" "}
                  {new Date(submission.submittedAt).toLocaleString()}
                </p>
                {submission.notes && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Notes: {submission.notes}
                  </p>
                )}
                <span className="text-xs px-2 rounded-md py-0.5 mt-1 w-max text-primary-foreground border border-border/80">
                  {submission.status}
                </span>
              </div>
              {submission.status !== "rejected" && (
                <Button
                  onClick={() =>
                    downloadFile(
                      submission.filename
                        ? submission.filename
                        : submission.file?.filename ||
                            `Submission ${index + 1}`, // This can be a filename or fileId depending on your API design
                      submission.filename
                        ? submission.filename
                        : submission.file?.filename || `Submission ${index + 1}`
                    )
                  }
                  variant="secondary"
                  className="px-3 py-1 text-xs border-none"
                >
                  Download
                </Button>
              )}
            </div>
            {submission.status === "rejected" &&
              submission?.rejectionReason && (
                <div className="p-3 rounded-md text-sm bg-card text-destructive border border-border">
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="font-semibold">
                      Rejection Reason: {submission.rejectionReason}
                    </span>
                  </div>
                </div>
              )}
          </>
        ))}

        {isOwner &&
          selectedApplicant.finalSubmissions?.find(
            (sub) => sub.status === "pending"
          )?.status && (
            <div className="flex gap-2 justify-end">
              <Button
                onClick={() => handleStatusChange("accepted")}
                variant="green"
                className="px-2 rounded-md"
                disabled={
                  loadingType === "accepted" || loadingType === "rejected"
                }
              >
                {loadingType === "accepted" ? "Accepting..." : "Accept"}
              </Button>
              <Button
                onClick={() => setShowRejectionPopup(true)}
                variant="red"
                className="px-2 rounded-md"
                disabled={
                  loadingType === "accepted" || loadingType === "rejected"
                }
              >
                {loadingType === "rejected" ? "Rejecting..." : "Reject"}
              </Button>
            </div>
          )}
        {showRejectionPopup && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-card border-2 border-border/80 rounded-2xl shadow-lg p-6 w-96 relative">
              <Button
                onClick={closeModal}
                variant="secondary"
                className="absolute top-3 right-3 text-xl rounded-lg border-none"
              >
                <X />
              </Button>
              <h2 className="text-lg font-semibold mb-4 text-secondary-foreground">
                Enter Rejection Reason
              </h2>
              <textarea
                className={`w-full h-32 p-2 border border-border rounded-lg mb-4 resize-none bg-transparent placeholder-muted-foreground ${
                  rejectionReason.trim() ? "text-foreground" : "text-black"
                }`}
                placeholder="Please enter the rejection reason..."
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
              ></textarea>

              <div className="flex justify-end gap-3">
                <Button
                  onClick={() => {
                    setShowRejectionPopup(false);
                    setRejectionReason("");
                  }}
                  variant="secondary"
                  className="px-4 py-2 rounded-xl  transition-all duration-200 text-sm sm:text-base"
                >
                  Cancel
                </Button>

                <Button
                  onClick={confirmRejection}
                  variant="red"
                  className="px-4 py-2 rounded-xl text-sm sm:text-base disabled:opacity-50"
                  disabled={loading || !rejectionReason.trim()}
                >
                  {loadingType === "rejected" ? "Rejecting..." : "Reject"}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const closeModal = () => {
    setShowRejectionPopup(false);
    setRejectionReason("");
  };

  const confirmRejection = async () => {
    try {
      setLoading(true);
      setShowRejectionPopup(false);
      await handleStatusChange("rejected", rejectionReason);
      closeModal();
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (
    status: "accepted" | "rejected",
    rejectionReason?: string
  ) => {
    try {
      setLoadingType(status === "accepted" ? "accepted" : "rejected");
      const { data: existingBounty } = await axios.get(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties/${bounty.id}?depth=0`
      );

      const updatedSubmissionStatus = existingBounty.applicants.map(
        (applicant) => {
          const isTargetApplicant =
            applicant.userId === selectedApplicant.userId;
          return {
            ...applicant,
            finalSubmissions:
              isTargetApplicant && Array.isArray(applicant.finalSubmissions)
                ? applicant.finalSubmissions.map((submission) => ({
                    ...submission,
                    status: status,
                    ...(status === "rejected" &&
                      rejectionReason && {
                        rejectionReason: rejectionReason,
                      }),
                  }))
                : applicant.finalSubmissions,
          };
        }
      );
      await axios.patch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties/${bounty.id}?depth=0`,
        { applicants: updatedSubmissionStatus },
        {
          withCredentials: true,
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      toast.success(`Final submission ${status} successfully!`);
      setLoadingType(null);
      window.location.reload();
    } catch (err) {
      console.error(err);
      toast.error("Failed to update status.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (maximized) {
      document.body.classList.add("chat-fullscreen-active");
    } else {
      document.body.classList.remove("chat-fullscreen-active");
    }
    return () => {
      document.body.classList.remove("chat-fullscreen-active");
    };
  }, [maximized]);

  return (
    <div
      className={`border border-border rounded-xl shadow-lg w-full bg-card ${
        maximized ? "fixed inset-0 z-50 h-full w-full" : ""
      } flex flex-col overflow-hidden`}
    >
      {/* Tabs */}
      <div className="flex bg-card">
        <button
          onClick={() => {
            setActiveTab("description");
            goBack();
          }}
          className={`flex-1 py-2 px-4 transition-colors duration-200 ${
            activeTab === "description"
              ? "bg-primary/80 font-semibold shadow-inner"
              : "bg-transparent hover:bg-accent/80"
          }`}
        >
          Description
        </button>
        <button
          onClick={() => {
            if (!user) return;

            setActiveTab("applicants");
            goBack();
          }}
          className={`flex-1 py-2 px-4 flex items-center justify-center gap-2 transition-colors duration-200 ${
            activeTab === "applicants"
              ? "bg-primary/80 font-semibold shadow-inner"
              : "bg-transparent hover:bg-accent/80"
          }${!user ? "cursor-not-allowed opacity-70" : ""}`}
        >
          {isOwner ? (
            <>
              Applicants
              {!user && <Lock size={16} className="ml-1" />}
            </>
          ) : (
            <>
              Discussion
              {!user && <Lock size={16} className="ml-1" />}
            </>
          )}

          {isOwner && (
            <span className="flex items-center justify-center text-sm bg-card rounded-full h-6 w-6 font-medium">
              {(bounty.applicants || []).length}
            </span>
          )}
        </button>
      </div>
      {/* Tab Content */}
      <div
        className={`bg-card rounded-lg ${maximized ? "h-[calc(100vh-100px)]" : "h-[500px]"}`}
      >
        {activeTab === "description" && (
          <div
            className={`relative overflow-y-auto whitespace-nowrap no-scrollbar ${
              maximized ? "h-[calc(100vh-100px)]" : "h-[490px]"
            }`}
          >
            <div className="sticky top-0 bg-accent/80 py-2 px-4 text-secondary-foreground w-full flex justify-between items-center z-10">
              <h3 className="font-medium text-secondary-foreground">Requirements</h3>
              <button
                className="text-secondary-foreground p-1 hover:bg-muted rounded-md transition-colors"
                onClick={() => setMaximized(!maximized)}
              >
                {maximized ? <Minimize size={18} /> : <Maximize size={18} />}
              </button>
            </div>
            <div className="relative p-4">
              <div
                className="text-muted-foreground pt-1 prose prose-invert max-w-none"
                style={{
                  wordBreak: "break-word",
                  overflowWrap: "break-word",
                  whiteSpace: "pre-wrap",
                }}
              >
                <ReactMarkdown
                  components={{
                    a: ({ href, children }) => (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-secondary-foreground hover:underline"
                      >
                        {children as ReactNode}
                      </a>
                    ),
                  }}
                  remarkPlugins={[remarkGfm]}
                  rehypePlugins={[rehypeRaw]}
                >
                  {typeof bounty?.content === "string"
                    ? bounty.content
                    : "No content available"}
                </ReactMarkdown>
              </div>
            </div>
          </div>
        )}

        {activeTab === "applicants" && (
          <div className="relative h-full">
            <div className="sticky top-0 bg-accent/80 py-2 px-4 text-secondary-foreground w-full flex justify-between items-center z-10">
              <div>
                {selectedApplicant || viewChat || chatOpen ? (
                  <div className="flex items-center gap-2">
                    <Button
                      onClick={goBack}
                      variant="outline"
                      className="border-none bg-transparent hover:bg-card"
                      size="smicon"
                    >
                      <ArrowLeft size={18} />
                    </Button>
                    <div className="w-7 h-7 flex items-center justify-center rounded-full bg-card text-muted-foreground font-semibold border border-border">
                      <Link href={`/users/${getChatHeaderName()}`}>
                        {isOwner ? (
                          selectedApplicant?.userImage ? (
                            <Image
                              alt="User Avatar"
                              width={28} // 7 * 4 = 28px
                              height={28}
                              src={selectedApplicant?.userImage}
                              className="rounded-full w-7 h-7 object-cover"
                            />
                          ) : (
                            selectedApplicant?.userName?.charAt(0)
                          )
                        ) : bounty.user?.profileImage?.url ? (
                          <Image
                            alt="User Avatar"
                            width={40} // 10 * 4 = 40px
                            height={40}
                            src={bounty.user?.profileImage?.url}
                            className="rounded-full w-7 h-7 object-cover"
                          />
                        ) : (
                          bounty.user?.user_name?.charAt(0)
                        )}

                        {/* {getChatHeaderName()?.charAt(0) || "U"} */}
                      </Link>
                    </div>
                    <Link href={`/users/${getChatHeaderName()}`}>
                      <span className="font-medium">{getChatHeaderName()}</span>
                    </Link>
                  </div>
                ) : (
                  <h3 className="font-medium text-secondary-foreground">
                    {isOwner ? "Applicants" : "Discussion"}
                  </h3>
                )}
              </div>
              <div className="flex items-center gap-2">
                {viewChat && chatRoomId && (
                  <button
                    onClick={refreshChat}
                    className="text-secondary-foreground p-1 hover:bg-card/80 rounded-md transition-colors"
                    disabled={loading}
                  >
                    <RefreshCw
                      size={18}
                      className={loading ? "animate-spin" : ""}
                    />
                  </button>
                )}
                <button
                  className="text-secondary-foreground p-1 hover:bg-card/80 rounded-md transition-colors"
                  onClick={() => setMaximized(!maximized)}
                >
                  {maximized ? <Minimize size={18} /> : <Maximize size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-4 text-destructive bg-muted-foreground rounded-lg mx-4 mt-2">
                {error}
              </div>
            )}

            {!selectedApplicant ? (
              // Applicant List
              <div className="h-[460px] overflow-y-auto ">
                {(bounty.applicants || []).length === 0 ? (
                  <div className="p-6 text-center flex flex-col items-center justify-center h-full">
                    <UserIcon size={48} className="text-indigo-400 mb-4" />
                    <p className="text-indigo-100 text-xl font-semibold mb-2">
                      No applicants yet
                    </p>
                    <p className="text-indigo-300 text-sm">
                      Be the first to apply for this bounty!
                    </p>
                  </div>
                ) : isOwner ? (
                  <div>
                    <ul className="divide-y divide-muted-foreground">
                      {(bounty.applicants || []).map((applicant: Applicant) => (
                        <li
                          key={applicant.userId}
                          className="p-3 hover:bg-accent/40 cursor-pointer flex items-center gap-3 transition-colors"
                          onClick={() => {
                            if (!isValidId(applicant.userId)) {
                              setError("Invalid applicant user ID");
                              return;
                            }
                            setSelectedApplicant(applicant);
                            setViewChat(true);
                            setChatOpen(
                              applicant.applicantStatus === "approved"
                            );
                          }}
                        >
                          <div className="w-10 h-10 flex items-center justify-center rounded-full border border-border bg-accent text-secondary-foreground font-medium">
                            <Link prefetch={true} href={`/users/${applicant?.userName}`}>
                              {applicant?.userImage ? (
                                <Image
                                  alt="User Avatar"
                                  width={10}
                                  height={10}
                                  src={applicant?.userImage}
                                  className="rounded-full w-10 h-10 object-cover"
                                />
                              ) : (
                                applicant?.userName?.charAt(0)
                              )}
                            </Link>
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-secondary-foreground">
                              <Link prefetch={true} href={`/users/${applicant?.userName}`}>
                                {applicant?.userName}
                              </Link>
                            </p>
                            <p className="text-sm text-muted-foreground truncate">
                              {applicant.approach?.length > 100
                                ? `${applicant.approach.slice(0, 100)}...`
                                : applicant.approach}
                            </p>
                          </div>
                          <div className="flex items-center gap-1">
                            {applicant.applicantStatus === "approved" && (
                              <>
                                <span className="border border-border bg-accent/50 text-secondary-foreground p-1 rounded h-7 ">
                                  <List
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedApplicant(applicant);
                                      setViewChat(false);
                                      setChatOpen(false);
                                    }}
                                    className="cursor-pointer h-full"
                                  />
                                </span>
                              </>
                            )}
                            <span
                              className={`text-xs px-2 py-1 rounded-md font-semibold items-center capitalize h-7 ${
                                applicant.applicantStatus === "approved"
                                  ? "bg-green-600"
                                  : applicant.applicantStatus === "rejected"
                                    ? "bg-red-600"
                                    : "bg-yellow-600"
                              }`}
                            >
                              {applicant.applicantStatus}
                            </span>
                            {/* {applicant.applicantStatus !== "rejected" && (
                              <MessageCircleIcon />
                            )} */}
                          </div>
                        </li>
                      ))}
                    </ul>
                    <BountyReward bounty={bounty} />
                  </div>
                ) : isApprovedApplicant ? (
                  <ul className="divide-y divide-border/70">
                    {(bounty.applicants || [])
                      .filter((app: Applicant) => app.userId === user?.id)
                      .map((applicant: Applicant) => (
                        <li
                          key={applicant.userId}
                          className="p-3 hover: cursor-pointer flex items-center gap-3 transition-colors hover:bg-accent/50"
                          onClick={() => {
                            if (!isValidId(applicant.userId)) {
                              setError("Invalid applicant user ID");
                              return;
                            }
                            setSelectedApplicant(applicant);
                            setViewChat(true);
                            setChatOpen(
                              applicant.applicantStatus === "approved"
                            );
                          }}
                        >
                          <div className="w-10 h-10 flex items-center justify-center rounded-full bg-accent text-secondary-foreground border border-border font-medium">
                            <Link prefetch={true} href={`/users/${bounty.user?.user_name}`}>
                              {/* {bounty.user?.user_name?.charAt(0) || "O"} */}
                              {bounty.user?.profileImage?.url ? (
                                <Image
                                  alt="User Avatar"
                                  width={10}
                                  height={10}
                                  src={bounty.user?.profileImage?.url}
                                  className="rounded-full w-10 h-10 object-cover"
                                />
                              ) : (
                                bounty.user?.user_name?.charAt(0)
                              )}
                            </Link>
                          </div>
                          <div className="flex-1">
                            <p className="font-medium">
                              <Link prefetch={true} href={`/users/${bounty.user?.user_name}`}
                              className="text-secondary-foreground">
                                {bounty.user?.user_name || "Bounty Owner"}
                              </Link>
                            </p>
                            {/* <p className="text-sm text-indigo-200 truncate">
                              Your approved application
                            </p> */}
                          </div>
                          <MessageCircleIcon className="text-secondary-foreground" />
                        </li>
                      ))}
                  </ul>
                ) : (
                  <div className="p-6 text-center flex flex-col items-center justify-center h-full">
                    <UserIcon size={40} className="text-muted-foreground mb-4" />
                    <p className="text-secondary-foreground text-lg mb-2">
                      {(bounty.applicants || []).length > 0
                        ? "Only users with Approved proposals can discuss"
                        : "No applicants yet"}
                    </p>
                    <p className="text-muted-foreground text-sm">
                      {(bounty.applicants || []).length > 0
                        ? "Apply to join the discussion"
                        : ""}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              // Chat View
              <div className={`relative ${maximized ? "h-full" : "h-[460px]"}`}>
                {loading && !isUploading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-accent/50 z-10">
                    <div className="flex justify-center items-center py-4">
                      <Loader2 className="h-8 w-8 spin-animation font-normal" />
                    </div>
                  </div>
                )}

                {(chatOpen ||
                  (selectedApplicant.applicantStatus === "approved" &&
                    selectedApplicant.userId === user?.id)) && (
                  <>
                    <div className="flex-1 bg-card rounded h-full">
                      {/* Final Submission Toggle */}
                      <div className="flex border-b sticky top-0 z-10 border-border/80">
                        <button
                          onClick={() => setShowFinalSubmission(false)}
                          className={`flex-1 py-2 text-center ${
                            !showFinalSubmission
                              ? "bg-primary/80 text-primary-foreground"
                              : "text-secondary-foreground hover:bg-accent/30"
                          }`}
                        >
                          Chat
                        </button>
                        <button
                          onClick={() => setShowFinalSubmission(true)}
                          className={`flex-1 py-2 text-center ${
                            showFinalSubmission
                              ? "bg-primary/80 text-primary-foreground"
                              : "text-secondary-foreground hover:bg-accent/30"
                          }`}
                        >
                          Final Submission
                          {selectedApplicant.finalSubmissions?.length ? (
                            <span className="ml-2 inline-flex items-center justify-center w-5 h-5 text-xs font-bold text-primary-foreground bg-accent rounded-full">
                              {selectedApplicant.finalSubmissions.length}
                            </span>
                          ) : null}
                        </button>
                      </div>
                      <div
                        ref={chatContainerRef}
                        className={`chat-container space-y-3 py-3 overflow-auto no-scrollbar ${
                          maximized ? "h-[calc(100vh-160px)]" : "h-[405px]"
                        } pb-7`}
                      >
                        {showFinalSubmission ? (
                          <div className="h-full flex flex-col">
                            <div className="flex-1 overflow-y-auto">
                              {renderFinalSubmissions()}
                            </div>

                            {/* Final Submission Input */}
                            {!isOwner && (
                              <div className="p-3 absolute bottom-0 w-full bg-card border-t border-border">
                                {finalSubmissionPreview && (
                                  <div className="flex items-center gap-2 bg-accent/80 p-2 rounded-lg mb-2">
                                    <Button
                                      onClick={clearFinalSubmissionPreview}
                                      variant="secondary"
                                      size="smicon"
                                      className="p-1  rounded-full bg-transparent border-none"
                                    >
                                      <X size={16} />
                                    </Button>
                                    <div className="flex items-center gap-2">
                                      <File
                                        size={16}
                                        className="text-muted-foreground"
                                      />
                                      <span className="text-sm text-secondary-foreground truncate max-w-xs">
                                        {finalSubmissionPreview?.filename}
                                      </span>
                                    </div>
                                  </div>
                                )}

                                <div className="flex gap-2">
                                  <Button
                                    onClick={() =>
                                      finalSubmissionInputRef.current?.click()
                                    }
                                    variant="secondary"
                                    className="cursor-pointer p-2 flex items-center justify-center border-none"
                                    disabled={loading || isUploading}
                                  >
                                    <Paperclip
                                      size={18}
                                      className="text-secondary-foreground"
                                    />
                                    <input
                                      id="final-submission-upload"
                                      type="file"
                                      className="hidden"
                                      onChange={handleFinalSubmissionSelect}
                                      ref={finalSubmissionInputRef}
                                      accept=".pdf,.txt,.doc,.docx,.zip"
                                      disabled={
                                        selectedApplicant?.finalSubmissions
                                          ?.length >= 1 ||
                                        bounty.status === "completed"
                                      }
                                    />
                                  </Button>
                                  <div className="flex-1 flex items-center justify-between">
                                    <div className="text-xs text-muted-foreground">
                                      {selectedApplicant.finalSubmissions
                                        ?.length || 0}
                                      /1 submissions sket
                                    </div>
                                    <button
                                      onClick={handleSendFinalSubmission}
                                      className="px-8 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/80 transition-colors flex items-center gap-2 disabled:opacity-50"
                                      disabled={
                                        loading ||
                                        isUploading ||
                                        !finalSubmissionPreview ||
                                        (selectedApplicant.finalSubmissions
                                          ?.length || 0) >= 1
                                      }
                                    >
                                      {isUploading ? (
                                        <div className="flex space-x-1">
                                          <div
                                            className="w-2 h-2 bg-primary-foreground/80 rounded-full animate-pulse"
                                            style={{ animationDelay: "0ms" }}
                                          ></div>
                                          <div
                                            className="w-2 h-2 bg-primary-foreground/80 rounded-full animate-pulse"
                                            style={{ animationDelay: "150ms" }}
                                          ></div>
                                          <div
                                            className="w-2 h-2 bg-primary-foreground/80 rounded-full animate-pulse"
                                            style={{ animationDelay: "300ms" }}
                                          ></div>
                                        </div>
                                      ) : (
                                        <div className="relative group">
                                          <button className="flex justify-center align-center gap-2">
                                            Submit
                                            <span className="mt-1">
                                              {(selectedApplicant
                                                .finalSubmissions?.length ||
                                                0) >= 1 && (
                                                <AlertCircle
                                                  size={16}
                                                  className="text-yellow-300"
                                                />
                                              )}
                                            </span>
                                          </button>

                                          {/* Tooltip */}
                                          <div className="absolute hidden group-hover:block bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs bg-accent text-accent-foreground rounded whitespace-nowrap">
                                            1 submissions allowed
                                          </div>
                                        </div>
                                      )}
                                    </button>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        ) : (
                          <>
                            <div className="flex-1 bg-card px-6 rounded h-full">
                              <div
                                ref={chatContainerRef}
                                className={`chat-container space-y-3 py-3 pb-16 ${
                                  maximized
                                    ? "h-[calc(100vh-160px)] pb-16"
                                    : "h-[405px]"
                                } overflow-auto no-scrollbar`}
                              >
                                {isLoadingMore && (
                                  <div className="flex justify-center py-2">
                                    <Loader2 className="animate-spin h-5 w-5 text-muted-foreground" />
                                  </div>
                                )}

                                <div className="mb-4 text-sm bg-accent/80 w-full px-4 py-3 rounded-lg shadow-md max-w-[70%]">
                                  <p className="font-medium mb-1 text-secondary-foreground">
                                    {isOwner
                                      ? `${selectedApplicant?.userName}'s proposall:`
                                      : "Your proposal:"}
                                  </p>
                                  <p className="text-muted-foreground">
                                    &quot;{selectedApplicant?.approach}&quot;
                                  </p>
                                </div> */}

                                {messages.map((message) => {
                                  const isOwnMessage =
                                    message.sender === user?.id;
                                  return (
                                    <div
                                      key={message.id}
                                      className={`flex ${
                                        isOwnMessage
                                          ? "justify-end"
                                          : "justify-start"
                                      } mb-3`}
                                    >
                                      <div className="flex items-end gap-1 group">
                                        {/* Timestamp */}
                                        {isOwnMessage && (
                                          <div className="text-xs text-secondary-foreground opacity-0 group-hover:opacity-100 transition-opacity duration-200 mr-2">
                                            {message.timestamp.toLocaleTimeString(
                                              [],
                                              {
                                                hour: "numeric",
                                                minute: "2-digit",
                                                hour12: true,
                                              }
                                            )}
                                          </div>
                                        )}

                                        {/* Message bubble */}
                                        {/* <div
                                          className={`relative max-w-xs px-4 py-3 rounded-lg shadow-md transition-all duration-200 hover:shadow-lg ${
                                            isOwnMessage
                                              ? "bg-gradient-to-r from-indigo-600 to-indigo-500 text-white border-r-4 border-indigo-400 hover:translate-x-[-2px]"
                                              : "bg-gradient-to-r from-indigo-500 to-indigo-400 text-white border-l-4 border-indigo-300 hover:translate-x-[2px]"
                                          }`}
                                        > */}
                                        <div
                                          className={`relative max-w-xs px-4 py-3 rounded-lg shadow-md transition-all duration-200 hover:shadow-lg ${
                                            isOwnMessage
                                              ? "bg-gradient-to-r from-accent/60 to-accent text-accent-foreground border-r-4 border-border/80 hover:translate-x-[-2px]"
                                              : "bg-gradient-to-r from-accent/50 to-accent/40 text-accent-foreground border-l-4 border-border/80 hover:translate-x-[2px]"
                                          }`}
                                        >
                                          {renderFileContent(message)}
                                          {message.content && (
                                            <div className="text-muted-foreground leading-relaxed">
                                              {message.content}
                                            </div>
                                          )}
                                        </div>

                                        {/* Timestamp for others */}
                                        {!isOwnMessage && (
                                          <div className="text-xs text-secondary-foreground opacity-0 group-hover:opacity-100 transition-opacity duration-200 ml-2">
                                            {message.timestamp.toLocaleTimeString(
                                              [],
                                              {
                                                hour: "numeric",
                                                minute: "2-digit",
                                                hour12: true,
                                              }
                                            )}
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Input area */}
                            <div className="absolute bottom-0 w-full p-3 border-t border-border/80 bg-card">
                              {filePreview && (
                                <div className="flex items-center gap-2 bg-accent/80  p-2 rounded-lg mb-2">
                                  <button
                                    onClick={clearFilePreview}
                                    className="text-muted-foreground p-1 hover:bg-accent/60 rounded-full transition-colors"
                                  >
                                    <X size={16} />
                                  </button>
                                  {filePreview.type === "image" ? (
                                    <Image
                                      src={filePreview?.url}
                                      alt="Preview"
                                      className="h-12 w-12 object-cover rounded"
                                      width={48}
                                      height={48}
                                    />
                                  ) : (
                                    <div className="flex items-center gap-2">
                                      <File
                                        size={16}
                                        className="text-muted-foreground"
                                      />
                                      <span className="text-sm text-secondary-foreground truncate max-w-xs">
                                        {filePreview.filename}
                                      </span>
                                    </div>
                                  )}
                                </div>
                              )}

                              <div className="flex gap-2">
                                <Button
                                  onClick={() => fileInputRef.current?.click()}
                                  variant="secondary"
                                  size="sm"
                                  className="cursor-pointer p-2  flex items-center justify-center "
                                  disabled={loading || isUploading}
                                >
                                  <Paperclip
                                    size={24}
                                    className="text-secondary-foreground hover:scale-110 transition-transform"
                                  />
                                  <input
                                    id="file-upload"
                                    type="file"
                                    className="hidden"
                                    onChange={handleFileSelect}
                                    ref={fileInputRef}
                                    accept="image/*,.pdf,.txt,.doc,.docx"
                                  />
                                </Button>
                                <input
                                  type="text"
                                  value={newMessage}
                                  onChange={(e) =>
                                    setNewMessage(e.target.value)
                                  }
                                  placeholder="Type your message..."
                                  className="flex-1 p-2 border rounded-lg bg-card focus:ring-1 focus:ring-ring text-foreground placeholder-muted-foreground shadow-inner"
                                  onKeyPress={(e) =>
                                    e.key === "Enter" && handleSendMessage()
                                  }
                                  disabled={loading || isUploading}
                                />
                                <Button
                                  onClick={handleSendMessage}
                                  className="px-3 py-2  font-bold rounded-lg  transition-all duration-200 flex items-center gap-2 disabled:opacity-50 shadow-md hover:shadow-lg hover:scale-105 active:scale-95"
                                  variant="default"
                                  disabled={
                                    loading ||
                                    isUploading ||
                                    (!newMessage.trim() && !filePreview)
                                  }
                                >
                                  {isUploading ? (
                                    <div className="flex space-x-1">
                                      <div
                                        className="w-2 h-2 bg-primary-foreground rounded-full animate-pulse"
                                        style={{ animationDelay: "0ms" }}
                                      ></div>
                                      <div
                                        className="w-2 h-2 bg-primary-foreground rounded-full animate-pulse"
                                        style={{ animationDelay: "150ms" }}
                                      ></div>
                                      <div
                                        className="w-2 h-2 bg-primary-foreground rounded-full animate-pulse"
                                        style={{ animationDelay: "300ms" }}
                                      ></div>
                                    </div>
                                  ) : (
                                    <Send size={24} />
                                  )}
                                </Button>
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </>
                )}

                {!chatOpen &&
                  !(
                    selectedApplicant.applicantStatus === "approved" &&
                    selectedApplicant.userId === user?.id
                  ) && (
                    <ApplicantProposalCard
                      isOwner={isOwner}
                      selectedApplicant={selectedApplicant}
                      bounty={bounty}
                    />
                  )}
              </div>
            )}
          </div>
        )}
      </div>
      {previewImage && (
        <div
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          onClick={closePreview}
        >
          <div
            className="relative max-w-full max-h-full"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={previewImage}
              alt="Preview"
              className="max-w-[90vw] max-h-[90vh] object-contain"
              loading="lazy"
            />
            <Button
              onClick={closePreview}
              variant="secondary"
              className="absolute top-2 right-2"
            >
              <XIcon size={20} />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApplicationTabs;