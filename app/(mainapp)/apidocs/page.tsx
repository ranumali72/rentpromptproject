"use client";

import React, { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Check, Copy, Loader2 } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { toast } from "sonner";
import Loader from "@/components/Loader";
import { CodeBlock, dracula } from "react-code-blocks";
import { useUser } from "@/app/context/UserContext";

// ─── Types ────────────────────────────────────────────────────────────────────
interface ApiModel {
  id: string;
  name: string;
  type: string; // "text" | "image" | "video" | "audio" | "vision"
  description: string;
  cost: number;
  inputTokenRate?: number;
  outputTokenRate?: number;
  baseImageRate?: number;
  costPerSecond?: number;
  mediaCapabilities?: {
    image?: { acceptsInput?: boolean; optional?: boolean };
    video?: { acceptsInput?: boolean; optional?: boolean };
    audio?: { acceptsInput?: boolean; optional?: boolean };
  };
  commision?: number;
  commissionapplicable?: boolean;
}

// ─── Constants ────────────────────────────────────────────────────────────────
const MODEL_FILTER_TABS = [
  { value: "all", label: "All" },
  { value: "text", label: "Text" },
  { value: "image", label: "Image" },
  { value: "video", label: "Video" },
  { value: "audio", label: "Audio" },
];

/** Human-readable label that maps backend `type` value → display string */
const TYPE_LABEL: Record<string, string> = {
  text: "Text Model",
  image: "Image Model",
  video: "Video Model",
  audio: "Audio Model",
  vision: "Vision Model",
};

/**
 * Truncates a string to a specified number of words, adding an ellipsis if truncated.
 */
function truncateWords(text: string, maxWords: number): string {
  if (!text) return "";
  const words = text.trim().split(/\s+/);
  if (words.length <= maxWords) return text;
  return words.slice(0, maxWords).join(" ") + "...";
}

/**
 * Returns a concise cost unit string based on model type.
 * Prefers the more specific token/image/second rate when available.
 */
function getCostUnit(model: ApiModel): string {
  if (model.type === "text" || model.type === "vision") {
    return model.inputTokenRate ? "/ 1k tokens" : "/ 1k tokens";
  }
  if (model.type === "image") return "per image";
  if (model.type === "video" || model.type === "audio") {
    return model.costPerSecond ? "per second" : "per generation";
  }
  return "";
}

// ─── Code Examples ────────────────────────────────────────────────────────────
const codeExamples = {
  python: {
    label: "Python",
    language: "python",
    code: `import requests
import json

url = "${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL || "https://payload.rentprompts.com"}/api/v1/run"
api_key = "YOUR_API_KEY_HERE"

# Example: Chat with GPT-4o
payload = {
    "model": "gpt-4o",
    "prompt": "Write a short poem about coding.",
    "settings": {
        "temperature": 0.7,
        "max_tokens": 100
    }
}

headers = {
    "Content-Type": "application/json",
    "Authorization": f"users API-Key {api_key}"
}

response = requests.post(url, headers=headers, json=payload)
print(response.json())`,
  },
  javascript: {
    label: "JavaScript",
    language: "javascript",
    code: `const url = "${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL || "https://payload.rentprompts.com"}/api/v1/run";
const apiKey = "YOUR_API_KEY_HERE";

async function runAI() {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": \`users API-Key \${apiKey}\`
    },
    body: JSON.stringify({
      model: "gpt-4o",
      prompt: "Explain quantum physics like I'm 5.",
      settings: {
        temperature: 0.7
      }
    })
  });

  const data = await response.json();
  console.log(data);
}

runAI();`,
  },
  java: {
    label: "Java",
    language: "java",
    code: `import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

public class Main {
    public static void main(String[] args) throws Exception {
        String url = "${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL || "https://payload.rentprompts.com"}/api/v1/run";
        String apiKey = "YOUR_API_KEY_HERE";
        
        // JSON Body
        String jsonInputString = "{"
                + "\\"model\\": \\"gpt-4o\\"," 
                + "\\"prompt\\": \\"Hello Java!\\"," 
                + "\\"settings\\": { \\"temperature\\": 0.7 }"
                + "}";

        HttpClient client = HttpClient.newHttpClient();
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .header("Content-Type", "application/json")
                .header("Authorization", "users API-Key " + apiKey)
                .POST(HttpRequest.BodyPublishers.ofString(jsonInputString))
                .build();

        HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
        System.out.println(response.body());
    }
}`,
  },
  curl: {
    label: "cURL",
    language: "bash",
    code: `curl -X POST "${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL || "https://payload.rentprompts.com"}/api/v1/run" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: users API-Key YOUR_API_KEY_HERE" \\
  -d '{
    "model": "gpt-4o",
    "prompt": "Tell me a joke.",
    "settings": {
        "temperature": 0.7
    }
  }'`,
  },
};

