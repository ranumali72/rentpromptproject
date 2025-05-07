"use client";

import {
  ArrowLeft,
  File,
  Maximize,
  MessageCircle,
  MessageCircleDashed,
  MessageCircleIcon,
  Minimize,
  Paperclip,
  Send,
  User as UserIcon,
  X,
  RefreshCw,
} from "lucide-react";
import React, { ReactNode, useState, useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import { Checkbox } from "../ui/checkbox";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import ApplicantProposalCard from "./applicantPropsalCard";
import { Loader2 } from "lucide-react";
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
  id:string;
  userId: string;
  userName: string;
  approach: string;
  applicantStatus: "pending" | "approved" | "rejected";
}

const ApplicationTabs: React.FC<BountyProps> = ({ bounty, user }) => {
  const isOwner = user && user.id === bounty?.user?.id;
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
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [filePreview, setFilePreview] = useState<{
    type: "image" | "file";
    url: string;
    file: File;
    filename: string;
  } | null>(null);

  // Scroll to bottom of chat when messages change
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop =
        chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  // Fetch chat room when applicant is selected
  useEffect(() => {
    if (!selectedApplicant || !user) return;

    const fetchChatRoom = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_SERVER_URL}/api/chatrooms?where[bounty][equals]=${bounty.id}&where[applicant][equals]=${selectedApplicant.userId}&depth=1`,
          { credentials: "include" }
        );

        if (!response.ok) throw new Error("Failed to fetch chat room");

        const data = await response.json();
        if (data.docs && data.docs.length > 0) {
          setChatRoomId(data.docs[0].id);
          fetchMessages(data.docs[0].id);
        } else {
          setChatRoomId(null);
          setMessages([]);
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

  // Fetch messages for a chat room
  const fetchMessages = async (chatId: string) => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/chatrooms/${chatId}/messages?depth=2`,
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

      setMessages(
        formattedMessages.sort(
          (a, b) => a.timestamp.getTime() - b.timestamp.getTime()
        )
      );
    } catch (err) {
      console.error("Error fetching messages:", err);
      setError("Failed to load messages");
    } finally {
      setLoading(false);
    }
  };

  // Handle file selection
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

  // Clear file preview
  const clearFilePreview = () => {
    setFilePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Handle file upload
  const handleFileUpload = async (textToSend?: string) => {
    if (!filePreview || !chatRoomId || !user) return;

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

      // Prepare message payload
      const messagePayload: any = {
        senderId: user.id,
        ...(filePreview.type === "image" && { mediaId: uploadData.doc.id }),
        ...(filePreview.type === "file" && { fileId: uploadData.doc.id }),
      };

      // Include text if available
      if (textToSend && textToSend.trim()) {
        messagePayload.text = textToSend;
      }

      // Send the message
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

      // Refresh messages
      await fetchMessages(chatRoomId);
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

  // Handle sending message
  const handleSendMessage = async () => {
    if ((!newMessage.trim() && !filePreview) || !chatRoomId || !user) return;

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

  // Helper function to send text message
  const sendTextMessage = async (text: string) => {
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
      await fetchMessages(chatRoomId);
    } finally {
      setIsUploading(false);
    }
  };

  // Handle accepting an applicant
  const handleAcceptApplicant = async () => {
    if (!selectedApplicant || !isOwner) return;

    try {
      setLoading(true);
      setError(null);
      const updatedApplicants = bounty.applicants.map((app: Applicant) =>
        app.userId === selectedApplicant.userId
          ? { ...app, applicantStatus: "approved" }
          : app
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
      if (!response.ok) throw new Error("Failed to update applicant status");

      setChatOpen(true);
      // Refresh chat room
      const chatResponse = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/chatrooms?where[bounty][equals]=${bounty.id}&where[applicant][equals]=${selectedApplicant.userId}&depth=1`,
        { credentials: "include" }
      );
      const chatData = await chatResponse.json();
      if (chatData.docs && chatData.docs.length > 0) {
        setChatRoomId(chatData.docs[0].id);
        fetchMessages(chatData.docs[0].id);
      }
    } catch (err) {
      console.error("Error accepting applicant:", err);
      setError("Failed to accept applicant");
    } finally {
      setLoading(false);
    }
  };

  // Handle rejecting an applicant
  const handleRejectApplicant = async () => {
    if (!selectedApplicant || !isOwner) return;

    try {
      setLoading(true);
      setError(null);
      const updatedApplicants = bounty.applicants.map((app: Applicant) =>
        app.userId === selectedApplicant.userId
          ? { ...app, applicantStatus: "rejected" }
          : app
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

  // Refresh chat messages
  const refreshChat = async () => {
    if (!chatRoomId) return;
    try {
      setLoading(true);
      await fetchMessages(chatRoomId);
    } catch (err) {
      console.error("Error refreshing chat:", err);
      setError("Failed to refresh chat");
    } finally {
      setLoading(false);
    }
  };

  // Reset state when going back
  const goBack = () => {
    setSelectedApplicant(null);
    setChatOpen(false);
    setViewChat(false);
    setMessages([]);
    setChatRoomId(null);
    setError(null);
    clearFilePreview();
  };

  // Check if user is an approved applicant
  const isApprovedApplicant = bounty.applicants?.some(
    (app: Applicant) =>
      app.userId === user?.id && app.applicantStatus === "approved"
  );

  // Get chat header name
  const getChatHeaderName = () => {
    if (!selectedApplicant) return "";
    return isOwner
      ? selectedApplicant.userName
      : bounty.user?.user_name || "Bounty Owner";
  };

  // Render file content (images or other files)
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
            { bounty.applicants?.length || 0 }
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
                  {typeof bounty?.content === "string" ? bounty.content : "No content available"}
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
                    <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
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
                  <ul className="divide-y divide-indigo-700">
                    {bounty.applicants?.map((applicant: Applicant) => (
                      <li
                        key={applicant.userId}
                        className="p-3 hover:bg-indigo-700 cursor-pointer flex items-center gap-3 transition-colors"
                        onClick={() => {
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
                ) : isApprovedApplicant ? (
                  <ul className="divide-y divide-indigo-700">
                    {bounty.applicants
                      ?.filter((app: Applicant) => app.userId === user?.id)
                      .map((applicant: Applicant) => (
                        <li
                          key={applicant.userId}
                          className="p-3 hover:bg-indigo-700 cursor-pointer flex items-center gap-3 transition-colors"
                          onClick={() => {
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
                          <MessageCircleIcon/>
                        </li>
                      ))}
                  </ul>
                ) : (
                  <div className="p-6 text-center flex flex-col items-center justify-center h-full">
                    <UserIcon size={40} className="text-indigo-400 mb-4" />
                    <p className="text-indigo-200 text-lg mb-2">
                      {bounty.applicants?.length > 0
                        ? "Only approved applicants can discuss"
                        : "No applicants yet"}
                    </p>
                    <p className="text-indigo-300 text-sm">
                      {bounty.applicants?.length > 0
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
                    <div className="flex justify-center items-center py-4">
                    <Loader2 className="h-8 w-8 spin-animation font-normal" />
                  </div>
                  </div>
                  
                )}

                {chatOpen ||
                (selectedApplicant.applicantStatus === "approved" &&
                  selectedApplicant.userId === user?.id) ? (
                  <>
                    <div className="flex-1 bg-indigo-800/30 rounded h-full">
                      <div
                        ref={chatContainerRef}
                        className={`chat-container space-y-3 py-3 overflow-auto no-scrollbar ${maximized ? "h-[calc(100vh-160px)]" : "h-[405px]"
                          } pb-7`}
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
    </div>
  );
};

export default ApplicationTabs;