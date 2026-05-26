"use client";

import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import { toast } from "sonner";
import {
  Copy, Zap, Sparkles, Play, BookOpen, FileText, Code,
  Download, RefreshCw, ChevronDown, Share2, Maximize2, Headphones, Activity, ActivityIcon,
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import ModelSettings from "@/components/ModelSettings";
import { Textarea } from "@/components/ui/textarea";
import { useSetCoinBalance } from "@/lib/userStore";
import { MediaActionsDropdown } from "@/components/ui/MediaActionsDropdown";
import { useAuthModal } from "@/components/Auth/AuthModal";
import { useAuthGuard } from "@/app/hooks/use-auth-guard";
import { fetchModelBySlug } from "@/services/models/modelServices";
import { useUser } from "@/app/context/UserContext";
import { BackButton } from "@/components/ui/helper/backbutton";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/Icons";

export interface Model {
  settings: any;
  id: string;
  name: string;
  description: string;
  modelType: string;
  type: string;
  organization: string;
  cost: number;
  commission: number;
  enablePrompt: boolean;
  imageinput: boolean;
  imageinputopt: boolean;
  provider: string;
  examples: { example: string; id: string; mediaUrl?: string }[];
  replicatetextsettings: string[];
  organizationImage?: string;
  markdownreadme?: string;
}

const TABS = [
  { id: "playground", label: "Playground", icon: <Play className="w-3.5 h-3.5" /> },
  { id: "examples", label: "Examples", icon: <BookOpen className="w-4 h-4" /> },
  // { id: "readme", label: "README", icon: <FileText className="w-4 h-4" /> },
  { id: "api", label: "API", icon: <Code className="w-4 h-4" /> },
];

const AudioModelDetails = () => {
  const [model, setModel] = useState<Model | null>(null);
  const [output, setOutput] = useState<string | undefined>();
  const [spinLoading, setSpinLoading] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const type = "audio";
  const { slug } = useParams();
  const [prompt, setPrompt] = React.useState("");
  const { user: ctxUser, isLoadingUser: userLoading } = useUser();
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
  const STORAGE_KEY_FORM = `generateAudioForm_${slug}`;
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

  const getInitialSettings = (settings) => {
    const initialSettings = {};
    for (const [key, group] of Object.entries(settings)) {
      const firstKey = Object.keys(group)[0];
      initialSettings[key] = group[firstKey];
    }
    return initialSettings;
  };

  // Fetch model
  useEffect(() => {
    if (!slug) return;
    const fetchModel = async () => {
      setLoading(true);
      try {
        const data = await fetchModelBySlug(slug);
        setModel(data.data);
        const initialSettings = getInitialSettings(data.data.settings.ModelAudioFalSettings);
        setModelSettings(initialSettings);
      } catch (error) {
        console.error("Error fetching model:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchModel();
  }, [slug, type]);

  const pollForAudio = async (predictionId: string): Promise<string | null> => {
    const pollInterval = 2000;
    const maxAttempts = 150; // 5 minutes max

    for (let i = 0; i < maxAttempts; i++) {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/checkModelStatus/${predictionId}`,
          { headers: { 'Content-Type': 'application/json' } }
        );

        if (!response.ok) return null;

        const data = await response.json();

        if (data.status === 'succeeded' && data.output) {
          if (typeof data.output === 'string') return data.output;
          if (Array.isArray(data.output) && data.output.length > 0) return data.output[0];
          if (data.output.audio) return data.output.audio;
          if (data.output.file) return data.output.file;
        } else if (data.status === 'failed' || data.status === 'canceled') {
          return null;
        }
      } catch (error) {
        console.error("Polling error:", error);
      }

      await new Promise(resolve => setTimeout(resolve, pollInterval));
    }
    return null;
  };

  const handleOnSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setOutput("");

    if (!requireAuth("signin")) return;

    try {
      setSpinLoading(true);

      const formData = new FormData(e.currentTarget);
      const formObject = Object.fromEntries(formData.entries());
      const selectedFields = { prompt: formObject.prompt || "" };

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
          body: JSON.stringify({ obj: selectedFields, settings: modelSettingsWithSeed }),
          credentials: "include",
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        toast.error(errorData.message || "Generation failed");
        return;
      }

      const contentType = response.headers.get("content-type");
      let audioUrl = "";

      if (contentType && contentType.includes("application/json")) {
        const json = await response.json();

        if (json.async && json.predictionId) {
          const polledUrl = await pollForAudio(json.predictionId);
          if (!polledUrl) {
            setSpinLoading(false);
            toast.error("Audio generation failed or timed out.");
            return;
          }
          audioUrl = polledUrl;
        } else if (json.url) {
          audioUrl = json.url;
        } else {
          setSpinLoading(false);
          toast.error("Failed to parse response.");
          return;
        }
      } else {
        const reader = response.body?.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        if (reader) {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value, { stream: true });
            buffer += chunk;
            const lines = buffer.split('\n');
            buffer = lines.pop() || "";

            for (const line of lines) {
              if (line.startsWith('data: ')) {
                try {
                  const data = JSON.parse(line.slice(6));
                  if (data.type === 'preview') {
                    audioUrl = data.url;
                  }
                  if (data.type === 'error') {
                    toast.error(data.error || "Generation failed");
                    setSpinLoading(false);
                    return;
                  }
                } catch (e) {
                  // Ignore
                }
              }
            }
          }
        }
      }

      if (!audioUrl) {
        toast.error("No audio returned from model.");
        return;
      }

      setOutput(audioUrl);
      setSpinLoading(false);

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

      if (purchaseData.status === "success" && model.cost > 0) {
        toast.success("Credits have been deducted for this run");
      }
      if (purchaseData.status === "success" && model.cost === 0) {
        toast.success("Model run successfully");
      }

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
        if (userData && typeof userData.coinBalance !== "undefined") {
          setCoinBalance(userData.coinBalance);
        }
      } catch (fetchError) {
        console.error("Error fetching coin balance:", fetchError);
      }
      localStorage.removeItem(STORAGE_KEY_FORM);

    } catch (error) {
      setSpinLoading(false);
      if (error.response) {
        toast.error("Failed to communicate with model. Please contact support.");
      } else {
        toast.error("An error occurred. Please try again.");
      }
    } finally {
      setSpinLoading(false);
    }
  };

  const handleDownloadAudio = async () => {
    if (output) {
      try {
        const response = await axios.get(output, { responseType: "blob" });
        const blob = new Blob([response.data], { type: response.headers["content-type"] || "audio/wav" });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        const format = output.split(".").pop() || "wav";
        link.href = url;
        link.download = `audio-output.${format}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      } catch (error) {
        toast.error("Download failed");
      }
    }
  };

  const handleShareAudio = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: "Check this out!", text: "Here's the audio I generated.", url: output });
        return;
      }
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(output);
        toast.success("Audio URL copied to clipboard!");
      }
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
                  <span className="inline-flex items-center gap-1 rounded-full border border-primary/20 bg-primary/5 px-3 py-0.5 text-[11px] font-semibold text-muted-foreground">Commercial use</span>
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

        <div className="flex flex-col xl:flex-row items-start xl:items-center gap-6 w-full mt-6 mb-6">
          <div className="flex flex-row items-center gap-4">
            <span className="text-muted-foreground font-bold uppercase tracking-[0.2em] whitespace-nowrap text-[11px]">Model Type</span>
            <div className="flex flex-row items-center gap-3 flex-wrap">
              <Button variant="gradient" className="px-6 py-2 text-[12px] rounded-xl hover:scale-105 transition-all duration-200">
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
          <div className="flex flex-col lg:flex-row gap-12 animate-in fade-in slide-in-from-bottom-5 duration-700">
            {/* Same API Documentation as Image */}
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
            </div>
          </div>
        ) : (
          <>
            {/* ── PLAYGROUND ── */}
            <section id="playground" ref={sectionRefs.playground} className="scroll-mt-40">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6 lg:items-stretch items-start">

                {/* INPUT CARD */}
                <div className="card-border-enhanced rounded-lg p-3 md:p-6 shadow-xl bg-card flex flex-col">
                  <div className="flex items-center justify-between mb-4 md:mb-5">
                    <span className="text-lg md:text-xl font-bold text-foreground">Input</span>
                    <div className="flex bg-secondary border border-border p-1 rounded-xl">
                      <button onClick={() => setInputView("form")} className={`px-3 py-1 text-[11px] font-bold rounded-lg transition-all ${inputView === "form" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>Form</button>
                      <button onClick={() => setInputView("json")} className={`px-3 py-1 text-[11px] font-bold rounded-lg transition-all ${inputView === "json" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>JSON</button>
                    </div>
                  </div>
                  <div className="flex-1">
                    {inputView === "form" ? (
                      <form className="space-y-4" id="pg-form" onSubmit={handleOnSubmit}>
                        <div className="space-y-1.5">
                          <label className="text-[15px] md:text-base font-bold text-secondary-foreground block">Enter Prompt: <span className="text-red-500">*</span></label>
                          <Textarea
                            name="prompt" id="prompt"
                            className="w-full bg-background border-border rounded-xl p-3 text-[13px] min-h-[100px] lg:min-h-[120px] text-foreground placeholder:text-muted-foreground focus:border-primary/50 transition-all resize-none leading-relaxed"
                            placeholder="Describe the audio you want to generate..."
                            required value={prompt} onChange={(e) => setPrompt(e.target.value)}
                          />
                        </div>
                        {model?.settings?.length > 0 && (
                          <div className="pt-3 border-t border-border mt-2">
                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-3">Advanced Settings</p>
                            <ModelSettings settings={modelSettings} model={model} onSettingsChange={handleSettingsChange} showAdvancedSettings={true} />
                          </div>
                        )}
                      </form>
                    ) : (
                      <div className="bg-background rounded-xl p-4 border border-border font-mono text-[11px] text-primary/80 leading-relaxed overflow-auto max-h-[360px]">
                        <pre>{JSON.stringify({ prompt, settings: modelSettings }, null, 2)}</pre>
                      </div>
                    )}
                  </div>
                  <div className="mt-5 pt-4 border-t border-border flex gap-2 justify-end">
                    <Button type="button" onClick={() => { setPrompt(""); setModelSettings({}); }} variant="outline" className="px-4 py-2 text-[11px] rounded-xl hover:scale-105 transition-all">RESET</Button>
                    <Button form="pg-form" type="submit" disabled={spinLoading || userLoading} variant="gradient" className="flex items-center gap-2 px-4 py-2 text-[11px] rounded-xl hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                      {spinLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3 h-3 fill-current" />}
                      {userLoading ? "Loading..." : spinLoading ? "Generating..." : "RUN"}
                    </Button>
                  </div>
                </div>

                {/* OUTPUT CARD */}
                <div className="card-border-enhanced rounded-lg p-3 md:p-6 shadow-xl bg-card flex flex-col">
                  <div className="flex items-center justify-between mb-4 md:mb-5">
                    <div className="flex items-center gap-2">
                      <span className="text-lg md:text-xl font-bold text-foreground">Output</span>
                      <span className="px-2 py-0.5 rounded-md text-primary text-[10px] font-bold bg-primary/10 border border-primary/20 uppercase">AUDIO</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {output && (
                        <MediaActionsDropdown output={output} mediaType="audio" sourceType="model" modelName={model?.name} onDownload={handleDownloadAudio} onShare={handleShareAudio} />
                      )}
                      <div className="flex bg-secondary border border-border p-1 rounded-xl">
                        <button onClick={() => setOutputView("preview")} className={`px-3 py-1 text-[11px] font-bold rounded-lg transition-all ${outputView === "preview" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>Preview</button>
                        <button onClick={() => setOutputView("json")} className={`px-3 py-1 text-[11px] font-bold rounded-lg transition-all ${outputView === "json" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>JSON</button>
                      </div>
                    </div>
                  </div>
                  <div className="flex-1 flex flex-col">
                    {outputView === "preview" ? (
                      output ? (
                        <div className="flex flex-col items-center gap-5 animate-in fade-in zoom-in-95 duration-500">
                          <div className="w-16 h-16 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
                            <Headphones className="w-7 h-7 text-primary" />
                          </div>
                          <audio controls className="w-full max-w-md" src={output}>
                            Your browser does not support the audio element.
                          </audio>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center gap-3 py-10 lg:py-16 text-center h-full">
                          <ActivityIcon className={`w-10 h-10 transition-all duration-1000 ${spinLoading ? "animate-pulse text-primary" : "text-foreground/20"}`} />
                          <div>
                            <p className="text-[14px] font-semibold text-foreground/60">
                              {spinLoading ? "Generating audio (this may take a while)..." : "Output will be displayed here"}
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
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {model.examples.map((ex: any, idx: number) => (
                        <div
                          key={ex.id || idx}
                          onClick={() => { setPrompt(ex.example); scrollToSection("playground"); toast.success("Prompt loaded!"); }}
                          className="group relative rounded-xl overflow-hidden border border-border bg-background cursor-pointer hover:border-primary/50 transition-all duration-300 active:scale-95 shadow-md p-6 flex flex-col justify-between min-h-[160px]"
                        >
                          <Headphones className="w-6 h-6 text-primary/40 mb-4 group-hover:text-primary transition-colors" />
                          <p className="text-[12px] text-muted-foreground group-hover:text-foreground line-clamp-4 font-medium italic transition-colors">
                            &quot;{ex.example}&quot;
                          </p>
                          <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                              <Play className="w-3 h-3 text-primary ml-0.5" />
                            </div>
                          </div>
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
          </>
        )}
      </main>
    </div>
  );
};

export default AudioModelDetails;