// ─── Component ────────────────────────────────────────────────────────────────
export default function ApiDocsPage() {
  const [copied, setCopied] = useState(false);
  const [activeModelFilter, setActiveModelFilter] = useState("all");
  const [models, setModels] = useState<ApiModel[]>([]);
  const [loadingModels, setLoadingModels] = useState(true);
  const [expandedModels, setExpandedModels] = useState<Record<string, boolean>>(
    {},
  );
  const { user } = useUser();

  const toggleExpand = (id: string) => {
    setExpandedModels((prev) => ({ ...prev, [id]: !prev[id] }));
  };
  const accountHref = user ? "/profile" : "/sign-in";

  // Fetch models from backend — cap at 7 text, 7 image, 3 video, 3 audio (20 total)
  useEffect(() => {
    const LIMITS: Record<string, number> = {
      text: 7,
      image: 7,
      video: 3,
      audio: 3,
    };

    const fetchModels = async () => {
      try {
        const baseUrl =
          process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL ||
          "https://payload.rentprompts.com";
        // Only fetch the 5-6 fields we actually need — drop heavy fields
        const fields = [
          "name",
          "type",
          "description",
          "cost",
          "commision",
          "commissionapplicable",
          "mediaCapabilities",
          "inputTokenRate",
          "costPerSecond",
        ];
        const selectParams = fields.map((f) => `select[${f}]=true`).join("&");
        const res = await fetch(
          `${baseUrl}/api/models/getAll?${selectParams}`,
          {
            next: { revalidate: 300 },
          } as RequestInit,
        );
        if (!res.ok) throw new Error("Failed to fetch models");
        const json = await res.json();
        const all: ApiModel[] = json.data ?? [];

        // Track how many we've taken per category
        const counts: Record<string, number> = {};
        const sliced: ApiModel[] = [];
        for (const model of all) {
          const limit = LIMITS[model.type];
          if (limit === undefined) continue; // skip vision / unknown
          const taken = counts[model.type] ?? 0;
          if (taken < limit) {
            // Prune the model object to only have the fields we need
            const prunedModel: ApiModel = {
              id: model.id,
              name: model.name,
              type: model.type,
              description: model.description,
              cost: model.cost,
              inputTokenRate: model.inputTokenRate,
              outputTokenRate: model.outputTokenRate,
              baseImageRate: model.baseImageRate,
              costPerSecond: model.costPerSecond,
              mediaCapabilities: model?.mediaCapabilities,
              commision: model.commision,
              commissionapplicable: model.commissionapplicable,
            };
            sliced.push(prunedModel);
            counts[model.type] = taken + 1;
          }
          // Stop early if all buckets are full
          const done = Object.keys(LIMITS).every(
            (t) => (counts[t] ?? 0) >= LIMITS[t],
          );
          if (done) break;
        }

        setModels(sliced);
      } catch (err) {
        console.error("Error fetching models:", err);
        toast.error("Could not load models list");
      } finally {
        setLoadingModels(false);
      }
    };
    fetchModels();
  }, []);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  const filteredModels =
    activeModelFilter === "all"
      ? models
      : models.filter((m) => m.type === activeModelFilter);

  return (
    <>
      <Loader />
      <div className="px-4 py-8 mt-12 md:mt-10">
        <div className="max-w-4xl mx-auto py-6">
          <h1 className="text-4xl font-bold mb-4">API Documentation</h1>
          <p className="mb-4 pl-4">
            Welcome to the RentPrompts API. This documentation provides the
            necessary information to integrate our powerful AI models into your
            applications.
          </p>

          {/* 1. Authentication */}
          <h2 className="text-2xl font-semibold mb-2 text-card-foreground">
            1. Authentication
          </h2>
          <p className="pl-4 mb-4">
            To use the API, you need a secret key. Follow these steps to
            generate one:
          </p>
          <ol className="list-decimal pl-10 mb-6 space-y-2">
            <li>
              Log in to your{" "}
              <Link href={accountHref} className="text-primary hover:underline">
                RentPrompts Account
              </Link>
              .
            </li>
            <li>
              Go to your <strong>Profile</strong> (Click your avatar on the top
              right).
            </li>
            <li>
              Click <strong>&quot;Generate API Key&quot;</strong>.
            </li>
            <li>Copy your key and keep it secure.</li>
          </ol>

          {/* 2. Models Table */}
          <h2 className="text-2xl font-semibold mb-2 text-card-foreground">
            2. Available Models
          </h2>
          <p className="pl-4 mb-4 text-gray-400">
            Below are most popular models. You can use any model using their
            names.
          </p>

          {/* Filter Pills */}
          <div className="pl-4 mb-3">
            <div className="flex gap-2 flex-wrap">
              {MODEL_FILTER_TABS.map((tab) => {
                const count =
                  tab.value === "all"
                    ? models.length
                    : models.filter((m) => m.type === tab.value).length;
                return (
                  <button
                    key={tab.value}
                    onClick={() => setActiveModelFilter(tab.value)}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all border ${
                      activeModelFilter === tab.value
                        ? "bg-primary text-white border-primary shadow-md"
                        : "bg-transparent text-gray-400 border-gray-700 hover:border-gray-500 hover:text-gray-200"
                    }`}
                  >
                    {tab.label}
                    <span
                      className={`ml-1.5 text-xs px-1.5 py-0.5 rounded-full ${
                        activeModelFilter === tab.value
                          ? "bg-white/20"
                          : "bg-gray-800"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pl-4 mb-8">
            <div className="overflow-x-auto border border-gray-700 rounded-lg no-scrollbar">
              <table className="min-w-[800px] w-full text-sm text-left">
                <thead className="bg-gray-800 text-gray-200 font-semibold">
                  <tr>
                    <th className="px-4 py-3 border-b border-gray-700">
                      Model Name
                    </th>
                    <th className="px-4 py-3 border-b border-gray-700">Type</th>
                    <th className="px-4 py-3 border-b border-gray-700">
                      Description
                    </th>
                    <th className="px-4 py-3 border-b border-gray-700">
                      Input/Output
                    </th>
                    <th className="px-4 py-3 border-b border-gray-700">
                      Cost (Est.)
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {loadingModels ? (
                    Array.from({ length: 7 }).map((_, index) => (
                      <tr
                        key={`skeleton-${index}`}
                        className="border-b border-gray-800 animate-pulse"
                      >
                        <td className="px-4 py-4">
                          <div className="h-4 bg-gray-700/60 rounded w-28"></div>
                        </td>
                        <td className="px-4 py-4">
                          <div className="h-4 bg-gray-700/60 rounded w-24"></div>
                        </td>
                        <td className="px-4 py-4 max-w-[220px]">
                          <div className="h-3 bg-gray-700/60 rounded w-full mb-2"></div>
                          <div className="h-3 bg-gray-700/60 rounded w-5/6"></div>
                        </td>
                        <td className="px-4 py-4">
                          <div className="h-3 bg-gray-700/60 rounded w-16 mb-1.5"></div>
                          <div className="h-3 bg-gray-700/60 rounded w-12"></div>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-1.5">
                            <div className="h-4 bg-gray-700/60 rounded w-10"></div>
                            <div className="w-4 h-4 rounded-full bg-gray-700/60"></div>
                            <div className="h-3 bg-gray-700/60 rounded w-14"></div>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : filteredModels.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-4 py-8 text-center text-gray-500"
                      >
                        No models found.
                      </td>
                    </tr>
                  ) : (
                    filteredModels.map((model) => {
                      const isLong =
                        model.description &&
                        model.description.trim().split(/\s+/).length > 8;
                      const isExpanded = expandedModels[model.id];
                      return (
                        <tr
                          key={model.id}
                          className="border-b border-gray-800 hover:bg-gray-800/30"
                        >
                          <td className="px-4 py-3 font-mono text-white font-medium">
                            {model.name}
                          </td>
                          <td className="px-4 py-3 text-gray-300">
                            {TYPE_LABEL[model.type] ?? model.type}
                          </td>
                          <td className="px-4 py-3 text-gray-400 max-w-[220px]">
                            <div>
                              {isLong
                                ? isExpanded
                                  ? model.description
                                  : truncateWords(model.description, 8)
                                : model.description}
                              {isLong && (
                                <button
                                  onClick={() => toggleExpand(model.id)}
                                  className="text-gray-400 hover:text-gray-200 underline transition-colors ml-1.5 font-medium inline-block text-xs"
                                >
                                  {isExpanded ? "Read Less" : "Read More"}
                                </button>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div>
                              In:{" "}
                              {(() => {
                                const inputs = ["Text"];
                                if (
                                  model?.mediaCapabilities?.image
                                    ?.acceptsInput ||
                                  model?.mediaCapabilities?.image?.optional
                                )
                                  inputs.push("Image");
                                if (
                                  model?.mediaCapabilities?.video
                                    ?.acceptsInput ||
                                  model?.mediaCapabilities?.video?.optional
                                )
                                  inputs.push("Video");
                                return inputs.join(", ");
                              })()}
                            </div>
                            <div>
                              Out:{" "}
                              {TYPE_LABEL[model.type]?.split(" ")[0] ??
                                model.type}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-gray-400">
                            <div className="flex items-center gap-1">
                              <span className="font-semibold text-gray-200">
                                {(() => {
                                  const rawCost =
                                    (model.type === "video" ||
                                      model.type === "audio") &&
                                    model.costPerSecond
                                      ? model.costPerSecond
                                      : parseFloat(model.cost as any);
                                  if (isNaN(rawCost)) return model.cost;
                                  return rawCost % 1 === 0
                                    ? rawCost.toString()
                                    : rawCost.toFixed(2);
                                })()}
                              </span>
                              <Image
                                src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                                alt="Joules"
                                width={16}
                                height={16}
                                className="w-4 h-4"
                              />
                              <span className="text-xs">
                                {getCostUnit(model)}
                              </span>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* 3. Usage Guide */}
          <h2 className="text-2xl font-semibold mb-4 text-card-foreground">
            3. Usage Examples
          </h2>
          <p className="pl-4 mb-4">
            Select a language below to see how to make a api request.
          </p>

          <div className="pl-4 mb-8">
            <Tabs defaultValue="python" className="w-full">
              <TabsList className="bg-transparent p-0 h-auto gap-4 border-b border-gray-800 w-full justify-start rounded-none mb-4">
                {Object.entries(codeExamples).map(([key, { label }]) => (
                  <TabsTrigger
                    key={key}
                    value={key}
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-4 py-2"
                  >
                    {label}
                  </TabsTrigger>
                ))}
              </TabsList>

              {Object.entries(codeExamples).map(([key, { code, language }]) => (
                <TabsContent
                  key={key}
                  value={key}
                  className="relative mt-0 border border-gray-800 rounded-lg overflow-hidden bg-[#282a36]"
                >
                  <div className="absolute right-2 top-2 z-10">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 gap-2 text-xs hover:bg-gray-800 text-gray-300"
                      onClick={() => copyToClipboard(code)}
                    >
                      {copied ? (
                        <Check className="w-3 h-3 text-green-500" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                      {copied ? "Copied" : "Copy"}
                    </Button>
                  </div>
                  <div className="overflow-x-auto text-sm font-mono no-scrollbar">
                    <CodeBlock
                      text={code}
                      language={language}
                      showLineNumbers={false}
                      theme={dracula}
                      customStyle={{
                        background: "transparent",
                        padding: "1.5rem",
                        fontSize: "0.875rem",
                        scrollbarWidth: "none",
                      }}
                    />
                  </div>
                </TabsContent>
              ))}
            </Tabs>
          </div>

          {/* 4. Troubleshooting */}
          <h2 className="text-2xl font-semibold mb-2 text-card-foreground">
            4. Troubleshooting
          </h2>
          <div className="pl-4 mb-4">
            <p className="mb-2 font-medium text-yellow-500">Credits Required</p>
            <p className="mb-4">
              Your account needs credits (Joules) to run these models. If you
              receive an <code>Insufficient Balance</code> error, please check
              your balance on your{" "}
              <Link href="/profile" className="text-primary hover:underline">
                Profile Page
              </Link>
              .
            </p>
            <p className="mb-2 font-medium">Common Errors</p>
            <ul className="list-disc pl-6 space-y-1">
              <li>
                <strong>Unauthorized (401):</strong> Check your API Key. It must
                be valid and active.
              </li>
              <li>
                <strong>Not Found (404):</strong> Ensure you are using the
                correct endpoint URL and model name.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
