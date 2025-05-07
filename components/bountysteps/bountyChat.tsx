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
  Link,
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
import { SpaceModal } from "../SpaceModal";
import { Button } from "../ui/button";
import { toast } from "sonner";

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
  approach: string;
  applicantStatus: "pending" | "approved" | "rejected";
  finalSubmissions?: Array<{
    file: string; // ID of product_files document
    submittedAt: string;
    notes?: string;
    status?: string;
    filename?: string; // For UI display
    url?: string; // For UI display
  }>;
  rewardJoules: number;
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
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [initialLoadComplete, setInitialLoadComplete] = useState(false);
  const [showFinalSubmission, setShowFinalSubmission] = useState(false);
  const [acceptedSubmissionUsers, setAcceptedSubmissionUsers] = useState<Applicant[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [selectedAmounts, setSelectedAmounts] = useState<{ id: string; amount: number }[]>([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const total = selectedAmounts.reduce((sum, entry) => sum + (entry.amount || 0), 0);
    setTotalAmount(total);
  }, [selectedAmounts]);

  // Utility to sanitize relatedFile
  const sanitizeRelatedFile = (relatedFile: any): string[] => {
    if (!relatedFile || !Array.isArray(relatedFile)) return [];
    return relatedFile.filter((id) => isValidId(id));
  };

  // Scroll handling
  useEffect(() => {
    if (!chatContainerRef.current) return;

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
    if (!selectedApplicant || !user || !isValidId(selectedApplicant.userId)) {
      setError("Invalid user or applicant ID");
      return;
    }

    const fetchChatRoom = async () => {
      try {
        setLoading(true);
        setError(null);
        setInitialLoadComplete(false);
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_SERVER_URL}/api/chatrooms?where[bounty][equals]=${bounty.id}&where[applicant][equals]=${selectedApplicant.userId}&depth=1`,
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
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/chatrooms/${chatId}/messages?page=${page}&limit=${pagination.limit}&depth=2`,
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

    try {
      setIsUploading(true);
      setError(null);
      const formData = new FormData();
      formData.append("file", filePreview.file);

      const uploadEndpoint =
        filePreview.type === "image"
          ? `${process.env.NEXT_PUBLIC_SERVER_URL}/api/media`
          : `${process.env.NEXT_PUBLIC_SERVER_URL}/api/product_files`;

      const uploadResponse = await fetch(uploadEndpoint, {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      const uploadData = await uploadResponse.json();

      if (!uploadResponse.ok) {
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
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/chatrooms/${chatRoomId}/send`,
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

      // Check if user has reached submission limit
      const currentSubmissions =
        selectedApplicant.finalSubmissions?.length || 0;
      if (currentSubmissions >= 3) {
        throw new Error(
          "You have reached the maximum number of submissions (3)"
        );
      }

      // Upload the file
      const formData = new FormData();
      formData.append("file", finalSubmissionPreview.file);

      const uploadResponse = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/product_files`,
        {
          method: "POST",
          credentials: "include",
          body: formData,
        }
      );

      const uploadData = await uploadResponse.json();

      if (!uploadResponse.ok) {
        throw new Error(uploadData.message || "File upload failed");
      }

      // Prepare the new submission
      const newSubmission = {
        file: uploadData.doc.id,
        submittedAt: new Date().toISOString(),
        notes: finalSubmissionPreview.notes || "",
      };

      // Update the bounty with the new submission
      const updatedApplicants = (bounty.applicants || []).map(
        (app: Applicant) => {
          const updatedApp = {
            ...app,
            relatedFile: sanitizeRelatedFile(app.relatedFile),
          };
          if (app.userId === selectedApplicant.userId) {
            updatedApp.finalSubmissions = [
              ...(app.finalSubmissions || []),
              newSubmission,
            ];
          }
          return updatedApp;
        }
      );

      const updateResponse = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/bounties/${bounty.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            applicants: updatedApplicants,
          }),
          credentials: "include",
        }
      );

      const updateData = await updateResponse.json();

      if (!updateResponse.ok) {
        throw new Error(
          updateData.message || "Failed to update final submission"
        );
      }

      // Update local state for UI
      setSelectedApplicant((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          finalSubmissions: [
            ...(prev.finalSubmissions || []),
            {
              file: uploadData.doc.id,
              submittedAt: newSubmission.submittedAt,
              notes: newSubmission.notes,
              // status: newSubmission.status,
              filename: finalSubmissionPreview.filename,
              url: uploadData.doc.url,
            },
          ],
        };
      });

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
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/chatrooms/${chatRoomId}/send`,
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

  const handleAcceptApplicant = async () => {
    if (
      !selectedApplicant ||
      !isOwner ||
      !isValidId(selectedApplicant.userId)
    ) {
      setError("Invalid applicant or owner");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const updatedApplicants = (bounty.applicants || []).map(
        (app: Applicant) => {
          const updatedApp = {
            ...app,
            relatedFile: sanitizeRelatedFile(app.relatedFile),
          };
          if (app.userId === selectedApplicant.userId) {
            updatedApp.applicantStatus = "approved";
          }
          return updatedApp;
        }
      );

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/bounties/${bounty.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            applicants: updatedApplicants,
          }),
          credentials: "include",
        }
      );

      const responseData = await response.json();

      if (!response.ok) throw new Error("Failed to update applicant status");

      setChatOpen(true);
      const chatResponse = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/chatrooms?where[bounty][equals]=${bounty.id}&where[applicant][equals]=${selectedApplicant.userId}&depth=1`,
        { credentials: "include" }
      );
      const chatData = await chatResponse.json();
      if (chatData.docs && chatData.docs.length > 0) {
        setChatRoomId(chatData.docs[0].id);
        fetchMessages(chatData.docs[0].id, 1, true);
      }
    } catch (err) {
      console.error("Error accepting applicant:", err);
      setError("Failed to accept applicant");
    } finally {
      setLoading(false);
    }
  };

  const handleRejectApplicant = async () => {
    if (
      !selectedApplicant ||
      !isOwner ||
      !isValidId(selectedApplicant.userId)
    ) {
      setError("Invalid applicant or owner");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const updatedApplicants = (bounty.applicants || []).map(
        (app: Applicant) => {
          const updatedApp = {
            ...app,
            relatedFile: sanitizeRelatedFile(app.relatedFile),
          };
          if (app.userId === selectedApplicant.userId) {
            updatedApp.applicantStatus = "rejected";
          }
          return updatedApp;
        }
      );

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/bounties/${bounty.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            applicants: updatedApplicants,
          }),
          credentials: "include",
        }
      );

      const responseData = await response.json();

      if (!response.ok) throw new Error("Failed to update applicant status");

      setSelectedApplicant(null);
      setViewChat(false);
      setChatOpen(false);
      setMessages([]);
      setChatRoomId(null);
    } catch (err) {
      console.error("Error rejecting applicant:", err);
      setError("Failed to reject applicant");
    } finally {
      setLoading(false);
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

  const getSubmissionUsers = () => {
    try {
      setLoading(true);
      setError(null);
      const acceptSubmissionUsers = (bounty.applicants || []).filter(
        (applicant: Applicant) =>
          applicant.finalSubmissions?.some((submission) => submission.status === "accepted")
      );
      setAcceptedSubmissionUsers(acceptSubmissionUsers);
      
    } catch (err) {
      console.error("Error accepting applicant:", err);
      setError("Failed to accept applicant");
    } finally {
      setLoading(false);
    }
  }

  const handleAmountChange = (id: string, amount: number) => {
    if (amount < 0) return;
    setSelectedAmounts((prev) => {
      const existing = prev.find((entry) => entry.id === id);
      if (existing) {
        return prev.map((entry) =>
          entry.id === id ? { ...entry, amount } : entry
        );
      } else {
        return [...prev, { id, amount }];
      }
    });
  };

  const isValidTotal = totalAmount === bounty.estimatedPrice;

  const handleReleaseJoules = () => {
    if (!isValidTotal) return;
    setIsLoading(true);

    const releaseJoules = async () => {
      try {
        const response = await fetch(`/api/bounties/bounty-reward/${bounty.id}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
          },
          credentials: "include",
          body: JSON.stringify({
            winners: selectedAmounts,
          }),
        });

        if (response.ok) {
          const result = await response.json();
          setIsLoading(false);
          setIsModalOpen(false);
        } else {
          toast.error("Failed to release joules.");
        }
      } catch (error) {
        toast.error("Error releasing joules:", error);
      }
    };

    releaseJoules();
  }

  const renderFileContent = (message: Message) => {
    if (message.media) {
      return (
        <div className="max-w-xs">
          <img
            src={message.media.url}
            alt={message.media.filename}
            className="max-w-full h-auto rounded-md max-h-64 object-contain bg-indigo-800/30 p-1"
            onError={(e) => {
              e.currentTarget.src = "/fallback-image.png";
            }}
          />
          <div className="mt-2">
            <a
              href={message.media.url}
              download={message.media.filename}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-3 py-1.5 bg-indigo-600 text-white text-sm rounded-md hover:bg-indigo-700 transition-colors shadow-sm"
            >
              Download Image
            </a>
          </div>
        </div>
      );
    } else if (message.file) {
      return (
        <div className="flex items-center gap-2 p-2 bg-indigo-700/50 rounded-md shadow-sm">
          <File size={16} className="flex-shrink-0 text-indigo-300" />
          <a
            href={message.file.url}
            download={message.file.filename}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center px-3 py-1.5 bg-indigo-600 text-white text-sm rounded-md hover:bg-indigo-700 transition-colors truncate max-w-[180px]"
          >
            {message.file.filename}
          </a>
        </div>
      );
    }
    return null;
  };

  const renderFinalSubmissions = () => {
    if (!selectedApplicant?.finalSubmissions?.length) {
      return (
        <div className="p-4 text-center text-indigo-200">
          No final submissions yet
        </div>
      );
    }

    return (
      <div className="space-y-3 p-4">
        {selectedApplicant.finalSubmissions.map((submission, index) => (
          <div
            key={`${submission.file}-${index}`}
            className="flex items-center gap-3 p-3 bg-indigo-700/30 rounded-lg"
          >
            <File size={16} className="flex-shrink-0 text-indigo-300" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">
                {submission.filename || `Submission ${index + 1}`}
              </p>
              <p className="text-xs text-indigo-300">
                Submitted on {new Date(submission.submittedAt).toLocaleString()}
              </p>
              {submission.notes && (
                <p className="text-xs text-indigo-200 mt-1">
                  Notes: {submission.notes}
                </p>
              )}
            </div>
            <a
              href={submission.url || "#"}
              download={submission.filename || `submission-${index + 1}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1 bg-indigo-600 text-white text-xs rounded hover:bg-indigo-500 transition-colors"
            >
              Download
            </a>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div
      className={`border border-indigo-500 rounded-xl shadow-lg w-full bg-gradient-to-br from-indigo-800 to-indigo-700 ${
        maximized ? "fixed inset-0 z-50 h-full w-full" : ""
      } flex flex-col overflow-hidden`}
    >
      {/* Tabs */}
      <div className="flex bg-indigo-900">
        <button
          onClick={() => {
            setActiveTab("description");
            goBack();
          }}
          className={`flex-1 py-2 px-4 transition-colors duration-200 ${
            activeTab === "description"
              ? "bg-indigo-600 font-semibold shadow-inner"
              : "bg-indigo-800 hover:bg-indigo-500"
          }`}
        >
          Description
        </button>
        <button
          onClick={() => {
            setActiveTab("applicants");
            goBack();
          }}
          className={`flex-1 py-2 px-4 flex items-center justify-center gap-2 transition-colors duration-200 ${
            activeTab === "applicants"
              ? "bg-indigo-600 font-semibold shadow-inner"
              : "bg-indigo-800 hover:bg-indigo-500"
          }`}
        >
          {isOwner ? "Applicants" : "Discussion"}
          {isOwner && (
            <span className="flex items-center justify-center text-sm bg-indigo-500 rounded-full h-6 w-6 font-medium">
              {(bounty.applicants || []).length}
            </span>
          )}
        </button>
      </div>

      {/* Tab Content */}
      <div
        className={`bg-indigo-800/50 rounded-lg ${maximized ? "h-[calc(100vh-100px)]" : "h-[500px]"}`}
      >
        {activeTab === "description" && (
          <div
            className={`relative overflow-y-auto whitespace-nowrap no-scrollbar ${maximized ? "h-[calc(100vh-100px)]" : "h-[490px]"}`}
          >
            <div className="sticky top-0 bg-indigo-600 py-2 px-4 text-white w-full flex justify-between items-center z-10">
              <h3 className="font-medium">Requirements</h3>
              <button
                className="text-white p-1 hover:bg-indigo-700 rounded-md transition-colors"
                onClick={() => setMaximized(!maximized)}
              >
                {maximized ? <Minimize size={18} /> : <Maximize size={18} />}
              </button>
            </div>
            <div className="relative p-4">
              <div
                className="text-white/90 pt-1 prose prose-invert max-w-none"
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
                        className="text-blue-400 hover:underline"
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
            <div className="sticky top-0 bg-indigo-600 py-2 px-4 text-white w-full flex justify-between items-center z-10 ">
              <div>
                {viewChat || chatOpen ? (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={goBack}
                      className="text-white p-1 hover:bg-indigo-700 rounded-md transition-colors"
                    >
                      <ArrowLeft size={18} />
                    </button>
                    <div className="w-7 h-7 flex items-center justify-center rounded-full bg-indigo-500 text-white font-semibold">
                      {getChatHeaderName()?.charAt(0) || "U"}
                    </div>
                    <span className="font-medium">{getChatHeaderName()}</span>
                  </div>
                ) : (
                  <h3 className="font-medium">
                    {isOwner ? "Applicants" : "Discussion"}
                  </h3>
                )}
              </div>
              <div className="flex items-center gap-2">
                {viewChat && chatRoomId && (
                  <button
                    onClick={refreshChat}
                    className="text-white p-1 hover:bg-indigo-700 rounded-md transition-colors"
                    disabled={loading}
                  >
                    <RefreshCw
                      size={18}
                      className={loading ? "animate-spin" : ""}
                    />
                  </button>
                )}
                <button
                  className="text-white p-1 hover:bg-indigo-700 rounded-md transition-colors"
                  onClick={() => setMaximized(!maximized)}
                >
                  {maximized ? <Minimize size={18} /> : <Maximize size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-4 text-red-400 bg-red-900/20 rounded-lg mx-4 mt-2">
                {error}
              </div>
            )}

            {!selectedApplicant ? (
              // Applicant List
              <div className="h-full">
                {isOwner ? (
                  <div className="flex flex-col justify-between">
                    <ul className="divide-y divide-indigo-700">
                    {(bounty.applicants || []).map((applicant: Applicant) => (
                      <li
                        key={applicant.userId}
                        className="p-3 hover:bg-indigo-700 cursor-pointer flex items-center gap-3 transition-colors"
                        onClick={() => {
                          if (!isValidId(applicant.userId)) {
                            setError("Invalid applicant user ID");
                            return;
                          }
                          setSelectedApplicant(applicant);
                          setViewChat(true);
                          setChatOpen(applicant.applicantStatus === "approved");
                        }}
                      >
                        <div className="w-8 h-8 flex items-center justify-center rounded-full bg-indigo-600 text-white font-medium">
                          {applicant.userName?.charAt(0)}
                        </div>
                        <div className="flex-1">
                          <p className="font-medium">{applicant.userName}</p>
                          <p className="text-sm text-indigo-200 truncate">
                            {applicant.approach}
                          </p>
                        </div>
                        <span
                          className={`text-xs px-2 py-1 rounded ${
                            applicant.applicantStatus === "approved"
                              ? "bg-green-600"
                              : applicant.applicantStatus === "rejected"
                                ? "bg-red-600"
                                : "bg-yellow-600"
                          }`}
                        >
                          {applicant.applicantStatus}
                        </span>
                      </li>
                    ))}
                    </ul>
                    <button onClick={() => {
                      getSubmissionUsers();
                      setIsModalOpen(true);
                    }} 
                      className="bg-indigo-900 w-max rounded-lg p-2 mt-4">Release joules</button>
                  </div>
                ) : isApprovedApplicant ? (
                  <ul className="divide-y divide-indigo-700">
                    {(bounty.applicants || [])
                      .filter((app: Applicant) => app.userId === user?.id)
                      .map((applicant: Applicant) => (
                        <li
                          key={applicant.userId}
                          className="p-3 hover:bg-indigo-700 cursor-pointer flex items-center gap-3 transition-colors"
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
                          <div className="w-8 h-8 flex items-center justify-center rounded-full bg-indigo-600 text-white font-medium">
                            {bounty.user?.user_name?.charAt(0) || "O"}
                          </div>
                          <div className="flex-1">
                            <p className="font-medium">
                              {bounty.user?.user_name || "Bounty Owner"}
                            </p>
                            <p className="text-sm text-indigo-200 truncate">
                              Your approved application
                            </p>
                          </div>
                          <MessageCircleIcon />
                        </li>
                      ))}
                  </ul>
                ) : (
                  <div className="p-6 text-center flex flex-col items-center justify-center h-full">
                    <UserIcon size={40} className="text-indigo-400 mb-4" />
                    <p className="text-indigo-200 text-lg mb-2">
                      {(bounty.applicants || []).length > 0
                        ? "Only approved applicants can discuss"
                        : "No applicants yet"}
                    </p>
                    <p className="text-indigo-300 text-sm">
                      {(bounty.applicants || []).length > 0
                        ? "Your application is pending approval"
                        : ""}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              // Chat View
              <div className={`relative ${maximized ? "h-full" : "h-[460px]"}`} >
                {loading && !isUploading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-indigo-800/50 z-10">
                    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-white"></div>
                  </div>
                )}

                {chatOpen ||
                  (selectedApplicant.applicantStatus === "approved" &&
                    selectedApplicant.userId === user?.id) ? (
                  <>
                    <div className="flex-1 bg-indigo-800/30 rounded h-full">
                      <div
                        ref={chatContainerRef}
                        className={`chat-container space-y-4 py-4 px-4 ${maximized ? "h-[calc(100vh-160px)] pb-16" : "h-[405px]"} overflow-auto no-scrollbar`}
                      >
                        <div className="mb-4 text-sm bg-indigo-600/80 w-fit px-4 py-3 rounded-lg shadow-md backdrop-blur-sm border border-indigo-500/30">
                          <p className="font-medium mb-1">
                            {isOwner
                              ? `${selectedApplicant.userName}'s proposal:`
                              : "Your proposal:"}
                          </p>
                          <p className="text-indigo-100">
                            &quot;{selectedApplicant.approach}&quot;
                          </p>
                        </div>

                        {messages.length === 0 && (
                          <div className="flex items-center justify-center h-32">
                            <p className="text-indigo-300 text-sm italic">Start a conversation...</p>
                          </div>
                        )}

                        {messages.map((message, index) => (
                          <div
                            key={message.id}
                            className={`flex ${message.sender === user?.id ? "justify-end" : "justify-start"}`}
                          >
                            <div
                              className={`max-w-xs px-4 py-3 rounded-lg shadow-md ${
                                message.sender === user?.id
                                  ? "bg-indigo-600 text-white rounded-tr-none"
                                  : "bg-indigo-500/80 text-white rounded-tl-none"
                              } ${index > 0 && messages[index-1].sender === message.sender ? "mt-1" : "mt-3"}`}
                            >
                              {renderFileContent(message)}
                              {message.content && (
                                <div className="break-words">{message.content}</div>
                              )}
                              <div className="text-xs opacity-70 mt-1 text-right">
                                {message.timestamp.toLocaleTimeString([], {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Input area - always visible in chat mode */}
                    <div className="absolute bottom-0 w-full p-3 bg-indigo-600 backdrop-blur-sm border-t border-indigo-700/50 shadow-lg">
                      {/* File preview (if any) */}
                      {filePreview && (
                        <div className="flex items-center gap-2 bg-indigo-700/70 p-2 rounded-lg mb-2 border border-indigo-600/50 shadow-sm">
                          <button
                            onClick={clearFilePreview}
                            className="text-white p-1 hover:bg-indigo-600 rounded-full transition-colors"
                          >
                            <X size={16} />
                          </button>
                          {filePreview.type === "image" ? (
                            <div className="relative">
                              <img
                                src={filePreview.url}
                                alt="Preview"
                                className="h-12 w-12 object-cover rounded"
                              />
                              <div className="absolute inset-0 bg-indigo-900/20 rounded"></div>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <File size={16} className="text-indigo-300" />
                              <span className="text-sm text-white truncate max-w-xs">
                                {filePreview.filename}
                              </span>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Input field and buttons */}
                      <div className="flex gap-2 items-center">
                        <button
                          onClick={() => fileInputRef.current?.click()}
                          className="cursor-pointer px-1 rounded-lg transition-colors flex items-center justify-center"
                          disabled={loading || isUploading}
                          title="Attach file"
                        >
                          <Paperclip size={24} className="text-white" />
                          <input
                            id="file-upload"
                            type="file"
                            className="hidden"
                            onChange={handleFileSelect}
                            ref={fileInputRef}
                            accept="image/*,.pdf,.txt,.doc,.docx"
                          />
                        </button>
                        <div className="relative flex-1">
                          <input
                            type="text"
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            placeholder="Type your message..."
                            className="w-full p-3 rounded-lg bg-indigo-800 border border-indigo-500/50 focus:outline-none focus:ring-2 focus:ring-indigo-400 text-white placeholder-indigo-300 pr-10 shadow-inner"
                            onKeyPress={(e) =>
                              e.key === "Enter" && handleSendMessage()
                            }
                            disabled={loading || isUploading}
                          />
                          {newMessage.trim() && (
                            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-xs text-indigo-300">
                              {newMessage.length} / 1000
                            </div>
                          )}
                        </div>
                        <button
                          onClick={handleSendMessage}
                          className="px-3 py-3 bg-gradient-to-r from-amber-500 to-pink-500 font-bold text-white rounded-lg transition-colors flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed shadow-md border border-indigo-500/50 min-w-[48px]"
                          disabled={
                            loading ||
                            isUploading ||
                            (!newMessage.trim() && !filePreview)
                          }
                          title="Send message"
                        >
                          {isUploading ? (
                            <div className="flex space-x-1">
                              <div
                                className="w-2 h-2 bg-white rounded-full animate-pulse"
                                style={{ animationDelay: "0ms" }}
                              ></div>
                              <div
                                className="w-2 h-2 bg-white rounded-full animate-pulse"
                                style={{ animationDelay: "150ms" }}
                              ></div>
                              <div
                                className="w-2 h-2 bg-white rounded-full animate-pulse"
                                style={{ animationDelay: "300ms" }}
                              ></div>
                            </div>
                          ) : (
                            <Send size={24} />
                          )}

                          {/* <div className="flex gap-2">
                            <button
                              onClick={() => fileInputRef.current?.click()}
                              className="cursor-pointer p-2 rounded-lg transition-colors flex items-center justify-center hover:bg-indigo-600"
                              disabled={loading || isUploading}
                            >
                              <Paperclip size={18} className="text-white" />
                              <input
                                id="file-upload"
                                type="file"
                                className="hidden"
                                onChange={handleFileSelect}
                                ref={fileInputRef}
                                accept="image/*,.pdf,.txt,.doc,.docx"
                              />
                            </button>
                            <input
                              type="text"
                              value={newMessage}
                              onChange={(e) => setNewMessage(e.target.value)}
                              placeholder="Type your message..."
                              className="flex-1 p-2 border rounded-lg bg-indigo-700/50 border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-400 text-white placeholder-indigo-300"
                              onKeyPress={(e) =>
                                e.key === "Enter" && handleSendMessage()
                              }
                              disabled={loading || isUploading}
                            />
                            <button
                              onClick={handleSendMessage}
                              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 transition-colors flex items-center gap-2 disabled:opacity-50"
                              disabled={
                                loading ||
                                isUploading ||
                                (!newMessage.trim() && !filePreview)
                              }
                            >
                              {isUploading ? (
                                <div className="flex space-x-1">
                                  <div
                                    className="w-2 h-2 bg-white rounded-full animate-pulse"
                                    style={{ animationDelay: "0ms" }}
                                  ></div>
                                  <div
                                    className="w-2 h-2 bg-white rounded-full animate-pulse"
                                    style={{ animationDelay: "150ms" }}
                                  ></div>
                                  <div
                                    className="w-2 h-2 bg-white rounded-full animate-pulse"
                                    style={{ animationDelay: "300ms" }}
                                  ></div>
                                </div>
                              ) : (
                                <Send size={16} />
                              )}
                            </button>
                          </div> */}
                          </button>
                      </div>
                        </div>
                      </>
             ) : (

                
                    <ApplicantProposalCard
                      userName={selectedApplicant?.userName || ""}
                      approach={selectedApplicant?.approach || ""}
                      isOwner={isOwner}
                      applicants={selectedApplicant}
                      bountyId={bounty?.id}
                      applicantId={selectedApplicant?.id}
                    />
                  )}
              </div>
            )}
          </div>
        )}
      </div>

      <SpaceModal
        title=""
        description=""
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      >
        <div className="space-y-4 py-2 pb-4">
        {acceptedSubmissionUsers.map((user) => (
        <div key={user.userId} className="border p-4 rounded shadow">
          <div
            className="cursor-pointer text-lg font-semibold"
            onClick={() => setSelected(selected === user.userId ? null : user.userId)}
          >
            {user.userName}
          </div>

          {selected === user.userId && (
            <div className="mt-2">
              <label className="block text-sm font-medium mb-1">Enter Release Amount</label>
              <input
                type="number"
                className="border px-3 py-1 rounded w-full text-black"
                placeholder="Enter amount"
                value={selectedAmounts.find((entry) => entry.id === user.userId)?.amount?.toString() || ""}
                onChange={(e) => handleAmountChange(user.userId, parseFloat(e.target.value))}
              />
            </div>
          )}
          <div>{JSON.stringify(selectedAmounts)}</div>
          <div>{JSON.stringify(totalAmount)}</div>
          <div>{JSON.stringify(bounty.estimatedPrice)}</div>
        </div>
      ))}
      <div className="mt-4 text-sm text-gray-700">
        Total Release Amount: <strong>{totalAmount}</strong> /{" "}
        {bounty.estimatedPrice}
        {!isValidTotal && (
          <p className="text-red-500 mt-1">
            Total must equal {bounty.estimatedPrice}
          </p>
        )}
      </div>
      <Button onClick={handleReleaseJoules}>{isLoading ? 'Releasing Joules..' : 'Release joules'}</Button>
      </div>
      </SpaceModal>
    </div>
  );
};

export default ApplicationTabs;
