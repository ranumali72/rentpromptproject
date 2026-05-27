"use client";

import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import { toast } from "sonner";
import {
  Copy, Zap, Sparkles, Play, BookOpen, FileText, Code,
  Download, RefreshCw, ChevronDown, ChevronRight, Share2, Maximize2,
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import ModelSettings from "@/components/ModelSettings";
import ImageUploader from "@/components/ui/ImageUploader";
import { Textarea } from "@/components/ui/textarea";
import { useSetCoinBalance } from "@/lib/userStore";
import { MediaActionsDropdown } from "@/components/ui/MediaActionsDropdown";
import { useAuthModal } from "@/components/Auth/AuthModal";
import { useAuthGuard } from "@/app/hooks/use-auth-guard";
import { fetchModelBySlug } from "@/services/models/modelServices";
import { useUser } from "@/app/context/UserContext";
import dynamic from "next/dynamic";
import { BackButton } from "@/components/ui/helper/backbutton";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/Icons";

const ReactMarkdown = dynamic(
  () => import("react-markdown").then((mod) => {
    const Component = mod.default as any;
    return ({ children, ...props }: any) => <Component {...props}>{children}</Component>;
  }),
  { ssr: false }
);
const ImageWithAspectRatio = dynamic(() => import("@/components/ImageWithAspectRatio"), {
  ssr: false,
});

export interface Model {
  id: string;
  name: string;
  description: string;
  modelType: string;
  type: "text" | "audio" | "image" | "video";
  organization: string;
  cost: number;
  commission: number;
  enablePrompt: boolean;
  imageinput: boolean;
  imageinputopt: boolean;
  provider: string;
  examples: { example: string; id: string; image?: string; mediaUrl?: string }[];
  settings: any;
  organizationImage?: string;
  markdownreadme?: string;
}

const TABS = [
  { id: "playground", label: "Playground", icon: <Play className="w-3.5 h-3.5" /> },
  { id: "examples", label: "Examples", icon: <BookOpen className="w-4 h-4" /> },
  // { id: "readme", label: "README", icon: <FileText className="w-4 h-4" /> },
  { id: "api", label: "API", icon: <Code className="w-4 h-4" /> },
];

const ImageModelDetails = () => {
  const [model, setModel] = useState<Model | null>(null);
  const [output, setOutput] = useState<string | undefined>();
  const [spinLoading, setSpinLoading] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const type = "image";
  const { slug } = useParams();
  const [base64Image, setBase64Image] = useState<string | null>(null);
  const [prompt, setPrompt] = React.useState("");
  const { user: checkUser, isLoadingUser: userLoading } = useUser();
  const [modelSettings, setModelSettings] = useState<Record<string, number | string>>({});
  const router = useRouter();
  const { openModal } = useAuthModal();
  const { requireAuth } = useAuthGuard();

  // UI state
  const [activeTab, setActiveTab] = useState("playground");
  const [inputView, setInputView] = useState<"form" | "json">("form");
  const [outputView, setOutputView] = useState<"preview" | "json">("preview");
  const [isSticky, setIsSticky] = useState(false);
  const tabsRef = useRef<HTMLDivElement>(null);
  const sectionRefs = {
    playground: useRef<HTMLDivElement>(null),
    examples: useRef<HTMLDivElement>(null),
    readme: useRef<HTMLDivElement>(null),
  };

  const setCoinBalance = useSetCoinBalance();
  const STORAGE_KEY_FORM = `generateImgForm_${slug}`;
  const isInitialized = useRef(false);
  const currentSlug = useRef(slug);
  const isLoadingData = useRef(false);

  // Sticky tab bar
  useEffect(() => {
    const handleScroll = () => {
      if (!tabsRef.current) return;
      const stickyOffset = 72;
      const currentScroll = window.scrollY;
      const tabsTop = tabsRef.current.getBoundingClientRect().top + currentScroll;
      setIsSticky(currentScroll >= tabsTop - stickyOffset);

      setActiveTab((prev) => {
        if (prev === "api") return prev;
        let currentSection = prev;
        const scrollPosition = window.scrollY + 250;

        TABS.forEach((tab) => {
          if (tab.id === "api") return;
          const element = document.getElementById(tab.id);
          if (element) {
            const top = element.getBoundingClientRect().top + window.scrollY;
            if (top <= scrollPosition) {
              currentSection = tab.id;
            }
          }
        });
        return currentSection;
      });
    };
    window.addEventListener("scroll", handleScroll);
    window.addEventListener("resize", handleScroll);
    handleScroll();
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  const scrollToSection = (id: string) => {
    if (id === "api") {
      setActiveTab("api");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (activeTab === "api") setActiveTab("playground");
    setTimeout(() => {
      const element = sectionRefs[id as keyof typeof sectionRefs]?.current;
      if (element) {
        const offset = 160;
        const bodyRect = document.body.getBoundingClientRect().top;
        const elementRect = element.getBoundingClientRect().top;
        window.scrollTo({ top: elementRect - bodyRect - offset, behavior: "smooth" });
      }
      setActiveTab(id);
    }, 10);
  };

  // Load from localStorage
  useEffect(() => {
    if (typeof window === "undefined" || !slug) return;
    if (currentSlug.current !== slug) {
      isInitialized.current = false;
      currentSlug.current = slug;
    }
    isLoadingData.current = true;
    const savedData = localStorage.getItem(STORAGE_KEY_FORM);
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        setPrompt(parsed.prompt || "");
        setModelSettings(parsed.modelSettings || {});
      } catch (error) {
        console.error("Failed to parse saved form data:", error);
      }
    }
    setTimeout(() => {
      isLoadingData.current = false;
      isInitialized.current = true;
    }, 0);
  }, [slug, STORAGE_KEY_FORM]);

  // Save to localStorage
  useEffect(() => {
    if (!isInitialized.current || isLoadingData.current || !slug) return;
    if (typeof window === "undefined") return;
    const dataToSave = { prompt, modelSettings };
    localStorage.setItem(STORAGE_KEY_FORM, JSON.stringify(dataToSave));
  }, [prompt, modelSettings, STORAGE_KEY_FORM, slug]);

  // Fetch model
  useEffect(() => {
    const fetchModel = async () => {
      setLoading(true);
      try {
        const data = await fetchModelBySlug(slug);
        setModel(data.data);
      } catch (error) {
        console.error("Error fetching model:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchModel();
  }, [slug, type]);

  const handleOnSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setOutput("");
    if (!requireAuth("signin")) return;
    const isImageRequired = model?.imageinput && !model?.imageinputopt;
    if (isImageRequired && !base64Image) {
      toast.error("Please upload an image to use this model.");
      return;
    }
    try {
      setSpinLoading(true);
      const formData = new FormData(e.currentTarget);
      const formObject = Object.fromEntries(formData.entries());
      const selectedFields = {
        image: formObject.image || base64Image,
        prompt: formObject.prompt || "",
      };
      const modelSettingsWithSeed = modelSettings
        ? {
          ...modelSettings,
          seed: modelSettings.seed ? parseInt(modelSettings.seed as string, 10) : undefined,
        }
        : model.settings.reduce((acc, setting) => {
          acc[setting.name] = setting.type === "integer" ? 0 : "";
          return acc;
        }, {} as Record<string, any>);

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/runModel/${model?.id}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ obj: selectedFields, settings: modelSettingsWithSeed, url: base64Image }),
          credentials: "include",
        }
      );
      if (!response.ok) {
        const errorData = await response.json();
        toast.error(errorData.message || "Generation failed");
        setSpinLoading(false);
        return;
      }

      const contentType = response.headers.get("content-type");
      let generationSuccess = false;

      if (contentType && contentType.includes("application/json")) {
        const responseData = await response.json();
        if (responseData.success) {
          let finalOutput = "";
          if (typeof responseData.data === 'string') finalOutput = responseData.data;
          else if (typeof responseData.output === 'string') finalOutput = responseData.output;
          else if (responseData.output?.result) finalOutput = responseData.output.result;
          else if (responseData.data?.result) finalOutput = responseData.data.result;
          else if (responseData.url) finalOutput = responseData.url;
          else finalOutput = JSON.stringify(responseData.output || responseData.data || "");

          setOutput(finalOutput);
          generationSuccess = true;
          setSpinLoading(false);
        } else {
          toast.error(responseData.message || responseData.error || "Generation failed");
          setSpinLoading(false);
          return;
        }
      } else {
        // Handle SSE response format
        const reader = response.body?.getReader();
        const decoder = new TextDecoder();
        let imageUrl = "";
        let usageData: any = {};
        let buffer = ""; // Buffer for incomplete SSE messages

        if (reader) {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value, { stream: true });
            buffer += chunk;

            // Split by newlines and process complete lines
            const lines = buffer.split('\n');
            // Keep the last potentially incomplete line in buffer
            buffer = lines.pop() || "";

            for (const line of lines) {
              if (line.startsWith('data: ')) {
                try {
                  const data = JSON.parse(line.slice(6));

                  if (data.type === 'preview') {
                    // INSTANT: Show preview image immediately
                    imageUrl = data.url;
                    usageData = data.usage || {};

                    // Display preview instantly - use URL directly
                    setOutput(imageUrl);
                    generationSuccess = true;
                    setSpinLoading(false);
                  }

                  if (data.type === 'error') {
                    toast.error(data.error || "Generation failed");
                    setSpinLoading(false);
                    return;
                  }
                } catch (e) {
                  // Ignore parse errors for incomplete chunks
                  console.log("[SSE] Parse error (incomplete chunk):", e);
                }
              }
            }
          }
        }

        if (!generationSuccess) {
          toast.error("Currently Model are not available, Please try after some time.");
          setSpinLoading(false);
          return;
        }
      }

      const purchaseResponse = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/purchaseGenerateText`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ modelId: model?.id }),
        }
      );
      const purchaseData = await purchaseResponse.json();
      if (purchaseData.status === "success" && model.cost > 0) toast.success("Credits have been deducted for this run");
      if (purchaseData.status === "success" && model.cost === 0) toast.success("Model run successfully");

      try {
        const storedToken = typeof window !== "undefined" ? localStorage.getItem("token") : null;
        const headers: Record<string, string> = { "Content-Type": "application/json" };
        if (storedToken) headers["Authorization"] = `Bearer ${storedToken}`;
        const userRes = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`,
          { credentials: "include", headers }
        );
        if (!userRes.ok) throw new Error("Failed to fetch updated user data");
        const data = await userRes.json();
        const userData = data.data || data.user || data;
        if (userData && typeof userData.coinBalance !== "undefined") setCoinBalance(userData.coinBalance);
      } catch (fetchError) {
        console.error("❌ Error fetching coin balance:", fetchError);
      }
      localStorage.removeItem(STORAGE_KEY_FORM);
    } catch (error) {
      setSpinLoading(false);
      if (error.response) toast.error("Failed to communicate with model. Please contact support.");
      else toast.error("An error occurred. Please try again.");
    } finally {
      setSpinLoading(false);
    }
  };

  const handleCopy = () => {
    if (output) {
      navigator.clipboard.writeText(output).then(
        () => toast.success("Output copied to clipboard"),
        () => toast.error("Failed to copy output")
      );
    }
  };

  const handleDownloadImage = async () => {
    if (output) {
      try {
        const response = await axios.get(output, { responseType: "blob" });
        const blob = new Blob([response.data], { type: response.headers["content-type"] || "image/png" });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        const format = modelSettings.output_format || "png";
        link.href = url;
        link.download = `output.${format}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      } catch (error) {
        toast.error("Download failed");
      }
    } else {
      toast.error("No output URL provided for download.");
    }
  };

  const handleShareImage = async () => {
    try {
      const response = await fetch(output);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      if (navigator.share) {
        try {
          const file = new File([blob], "shared-image.jpg", { type: blob.type });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({ files: [file], title: "Check this out!", text: "Here's the image I generated." });
            return;
          }
        } catch (shareError) {
          console.log("Web Share failed, trying clipboard");
        }
      }
      if (navigator.clipboard && navigator.clipboard.write) {
        try {
          await navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })]);
          toast.success("Image copied to clipboard!");
          return;
        } catch (clipboardError) {
          console.log("Clipboard copy failed");
        }
      }
      setTimeout(() => URL.revokeObjectURL(url), 100);
    } catch (error) {
      console.error("Sharing failed:", error);
    }
  };

  const handleSettingsChange = (updatedSettings: Record<string, number | string>) => {
    setModelSettings(updatedSettings);
  };

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  if (!model) return <p className="text-center text-muted-foreground py-20">No model found.</p>;

  const isFree = model.cost + model.commission === 0;

  return (
    <div className="min-h-screen bg-background text-foreground font-sans pt-[80px] md:pt-[100px] px-4 md:px-6">

      {/* ── MODEL HEADER ── */}
      <div className="mx-auto flex max-w-7xl flex-col items-start gap-0">
        <div className="mb-4 flex w-full justify-start">
          <BackButton className="!rounded-full !w-10 !h-10 !p-0 flex items-center justify-center !border !border-primary/30 !bg-background hover:!bg-secondary !text-foreground transition-all shadow-sm" />
        </div>

        <div className="flex w-full flex-col gap-4">
          <div className="flex w-full flex-col md:flex-row md:items-start justify-between gap-4">
            {/* Left: Icon + Title */}
            <div className="min-w-0 flex-1 flex items-start gap-4">
              <div className={`mt-1 flex h-12 w-12 shrink-0 items-center justify-center rounded-xl shadow-lg overflow-hidden ${model.organizationImage ? "bg-white p-1" : "bg-white/5 border border-white/10"}`}>
                {model.organizationImage ? (
                  <img src={model.organizationImage} alt={model.organization} className="h-full w-full object-contain rounded-lg" />
                ) : (
                  <Icons.logo className="h-6 w-6 text-primary fill-current" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[12px] text-muted-foreground font-medium capitalize mb-1">{model.organization || "replicate"}</p>
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <h1 className="text-2xl md:text-3xl font-black text-foreground tracking-tight leading-tight capitalize">{model.name}</h1>
                  <button onClick={() => { navigator.clipboard.writeText(model.name); toast.success("Copied!"); }} className="flex items-center justify-center rounded-lg p-1.5 text-muted-foreground hover:text-foreground transition-all">
                    <Copy className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex items-center gap-2 mb-3 flex-wrap">
                  <span className="inline-flex items-center gap-1 rounded-full border border-border bg-secondary px-3 py-0.5 text-[11px] font-semibold text-muted-foreground">Commercial use</span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-border bg-secondary px-3 py-0.5 text-[11px] font-semibold text-muted-foreground uppercase">{model.type}</span>
                </div>
              </div>
            </div>

            {/* Right: Action Buttons */}
            <div className="flex flex-row md:flex-col items-center justify-start md:items-end gap-3 shrink-0 mt-2 md:mt-0">
              <Button variant="outline" className="px-5 py-2 text-[12px] rounded-xl hover:scale-105 transition-all duration-300">
                <Zap className="mr-2 h-4 w-4" /> Run with API
              </Button>
              <Button onClick={() => { navigator.clipboard.writeText(window.location.href); toast.success("Link Copied!"); }} variant="gradient" className="flex items-center justify-center gap-2 px-5 py-2 text-[12px] rounded-xl hover:scale-105 transition-all duration-200">
                <Copy className="mr-1 h-4 w-4" /> Copy page <ChevronDown className="h-4 w-4 opacity-60" />
              </Button>
            </div>
          </div>

          {/* Description and Pricing (Full width below logo) */}
          <div className="w-full">
            <p className="max-w-3xl text-[14px] leading-relaxed text-muted-foreground font-medium first-letter:uppercase">{model.description}</p>
            <div className="mt-3 flex items-center gap-2">
              <img src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="coin" className="w-4 h-4 object-contain" />
              <p className="text-[12px] text-muted-foreground font-medium">
                Pricing: <span className="text-foreground font-semibold">{isFree ? "Free" : `${model.cost} credits`}</span> per generation
              </p>
            </div>
          </div>
        </div>

        {/* Model Controls Row */}
        <div className="flex flex-col xl:flex-row items-start xl:items-center gap-6 w-full mt-6 mb-6">
          <div className="flex flex-row items-center gap-4">
            <span className="text-muted-foreground font-bold uppercase tracking-[0.2em] whitespace-nowrap text-[11px]">Model Type</span>
            <div className="flex flex-row items-center gap-3 flex-wrap">
              <Button variant="gradient" className="px-6 py-2 text-[12px] rounded-xl hover:scale-105 transition-all duration-200 cursor-default">
                Text To {model.type.charAt(0).toUpperCase() + model.type.slice(1)}
              </Button>
            </div>
          </div>
          <div className="flex items-center gap-3 px-5 py-2.5 bg-card rounded-2xl border border-border shadow-sm">
            <img src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="coin" className="w-4 h-4 object-contain" />
            <p className="text-[12px] font-semibold text-muted-foreground">
              Usage: <span className="text-foreground">{isFree ? "Free" : `${model.cost} credits`}</span> per generation
            </p>
          </div>
        </div>
      </div>

      {/* ── STICKY TABS BAR ── */}
      <div ref={tabsRef} className="h-[52px] mb-10">
        <div className={`${isSticky ? "fixed top-[58px] sm:top-[71px] lg:w-[calc(100%-17rem)] w-full" : "relative"} z-[49] bg-background/90 backdrop-blur-md border-y border-border shadow-sm transition-all duration-300`}>
          <div className="max-w-7xl mx-auto px-4 md:px-6">
            <div className="flex overflow-x-auto no-scrollbar gap-2 py-2.5">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  onClick={() => scrollToSection(t.id)}
                  className={`relative px-5 py-2 rounded-full text-[13px] font-semibold transition-all duration-200 whitespace-nowrap flex items-center gap-2 ${activeTab === t.id ? "bg-secondary text-secondary-foreground border border-border shadow-sm" : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"}`}
                >
                  <span>{t.icon}</span>
                  <span>{t.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── MAIN CONTENT ── */}
      <main className="max-w-7xl mx-auto  space-y-24">
        {activeTab === "api" ? (

          /* ── API DOCUMENTATION ── */
          <div className="flex flex-col lg:flex-row gap-12 animate-in fade-in slide-in-from-bottom-5 duration-700">
            <aside className="lg:w-72 shrink-0 space-y-10">
              <div>
                <div className="flex items-center gap-3 mb-5 text-primary">
                  <Code className="w-5 h-5" />
                  <span className="text-[10px] font-black uppercase tracking-[0.3em]">API ENDPOINTS</span>
                </div>
                <div className="space-y-3">
                  <Button variant="gradient" className="w-full flex items-center justify-between px-5 py-3 text-[12px] rounded-xl">
                    <div className="flex items-center gap-3"><Zap className="w-4 h-4" /><span>Create Task</span></div>
                    <span className="text-[8px] font-black opacity-60">POST</span>
                  </Button>
                </div>
              </div>
              <div className="pt-6 border-t border-border">
                <div className="flex items-center gap-3 mb-4 text-muted-foreground">
                  <span className="text-[10px] font-black uppercase tracking-[0.3em]">AUTHENTICATION</span>
                </div>
                <p className="text-[11px] text-muted-foreground mb-4 leading-relaxed">All APIs require authentication via Bearer Token.</p>
                <div className="p-4 rounded-xl bg-card border border-border font-mono">
                  <p className="text-[9px] text-muted-foreground uppercase mb-2">Authorization: Bearer</p>
                  <p className="text-[11px] text-primary font-bold">YOUR_API_KEY</p>
                </div>
              </div>
            </aside>

            <div className="flex-1 space-y-10">
              <div>
                <div className="flex flex-wrap items-center gap-4 mb-6">
                  <div className="px-3 py-1 bg-green-500/10 border border-green-500/20 rounded-md">
                    <span className="text-[10px] font-black text-green-500 uppercase tracking-widest">POST</span>
                  </div>
                  <div className="flex-1 h-[48px] bg-card rounded-xl border border-border flex items-center px-4 justify-between group hover:border-primary/30 transition-all">
                    <code className="text-muted-foreground text-sm font-mono truncate">{`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL || "https://api.rentprompts.com"}/api/v1/jobs/createTask`}</code>
                    <button onClick={() => { navigator.clipboard.writeText(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/v1/jobs/createTask`); toast.success("Copied!"); }} className="p-2 opacity-0 group-hover:opacity-100 transition-all hover:text-primary">
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <h2 className="text-3xl font-black text-foreground tracking-tight mb-3">Create Task</h2>
                <p className="text-muted-foreground text-base">Submit a new generation request to the processing queue.</p>
              </div>

              <div className="rounded-2xl border border-border overflow-hidden shadow-xl">
                <div className="bg-card px-6 py-4 border-b border-border flex items-center gap-3">
                  <Code className="w-4 h-4 text-muted-foreground" />
                  <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">REQUEST BODY</span>
                </div>
                <div className="p-6 bg-background font-mono text-sm text-primary/80 leading-8">
                  <pre>{`{
  "model": "string",
  "callbackUrl": "string (optional)",
  "input": {
    // Model-specific parameters
  }
}`}</pre>
                </div>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-border shadow-xl">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-card border-b border-border">
                      <th className="px-6 py-4 text-[10px] font-black text-muted-foreground uppercase tracking-widest">PARAMETER</th>
                      <th className="px-6 py-4 text-[10px] font-black text-muted-foreground uppercase tracking-widest">TYPE</th>
                      <th className="px-6 py-4 text-[10px] font-black text-muted-foreground uppercase tracking-widest">DESCRIPTION</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { param: "model", type: "string", desc: "The unique identifier of the AI model.", required: true },
                      { param: "callBackUrl", type: "string", desc: "Webhook URL to receive results.", required: false },
                      { param: "input", type: "object", desc: "Config object for the model (prompt, image, steps, aspect ratio).", required: false },
                    ].map((row) => (
                      <tr key={row.param} className="border-b border-border last:border-0 hover:bg-secondary/20 transition-all">
                        <td className="px-6 py-5 font-mono text-sm text-primary font-bold">{row.param}</td>
                        <td className="px-6 py-5"><span className="px-2 py-1 bg-card rounded-md text-[11px] font-bold text-muted-foreground border border-border uppercase">{row.type}</span></td>
                        <td className="px-6 py-5 text-muted-foreground text-sm">{row.desc}{row.required && <span className="text-red-500/80 font-bold text-[10px] ml-1">REQUIRED</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

        ) : (
          <>
            {/* ── PLAYGROUND ── */}
            <section id="playground" ref={sectionRefs.playground} className="scroll-mt-40">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6 lg:items-stretch items-start">

                {/* ── INPUT CARD ── */}
                <div className="card-border-enhanced rounded-lg p-3 md:p-6 shadow-xl bg-card flex flex-col">
                  {/* Header */}
                  <div className="flex items-center justify-between mb-4 md:mb-5">
                    <span className="text-lg md:text-xl font-bold text-foreground">Input</span>
                    <div className="flex bg-secondary border border-border p-1 rounded-xl">
                      <button onClick={() => setInputView("form")} className={`px-3 py-1 text-[11px] font-bold rounded-lg transition-all ${inputView === "form" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>Form</button>
                      <button onClick={() => setInputView("json")} className={`px-3 py-1 text-[11px] font-bold rounded-lg transition-all ${inputView === "json" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>JSON</button>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="flex-1">
                    {inputView === "form" ? (
                      <form className="space-y-4" id="pg-form" onSubmit={handleOnSubmit}>

                        {/* Prompt field */}
                        {model.enablePrompt && (
                          <div className="space-y-1.5">
                            <label className="text-[15px] md:text-base font-bold text-secondary-foreground block">
                              Enter Prompt: <span className="text-red-500">*</span>
                            </label>
                            <Textarea
                              name="prompt" id="prompt"
                              className="w-full bg-background border-border rounded-xl p-3 text-[13px] min-h-[100px] lg:min-h-[120px] text-foreground placeholder:text-muted-foreground focus:border-primary/50 transition-all resize-none leading-relaxed"
                              placeholder="Type your prompt here..."
                              required value={prompt} onChange={(e) => setPrompt(e.target.value)}
                            />
                          </div>
                        )}

                        {/* Image upload */}
                        {(model.imageinput || model.imageinputopt) && (
                          <div className="space-y-1.5">
                            {base64Image && (
                              <div className="flex justify-end">
                                <button type="button" onClick={() => setBase64Image(null)} className="text-[11px] font-medium text-red-500/70 hover:text-red-500 transition-colors">Remove</button>
                              </div>
                            )}
                            <ImageUploader model={model} setBase64Image={setBase64Image} base64Image={base64Image} />
                          </div>
                        )}

                        {/* Advanced settings */}
                        {model?.settings?.length > 0 && (
                          <div className="pt-3 border-t border-border mt-2">
                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-3">Advanced Settings</p>
                            <ModelSettings settings={modelSettings} model={model} onSettingsChange={handleSettingsChange} showAdvancedSettings={true} />
                          </div>
                        )}

                        {!model.enablePrompt && !model.imageinput && !model.imageinputopt && model?.settings?.length === 0 && (
                          <p className="text-[12px] text-muted-foreground/60 italic">This model does not require any input.</p>
                        )}
                      </form>
                    ) : (
                      <div className="bg-background rounded-xl p-4 border border-border font-mono text-[11px] text-primary/80 leading-relaxed overflow-auto max-h-[360px]">
                        <pre>{JSON.stringify({ prompt, base64Image: base64Image ? "[base64 data]" : null, settings: modelSettings }, null, 2)}</pre>
                      </div>
                    )}
                  </div>

                  {/* Footer */}
                  <div className="mt-5 pt-4 border-t border-border flex gap-2 justify-end">
                    <Button type="button" onClick={() => { setPrompt(""); setBase64Image(null); setModelSettings({}); }} variant="outline" className="px-4 py-2 text-[11px] rounded-xl hover:scale-105 transition-all">RESET</Button>
                    <Button form="pg-form" type="submit" disabled={spinLoading || userLoading} variant="gradient" className="flex items-center gap-2 px-4 py-2 text-[11px] rounded-xl hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100">
                      {spinLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3 h-3 fill-current" />}
                      {userLoading ? "Loading..." : spinLoading ? "Generating..." : "RUN"}
                    </Button>
                  </div>
                </div>

                {/* ── OUTPUT CARD ── */}
                <div className="card-border-enhanced rounded-lg p-3 md:p-6 shadow-xl bg-card flex flex-col">
                  {/* Header */}
                  <div className="flex items-center justify-between mb-4 md:mb-5">
                    <div className="flex items-center gap-2">
                      <span className="text-lg md:text-xl font-bold text-foreground">Output</span>
                      <span className="px-2 py-0.5 rounded-md text-primary text-[10px] font-bold bg-primary/10 border border-primary/20 uppercase">IMAGE</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {output && (
                        <MediaActionsDropdown output={output} mediaType="image" sourceType="model" modelName={model?.name} onDownload={handleDownloadImage} onShare={handleShareImage} />
                      )}
                      <div className="flex bg-secondary border border-border p-1 rounded-xl">
                        <button onClick={() => setOutputView("preview")} className={`px-3 py-1 text-[11px] font-bold rounded-lg transition-all ${outputView === "preview" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>Preview</button>
                        <button onClick={() => setOutputView("json")} className={`px-3 py-1 text-[11px] font-bold rounded-lg transition-all ${outputView === "json" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>JSON</button>
                      </div>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="flex-1 flex flex-col">
                    {outputView === "preview" ? (
                      output ? (
                        <div className="relative w-full flex-1 flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-500 rounded-xl">
                          <ImageWithAspectRatio imageSrc={output} />
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center gap-3 py-10 lg:py-16 text-center h-full">
                          <Sparkles className={`w-10 h-10 transition-all duration-1000 ${spinLoading ? "animate-spin text-primary" : "text-foreground/20"}`} />
                          <div>
                            <p className="text-[14px] font-semibold text-foreground/60">
                              {spinLoading ? "Generating image (this may take a while)..." : "Output will be displayed here"}
                            </p>
                            {!spinLoading && (
                              <p className="text-[12px] text-muted-foreground/50 mt-1 max-w-[260px] mx-auto">
                                Fill in the inputs on the left and hit RUN to preview the results.
                              </p>
                            )}
                          </div>
                        </div>
                      )
                    ) : (
                      <div className="bg-background rounded-xl p-4 border border-border font-mono text-[11px] text-primary/80 leading-relaxed overflow-auto max-h-[360px]">
                        <pre>{JSON.stringify({ url: output || null, timestamp: new Date().toISOString() }, null, 2)}</pre>
                      </div>
                    )}
                  </div>
                </div>

              </div>
            </section>


            {/* ── EXAMPLES ── */}
            <section id="examples" ref={sectionRefs.examples} className="scroll-mt-48">
              <div className="bg-card rounded-2xl border border-border shadow-xl overflow-hidden">
                <div className="p-6 md:p-8 border-b border-border">
                  <h3 className="text-xl font-bold text-foreground">Examples</h3>
                  <p className="text-muted-foreground text-[13px] mt-1 font-medium">Explore different use cases and parameter configurations</p>
                </div>
                <div className="p-6 md:p-8">
                  {model.examples?.length > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                      {model.examples.map((ex: any, idx: number) => (
                        <div
                          key={ex.id || idx}
                          onClick={() => { setPrompt(ex.example); scrollToSection("playground"); toast.success("Prompt loaded!"); }}
                          className="group relative aspect-square rounded-xl overflow-hidden border border-border bg-background cursor-pointer hover:border-primary/50 transition-all duration-300 active:scale-95 shadow-md"
                        >
                          {ex.image || ex.mediaUrl ? (
                            <img src={ex.image || ex.mediaUrl} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="example" />
                          ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-gradient-to-br from-card to-background">
                              <BookOpen className="w-6 h-6 text-muted-foreground/30 mb-2" />
                              <p className="text-[10px] text-muted-foreground/50 text-center line-clamp-3 font-medium px-2 italic">&quot;{ex.example}&quot;</p>
                            </div>
                          )}
                          <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-sm px-2 py-0.5 rounded text-[8px] font-black text-white uppercase tracking-wider">{model.type}</div>
                          <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-20 border border-dashed border-border rounded-2xl">
                      <p className="text-muted-foreground/40 text-[11px] uppercase font-black tracking-[0.5em]">No examples yet...</p>
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* ── README ── */}
            {/* <section id="readme" ref={sectionRefs.readme} className="scroll-mt-48">
              <div className="mb-8">
                <span className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground mb-2 block">DOCUMENTATION</span>
                <h2 className="text-3xl font-bold text-foreground tracking-tight">Product Guide</h2>
              </div>

              <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-xl hover:border-primary/20 transition-all duration-700">
                <div className="grid grid-cols-1 lg:grid-cols-2">
                  <div className="p-8 md:p-12 flex flex-col justify-center gap-8">
                    <div className="space-y-5">
                      <h3 className="text-3xl md:text-4xl font-black text-foreground leading-[1.1] tracking-tight capitalize">
                        {model.name} <br />
                        <span className="text-primary">AI {model.type.charAt(0).toUpperCase() + model.type.slice(1)} Model</span>
                      </h3>
                      <p className="text-muted-foreground text-[15px] leading-relaxed max-w-md font-medium first-letter:uppercase">{model.description}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="inline-flex items-center gap-1 rounded-full border border-primary/20 bg-primary/5 px-3 py-0.5 text-[11px] font-semibold text-muted-foreground">Commercial use</span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-border bg-secondary px-3 py-0.5 text-[11px] font-semibold text-muted-foreground uppercase">{model.provider}</span>
                    </div>
                  </div>
                  <div className="relative min-h-[280px] lg:min-h-full overflow-hidden group">
                    <img
                      src={model?.examples?.[0]?.image || model?.examples?.[0]?.mediaUrl || "https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?q=80&w=1010&auto=format&fit=crop"}
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-[8000ms]"
                      alt="guide"
                    />
                    <div className="absolute inset-0 bg-gradient-to-l from-card/10 to-card/70" />
                    <div className="absolute bottom-6 left-6 right-6 p-5 rounded-xl bg-white/5 backdrop-blur-xl border border-white/10 shadow-xl">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center border border-primary/30">
                          <Sparkles className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <h4 className="text-[13px] font-bold text-white capitalize">{model.name} Pro API</h4>
                          <p className="text-[11px] text-white/50 font-medium">Engineered for production workflows</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {model.markdownreadme && (
                <div className="mt-10 p-8 md:p-12 bg-card rounded-2xl border border-border">
                  <div className="prose prose-invert max-w-none prose-headings:text-foreground prose-strong:text-foreground prose-a:text-primary">
                    <ReactMarkdown>{model.markdownreadme}</ReactMarkdown>
                  </div>
                </div>
              )}
            </section> */}

            {/* ── CAPABILITIES ── */}
            {/* <section className="scroll-mt-48">
              <div className="flex items-center justify-between mb-12 px-4 md:px-0">
                <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-border" />
                <span className="px-10 text-[10px] font-black uppercase tracking-[0.5em] text-muted-foreground/50 leading-none">CORE CAPABILITIES</span>
                <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-border" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { icon: <Share2 className="w-5 h-5" />, title: "Vector Art", description: "Industry-leading SVG output with precise node control for infinite scalability." },
                  { icon: <Maximize2 className="w-5 h-5" />, title: "High-res Raster", description: "Hyper-realistic textures and neural upscaling reaching up to 8K resolution." },
                  { icon: <Sparkles className="w-5 h-5" />, title: "Consistent Sets", description: "Generate entire icon families with strictly unified visual weight." },
                  { icon: <RefreshCw className="w-5 h-5" />, title: "Latent Reframing", description: "Intelligently expand aspect ratios without losing semantic detail." },
                ].map((cap, i) => (
                  <div key={i} className="group p-8 rounded-2xl bg-card border border-border hover:border-primary/20 transition-all duration-500 hover:shadow-2xl hover:-translate-y-1">
                    <div className="w-12 h-12 rounded-2xl bg-secondary border border-border flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all duration-500 mb-8 shadow-xl">
                      {cap.icon}
                    </div>
                    <h4 className="text-[17px] font-bold text-foreground mb-4 tracking-tight">{cap.title}</h4>
                    <p className="text-[14px] text-muted-foreground font-medium leading-[1.6] group-hover:text-foreground/70 transition-colors">{cap.description}</p>
                  </div>
                ))}
              </div>
            </section> */}
          </>
        )}
      </main>
    </div>
  );
};

export default ImageModelDetails;
