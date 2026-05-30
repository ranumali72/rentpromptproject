"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { PRODUCTS, SERVICES, Product } from "../_data";
import { ArrowRight } from "./ui";

type Kind = "products" | "services";

export default function ShowcaseWorkspace({ kind }: { kind: Kind }) {
  const items = kind === "products" ? PRODUCTS : SERVICES;
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  
  // Track unique simulator states for all items
  const [simulatorState, setSimulatorState] = useState<Record<string, any>>({});
  const activeItem = items[activeIndex];

  // Auto-play cycling mechanism (every 8 seconds)
  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % items.length);
    }, 8000);

    return () => clearInterval(interval);
  }, [isPaused, items.length, activeIndex]);

  // Reset simulator action states when index changes
  useEffect(() => {
    // Clear temporary running states
    setSimulatorState((prev) => ({
      ...prev,
      [activeItem.slug]: {
        ...prev[activeItem.slug],
        running: false,
        complete: prev[activeItem.slug]?.complete ?? false,
      }
    }));
  }, [activeIndex, activeItem.slug]);

  const handleTabClick = (idx: number) => {
    setActiveIndex(idx);
    setIsPaused(true); // Lock auto-play once user manually clicks
  };

  // 🕹️ RENDER PRODUCT SIMULATORS
  const renderProductSimulator = (slug: string) => {
    const state = simulatorState[slug] || {};
    const setState = (updater: any) => {
      setSimulatorState((prev) => ({
        ...prev,
        [slug]: typeof updater === "function" ? updater(prev[slug] || {}) : updater,
      }));
    };

    switch (slug) {
      case "edge-ai-box": {
        const isAirGap = state.isAirGap ?? false;
        const logs = state.logs ?? [
          "SYSTEM STATUS: ACTIVE // AIR-GAP READY",
          "CORE TEMPERATURE: 42°C",
          "VRAM RESERVED: 24GB / 24GB [RTX 4090 Dedicated]",
          "Ready for private workload..."
        ];

        const runInference = () => {
          if (state.running) return;
          setState({ ...state, running: true, logs: ["INITIALIZING PRIVATE WORKFLOW..."] });

          const steps = [
            "CONNECTING LOCAL SOCKET... DONE",
            "LOADING MODEL WEIGHTS INTO RAM...",
            "MODEL STATE: ONLINE [Llama-3-8B-Instruct]",
            "EVALUATING ENCRYPTED DATASTREAM...",
            "INFERENCE TIME: 7.2ms // SECURE CACHE HIT",
            "SUCCESS: Local prediction generated (0 bytes transmitted externally)."
          ];

          steps.forEach((step, idx) => {
            setTimeout(() => {
              setState((prev: any) => ({
                ...prev,
                logs: [...(prev.logs || []), step],
                running: idx < steps.length - 1 ? true : false,
                complete: idx === steps.length - 1,
              }));
            }, (idx + 1) * 600);
          });
        };

        return (
          <div className="flex h-full flex-col justify-between font-mono text-[12px]">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <span className="text-[#a78bfa]">▣ edge-terminal.sh</span>
              <button
                onClick={() => setState({ ...state, isAirGap: !isAirGap })}
                className={`rounded px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider transition-all ${
                  isAirGap
                    ? "bg-[#ef4444]/25 text-[#ef4444] border border-[#ef4444]/35"
                    : "bg-white/5 text-[#9892b0] border border-white/10 hover:bg-white/10"
                }`}
              >
                {isAirGap ? "● Air-Gap Active" : "○ Enable Air-Gap"}
              </button>
            </div>

            {/* Terminal Feed */}
            <div className={`mt-4 flex-1 rounded-xl p-4 overflow-y-auto min-h-[160px] transition-colors ${
              isAirGap ? "bg-[#7f1d1d]/10 border border-[#ef4444]/15" : "bg-black/40 border border-white/5"
            }`}>
              <div className="space-y-1.5 leading-normal text-[#cdc8e0]">
                {logs.map((log: string, i: number) => (
                  <div key={i} className={
                    log.includes("SUCCESS") ? "text-[#4ade80]" :
                    log.includes("INITIALIZING") || log.includes("CONNECTING") ? "text-[#a78bfa]" :
                    log.includes("SYSTEM STATUS") ? "text-[#f59e0b]" : ""
                  }>
                    {log.startsWith(">") ? log : `> ${log}`}
                  </div>
                ))}
                {state.running && (
                  <span className="inline-block w-1.5 h-3 bg-[#a78bfa] animate-pulse ml-1" />
                )}
              </div>
            </div>

            <button
              onClick={runInference}
              disabled={state.running}
              className="mt-4 w-full rounded-xl bg-[#f59e0b] hover:bg-[#a78bfa] text-[#0a0414] font-semibold py-3 transition-all hover:text-white disabled:opacity-50"
            >
              {state.running ? "Processing Model..." : "Run Private Inference"}
            </button>
          </div>
        );
      }

      case "hiringant": {
        const screened = state.screened ?? false;
        const candidates = [
          { name: "Devin Kumar", role: "AI Infrastructure Specialist", match: 98, tech: "Docker · Kubernetes · PyTorch", color: "indigo" },
          { name: "Sarah Alvi", role: "Frontend Lead Architect", match: 92, tech: "Next.js · Tailwind · WebGL", color: "amber" },
          { name: "Michael Patel", role: "Senior Operations Director", match: 86, tech: "Jira · GitLab · AWS Serving", color: "purple" }
        ];

        const screenApplicants = () => {
          if (state.running) return;
          setState({ ...state, running: true, screened: false });

          setTimeout(() => {
            setState({ ...state, running: false, screened: true });
          }, 2200);
        };

        return (
          <div className="flex h-full flex-col justify-between font-mono text-[12px]">
            <div className="border-b border-white/[0.08] pb-3 flex items-center justify-between">
              <span className="text-[#a78bfa]">🐜 hiringant-panel v1.4</span>
              <span className="text-[10px] text-[#9892b0]">Pool: 3,490 Inbound Resumes</span>
            </div>

            <div className="mt-4 flex-1 space-y-3 relative overflow-hidden min-h-[170px]">
              {/* Animated scanning bar overlay */}
              {state.running && (
                <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-[#f59e0b] to-transparent top-0 animate-bounce z-10 opacity-70" style={{ animationDuration: "1.2s" }} />
              )}

              {candidates.map((c, i) => (
                <div key={i} className="rounded-xl border border-white/5 bg-white/[0.02] p-3 flex items-center justify-between transition-all group/cand hover:border-white/10">
                  <div>
                    <div className="font-semibold text-[#f5f1ea]">{c.name}</div>
                    <div className="text-[10.5px] text-[#9892b0]">{c.role}</div>
                    <div className="text-[9px] text-[#78716c] mt-1">{c.tech}</div>
                  </div>
                  
                  <div className="text-right flex flex-col items-end">
                    {screened ? (
                      <>
                        <div className="text-[15px] font-bold text-[#f59e0b]">{c.match}%</div>
                        <div className="text-[8.5px] bg-[#4ade80]/15 text-[#4ade80] rounded px-1.5 py-0.5 border border-[#4ade80]/20 font-bold uppercase tracking-wider mt-1">Shortlisted</div>
                      </>
                    ) : state.running ? (
                      <span className="text-[10.5px] text-[#a78bfa] animate-pulse">Scanning...</span>
                    ) : (
                      <span className="text-[10.5px] text-[#78716c]">Pending</span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={screenApplicants}
              disabled={state.running}
              className="mt-4 w-full rounded-xl bg-[#f59e0b] hover:bg-[#a78bfa] text-[#0a0414] font-semibold py-3 transition-all hover:text-white disabled:opacity-50"
            >
              {state.running ? "Running Vetting Engine..." : screened ? "Re-Screen Pool" : "Screen & Rank Candidates"}
            </button>
          </div>
        );
      }

      case "prepowl": {
        const messages = state.messages ?? [
          { role: "assistant", text: "Hello! I am PrepOwl.ai. Select a prep module below to test my reasoning skills, strictly calibrated to your syllabus." }
        ];

        const askQuestion = (qText: string) => {
          if (state.running) return;

          const updated = [...messages, { role: "user", text: qText }];
          setState({ ...state, running: true, messages: updated });

          // Mock responses based on question selection
          const answers: Record<string, string> = {
            "Generate adaptive physics quiz": "Adaptive Physics Quiz // Target: Quantum Tunneling.\n1. A particle of mass m encounters a barrier of height V > E.\nWrite down the transmission coefficient T:\n- [Correct] T ≈ e^(-2kL) where k = √[2m(V-E)]/ħ.\n- [Incorrect] T ≈ e^(+2kL).\nSelect answer to calculate next level coefficient...",
            "Explain redox reactions": "Redox Reaction Analyzer // Concept: Electron Transfer.\n- Oxidation = Loss of electrons (LEO).\n- Reduction = Gain of electrons (GER).\nExample: Zn(s) + Cu²⁺(aq) → Zn²⁺(aq) + Cu(s)\n- Zinc loses electrons (Oxidized / Reducer).\n- Copper gains electrons (Reduced / Oxidant)."
          };

          setTimeout(() => {
            setState({
              ...state,
              running: false,
              messages: [...updated, { role: "assistant", text: answers[qText] || "Understood. Searching curriculum files..." }]
            });
          }, 1500);
        };

        return (
          <div className="flex h-full flex-col justify-between font-mono text-[12px]">
            <div className="border-b border-white/[0.08] pb-3 flex items-center justify-between">
              <span className="text-[#a78bfa]">🦉 prepowl-tutor-v2</span>
              <span className="text-[10px] text-[#4ade80]">● tutor-online</span>
            </div>

            {/* Chat Box */}
            <div className="mt-4 flex-1 bg-black/40 border border-white/5 rounded-xl p-4 overflow-y-auto min-h-[170px] space-y-3.5 max-h-[220px]">
              {messages.map((m: any, i: number) => (
                <div key={i} className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}>
                  <div className={`text-[10px] text-[#9892b0] mb-0.5 uppercase tracking-wider font-semibold`}>
                    {m.role === "user" ? "Student" : "PrepOwl Tutor"}
                  </div>
                  <div className={`rounded-xl p-3 max-w-[85%] whitespace-pre-wrap leading-relaxed text-[#cdc8e0] ${
                    m.role === "user" ? "bg-[#a78bfa]/15 border border-[#a78bfa]/20" : "bg-white/[0.03] border border-white/5"
                  }`}>
                    {m.text}
                  </div>
                </div>
              ))}
              {state.running && (
                <div className="text-[11px] text-[#a78bfa] animate-pulse">
                  PrepOwl is thinking...
                </div>
              )}
            </div>

            {/* Prompt Chips */}
            <div className="mt-4 flex flex-wrap gap-1.5">
              <button
                onClick={() => askQuestion("Generate adaptive physics quiz")}
                disabled={state.running}
                className="rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 px-2.5 py-2 text-[10.5px] text-[#cdc8e0] transition-colors disabled:opacity-50"
              >
                ⚡ Adaptive Quiz
              </button>
              <button
                onClick={() => askQuestion("Explain redox reactions")}
                disabled={state.running}
                className="rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 px-2.5 py-2 text-[10.5px] text-[#cdc8e0] transition-colors disabled:opacity-50"
              >
                🔬 Explain Redox
              </button>
            </div>
          </div>
        );
      }

      case "ai-studio": {
        const activeModel = state.activeModel ?? "Llama 3";
        const latency = activeModel === "GPT-4o" ? "24ms" : activeModel === "Claude 3.5" ? "32ms" : "8ms";
        const tokensPerSec = activeModel === "GPT-4o" ? 78 : activeModel === "Claude 3.5" ? 64 : 110;
        const savings = activeModel === "GPT-4o" ? "68%" : activeModel === "Claude 3.5" ? "54%" : "84%";

        return (
          <div className="flex h-full flex-col justify-between font-mono text-[12px]">
            <div className="border-b border-white/[0.08] pb-3 flex items-center justify-between">
              <span className="text-[#a78bfa]">🎛️ studio-router console</span>
              <span className="text-[10px] text-[#4ade80]">Billing: pay-as-you-go</span>
            </div>

            {/* Provider Tabs Selector */}
            <div className="mt-4 grid grid-cols-3 gap-1.5">
              {["Llama 3", "GPT-4o", "Claude 3.5"].map((m) => (
                <button
                  key={m}
                  onClick={() => setState({ ...state, activeModel: m })}
                  className={`rounded-lg py-2.5 text-center text-[11px] font-semibold transition-all border ${
                    activeModel === m
                      ? "bg-[#a78bfa]/20 border-[#a78bfa] text-[#f5f1ea]"
                      : "bg-white/[0.02] border-white/5 text-[#9892b0] hover:bg-white/5"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>

            {/* Latency Speed Dashboard */}
            <div className="mt-4 flex-1 bg-black/40 border border-white/5 rounded-xl p-4 flex flex-col justify-center min-h-[120px]">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="border-r border-white/10">
                  <div className="text-[10px] text-[#9892b0] uppercase tracking-wider">Latency</div>
                  <div className="text-[16px] font-bold text-[#f59e0b] mt-1">{latency}</div>
                </div>
                <div className="border-r border-white/10">
                  <div className="text-[10px] text-[#9892b0] uppercase tracking-wider">Speed</div>
                  <div className="text-[16px] font-bold text-[#a78bfa] mt-1">{tokensPerSec} t/s</div>
                </div>
                <div>
                  <div className="text-[10px] text-[#9892b0] uppercase tracking-wider">Savings</div>
                  <div className="text-[16px] font-bold text-[#4ade80] mt-1">-{savings}</div>
                </div>
              </div>

              {/* Progress dynamic bars */}
              <div className="mt-5 space-y-2">
                <div className="flex items-center justify-between text-[10px] text-[#9892b0]">
                  <span>VPC Core Memory</span>
                  <span>Optimal</span>
                </div>
                <div className="h-2 rounded-full bg-white/[0.04] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#a78bfa] to-[#f59e0b] transition-all duration-700"
                    style={{ width: `${(tokensPerSec / 120) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="mt-4 text-[10px] text-[#78716c] text-center">
              Active Key routing logs: AWS VPC-Tokyo · Provider Hook Secure
            </div>
          </div>
        );
      }

      case "channel-agents": {
        const replies = state.replies ?? [
          { from: "user", text: "Hi, I saw your billing service. Can I schedule a callback?" }
        ];

        const simulateLead = () => {
          if (state.running) return;
          setState({ ...state, running: true });

          setTimeout(() => {
            setState({
              ...state,
              running: false,
              replies: [
                ...replies,
                { from: "agent", text: "Absolutely! I've generated a fast-track strategy booking slot: cal.rentprompts.ai/book-30m.\nAll specifications are loaded. Pick a Tuesday!" }
              ]
            });
          }, 1600);
        };

        return (
          <div className="flex h-full flex-col justify-between font-mono text-[12px]">
            <div className="border-b border-white/[0.08] pb-3 flex items-center justify-between">
              <span className="text-[#a78bfa]">💬 chat-agents // WhatsApp Mock</span>
              <span className="text-[10px] text-[#4ade80]">Memory: Loaded</span>
            </div>

            {/* Message Feed */}
            <div className="mt-4 flex-1 bg-black/40 border border-white/5 rounded-xl p-3 space-y-3 min-h-[160px] max-h-[190px] overflow-y-auto">
              {replies.map((r: any, idx: number) => (
                <div key={idx} className={`flex flex-col ${r.from === "user" ? "items-start" : "items-end"}`}>
                  <div className={`text-[9.5px] text-[#9892b0] mb-0.5`}>
                    {r.from === "user" ? "Customer" : "RentPrompts Agent"}
                  </div>
                  <div className={`rounded-xl p-2.5 max-w-[85%] whitespace-pre-wrap leading-relaxed ${
                    r.from === "user" ? "bg-white/[0.03] border border-white/5 text-[#cdc8e0]" : "bg-[#f59e0b]/15 border border-[#f59e0b]/20 text-[#f5f1ea]"
                  }`}>
                    {r.text}
                  </div>
                </div>
              ))}
              {state.running && (
                <div className="text-[10.5px] text-[#f59e0b] animate-pulse">
                  Agent is formulating memory response...
                </div>
              )}
            </div>

            <button
              onClick={simulateLead}
              disabled={state.running}
              className="mt-4 w-full rounded-xl bg-[#f59e0b] hover:bg-[#a78bfa] text-[#0a0414] font-semibold py-3 transition-all hover:text-white disabled:opacity-50"
            >
              {state.running ? "Formulating Agent Reply..." : "Simulate Customer Inquiry"}
            </button>
          </div>
        );
      }

      case "model-apis": {
        const payload = state.payload ?? null;

        const sendRequest = () => {
          if (state.running) return;
          setState({ ...state, running: true, payload: null });

          setTimeout(() => {
            setState({
              ...state,
              running: false,
              payload: JSON.stringify({
                status: "success",
                data: {
                  id: "rp_7f8x02z",
                  model: "flux-schnell-onprem",
                  object: "generation",
                  metrics: { latency_ms: 124, cost_usd: 0.0004 }
                }
              }, null, 2)
            });
          }, 1400);
        };

        return (
          <div className="flex h-full flex-col justify-between font-mono text-[12px]">
            <div className="border-b border-white/[0.08] pb-3 flex items-center justify-between">
              <span className="text-[#a78bfa]">💻 terminal-api-playground</span>
              <span className="text-[10px] text-[#cdc8e0]">curl / POST v1</span>
            </div>

            <div className="mt-4 flex-1 bg-black/40 border border-white/5 rounded-xl p-3 min-h-[150px] overflow-x-auto overflow-y-auto max-h-[180px]">
              <div className="text-[11px] text-[#858296] mb-2">// API Request Template</div>
              <pre className="text-[#a78bfa] text-[10.5px]">
{`curl -X POST https://api.rentprompts.ai/v1/generate \\
  -H "Authorization: Bearer rp_live_key" \\
  -d '{ "model": "flux-onprem" }'`}
              </pre>

              {payload && (
                <div className="mt-3 border-t border-white/5 pt-3">
                  <div className="text-[11px] text-[#4ade80] mb-1">// API Response Payout</div>
                  <pre className="text-[#cdc8e0] text-[10px] leading-relaxed">
                    {payload}
                  </pre>
                </div>
              )}
            </div>

            <button
              onClick={sendRequest}
              disabled={state.running}
              className="mt-4 w-full rounded-xl bg-[#f59e0b] hover:bg-[#a78bfa] text-[#0a0414] font-semibold py-3 transition-all hover:text-white disabled:opacity-50"
            >
              {state.running ? "Transmitting Packet..." : "Execute API Request"}
            </button>
          </div>
        );
      }

      default:
        return <div>Simulator placeholder for {slug}</div>;
    }
  };

  // 🛠️ RENDER SERVICES SIMULATORS
  const renderServiceSimulator = (slug: string) => {
    const state = simulatorState[slug] || {};
    const setState = (updater: any) => {
      setSimulatorState((prev) => ({
        ...prev,
        [slug]: typeof updater === "function" ? updater(prev[slug] || {}) : updater,
      }));
    };

    switch (slug) {
      case "infrastructure": {
        const clusterNodes = state.clusterNodes ?? 4;
        const health = state.health ?? "Optimal";

        const scaleCluster = (val: number) => {
          setState({ ...state, running: true });
          setTimeout(() => {
            setState({ ...state, running: false, clusterNodes: val });
          }, 1000);
        };

        return (
          <div className="flex h-full flex-col justify-between font-mono text-[12px]">
            <div className="border-b border-white/[0.08] pb-3 flex items-center justify-between">
              <span className="text-[#a78bfa]">🏢 infra-cluster-topology</span>
              <span className="text-[10px] text-[#4ade80]">VPC: Established</span>
            </div>

            <div className="mt-4 flex-1 bg-black/40 border border-white/5 rounded-xl p-4 flex flex-col justify-center min-h-[150px]">
              <div className="grid grid-cols-2 gap-4 text-center">
                <div className="border-r border-white/10 pb-2">
                  <div className="text-[10px] text-[#9892b0] uppercase">Cluster Size</div>
                  <div className="text-[16px] font-bold text-[#f59e0b] mt-1">{clusterNodes}x H100 GPU</div>
                </div>
                <div className="pb-2">
                  <div className="text-[10px] text-[#9892b0] uppercase">Serving Status</div>
                  <div className="text-[16px] font-bold text-[#4ade80] mt-1">{health}</div>
                </div>
              </div>

              {/* Topology mapping visualization */}
              <div className="mt-4 flex items-center justify-center gap-2">
                {Array.from({ length: clusterNodes }).map((_, i) => (
                  <span key={i} className="h-5 w-5 rounded bg-[#a78bfa]/20 border border-[#a78bfa] flex items-center justify-center text-[9px] text-[#a78bfa] animate-pulse">
                    N
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-1.5">
              {[2, 4, 8].map((n) => (
                <button
                  key={n}
                  onClick={() => scaleCluster(n)}
                  disabled={state.running}
                  className={`rounded-lg py-2.5 text-center text-[10.5px] font-semibold border transition-all ${
                    clusterNodes === n
                      ? "bg-[#a78bfa]/20 border-[#a78bfa] text-[#f5f1ea]"
                      : "bg-white/[0.02] border-white/5 text-[#9892b0] hover:bg-white/5"
                  }`}
                >
                  {n === 8 ? "Scale to 8x" : `${n} Nodes`}
                </button>
              ))}
            </div>
          </div>
        );
      }

      case "agentic-ai": {
        const trace = state.trace ?? [];

        const dispatchWorkflow = () => {
          if (state.running) return;
          setState({ ...state, running: true, trace: [] });

          const path = [
            "1. TRIAGE_BOT // Classified request: 'Support Invoice'",
            "2. RAG_SEARCH // Retrieved active billing manuals from KB",
            "3. EMAIL_WRITER // Composed full response draft in secure buffer",
            "4. HUMAN_LOCK // Waiting for operator approval before pushing out."
          ];

          path.forEach((step, idx) => {
            setTimeout(() => {
              setState((prev: any) => ({
                ...prev,
                trace: [...(prev.trace || []), step],
                running: idx < path.length - 1 ? true : false,
              }));
            }, (idx + 1) * 600);
          });
        };

        return (
          <div className="flex h-full flex-col justify-between font-mono text-[12px]">
            <div className="border-b border-white/[0.08] pb-3 flex items-center justify-between">
              <span className="text-[#a78bfa]">🤖 multi-agent-orchestration</span>
              <span className="text-[10px] text-[#f59e0b]">Status: Active</span>
            </div>

            <div className="mt-4 flex-1 bg-black/40 border border-white/5 rounded-xl p-4 min-h-[160px] overflow-y-auto">
              <div className="text-[10.5px] text-[#cdc8e0] space-y-2">
                <div>{"> "} INBOUND: "Where is my contract invoice for April?"</div>
                <hr className="border-white/5 my-2" />
                {trace.map((t: string, i: number) => (
                  <div key={i} className={
                    t.includes("HUMAN_LOCK") ? "text-[#f59e0b]" : "text-[#4ade80]"
                  }>
                    &gt;&gt; {t}
                  </div>
                ))}
                {state.running && (
                  <div className="text-[#a78bfa] animate-pulse">Orchestrator working...</div>
                )}
              </div>
            </div>

            <button
              onClick={dispatchWorkflow}
              disabled={state.running}
              className="mt-4 w-full rounded-xl bg-[#f59e0b] hover:bg-[#a78bfa] text-[#0a0414] font-semibold py-3 transition-all hover:text-white disabled:opacity-50"
            >
              {state.running ? "Orchestrating Workflow..." : "Dispatch Multi-Agent Workflow"}
            </button>
          </div>
        );
      }

      case "core-ml": {
        const loss = state.loss ?? 2.84;
        const accuracy = state.accuracy ?? 12.5;

        const trainModel = () => {
          if (state.running) return;
          setState({ ...state, running: true, loss: 2.84, accuracy: 12.5 });

          const steps = [
            { l: 1.42, a: 64.2 },
            { l: 0.84, a: 82.1 },
            { l: 0.32, a: 95.8 },
            { l: 0.04, a: 99.2 }
          ];

          steps.forEach((step, idx) => {
            setTimeout(() => {
              setState((prev: any) => ({
                ...prev,
                loss: step.l,
                accuracy: step.a,
                running: idx < steps.length - 1 ? true : false,
              }));
            }, (idx + 1) * 600);
          });
        };

        return (
          <div className="flex h-full flex-col justify-between font-mono text-[12px]">
            <div className="border-b border-white/[0.08] pb-3 flex items-center justify-between">
              <span className="text-[#a78bfa]">🧬 core-ml-training-feed</span>
              <span className="text-[10px] text-[#cdc8e0]">Optimizer: AdamW</span>
            </div>

            <div className="mt-4 flex-1 bg-black/40 border border-white/5 rounded-xl p-4 flex flex-col justify-center min-h-[150px]">
              <div className="grid grid-cols-2 gap-4 text-center">
                <div className="border-r border-white/10 pb-2">
                  <div className="text-[10px] text-[#9892b0] uppercase">Train Loss</div>
                  <div className="text-[16px] font-bold text-[#ef4444] mt-1">{loss}</div>
                </div>
                <div className="pb-2">
                  <div className="text-[10px] text-[#9892b0] uppercase">Val Accuracy</div>
                  <div className="text-[16px] font-bold text-[#4ade80] mt-1">{accuracy}%</div>
                </div>
              </div>

              {/* Training Progress visualization bar */}
              <div className="mt-4">
                <div className="h-2 rounded-full bg-white/[0.04] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#ef4444] to-[#4ade80] transition-all duration-300"
                    style={{ width: `${accuracy}%` }}
                  />
                </div>
              </div>
            </div>

            <button
              onClick={trainModel}
              disabled={state.running}
              className="mt-4 w-full rounded-xl bg-[#f59e0b] hover:bg-[#a78bfa] text-[#0a0414] font-semibold py-3 transition-all hover:text-white disabled:opacity-50"
            >
              {state.running ? "Computing Epochs..." : "Run Epoch Training"}
            </button>
          </div>
        );
      }

      case "content": {
        const activeAsset = state.activeAsset ?? "Instagram Reels";
        const assetProgress = state.assetProgress ?? 0;

        const generateCreative = () => {
          if (state.running) return;
          setState({ ...state, running: true, assetProgress: 0 });

          const progressSteps = [20, 50, 80, 100];
          progressSteps.forEach((p, idx) => {
            setTimeout(() => {
              setState((prev: any) => ({
                ...prev,
                assetProgress: p,
                running: idx < progressSteps.length - 1 ? true : false,
              }));
            }, (idx + 1) * 500);
          });
        };

        return (
          <div className="flex h-full flex-col justify-between font-mono text-[12px]">
            <div className="border-b border-white/[0.08] pb-3 flex items-center justify-between">
              <span className="text-[#a78bfa]">🎨 content-studio v4</span>
              <span className="text-[10px] text-[#cdc8e0]">Renderer: Multimodal GPU</span>
            </div>

            <div className="mt-4 flex-1 bg-black/40 border border-white/5 rounded-xl p-4 flex flex-col justify-center min-h-[140px]">
              <div className="text-[10.5px] text-[#9892b0] mb-2">Target Asset: {activeAsset}</div>
              <div className="h-14 rounded-lg bg-white/[0.02] border border-white/5 flex items-center justify-center">
                {assetProgress === 100 ? (
                  <span className="text-[#4ade80] font-semibold text-[11px] animate-pulse">Ad Copy Rendered: "Deploy AI In Minutes."</span>
                ) : state.running ? (
                  <span className="text-[#a78bfa] text-[11px]">Compiling pipeline: {assetProgress}%</span>
                ) : (
                  <span className="text-[#78716c] text-[11px]">Engine Idle</span>
                )}
              </div>

              {state.running && (
                <div className="mt-3 h-1.5 rounded-full bg-white/[0.04] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#f59e0b] transition-all duration-300"
                    style={{ width: `${assetProgress}%` }}
                  />
                </div>
              )}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <select
                onChange={(e) => setState({ ...state, activeAsset: e.target.value })}
                disabled={state.running}
                className="rounded-lg bg-white/5 border border-white/10 px-3 text-[11px] text-[#cdc8e0] outline-none"
              >
                <option value="Instagram Reels" className="bg-[#0a0414]">Reels Ad</option>
                <option value="Product Explainer" className="bg-[#0a0414]">Explainer Video</option>
                <option value="Sales Deck Visual" className="bg-[#0a0414]">Sales Deck</option>
              </select>
              <button
                onClick={generateCreative}
                disabled={state.running}
                className="rounded-lg bg-[#f59e0b] hover:bg-[#a78bfa] text-[#0a0414] font-semibold py-2.5 text-[11px] transition-all hover:text-white disabled:opacity-50"
              >
                Generate Ad
              </button>
            </div>
          </div>
        );
      }

      case "automations": {
        const events = state.events ?? [];

        const triggerAutomation = () => {
          if (state.running) return;
          setState({ ...state, running: true, events: [] });

          const pipelineEvents = [
            "⚙️ Webhook received at /stripe/inbound",
            "🔍 Querying local database... User matched",
            "💬 Slack Alert sent to #billing: '$1,200 collected'",
            "📋 HubSpot CRM deal marked as CLOSED WON"
          ];

          pipelineEvents.forEach((ev, idx) => {
            setTimeout(() => {
              setState((prev: any) => ({
                ...prev,
                events: [...(prev.events || []), ev],
                running: idx < pipelineEvents.length - 1 ? true : false,
              }));
            }, (idx + 1) * 600);
          });
        };

        return (
          <div className="flex h-full flex-col justify-between font-mono text-[12px]">
            <div className="border-b border-white/[0.08] pb-3 flex items-center justify-between">
              <span className="text-[#a78bfa]">⚡ automation-pipeline v9</span>
              <span className="text-[10px] text-[#cdc8e0]">HubSpot ⇋ Stripe ⇋ Slack</span>
            </div>

            <div className="mt-4 flex-1 bg-black/40 border border-white/5 rounded-xl p-4 min-h-[160px] overflow-y-auto">
              <div className="text-[10.5px] text-[#cdc8e0] space-y-2 leading-relaxed">
                {events.length === 0 && (
                  <div className="text-[#78716c]">// Pipeline standby. Click test to execute webhook route.</div>
                )}
                {events.map((ev: string, idx: number) => (
                  <div key={idx} className="text-[#4ade80]">
                    {ev}
                  </div>
                ))}
                {state.running && (
                  <div className="text-[#f59e0b] animate-pulse">Running pipeline data sync...</div>
                )}
              </div>
            </div>

            <button
              onClick={triggerAutomation}
              disabled={state.running}
              className="mt-4 w-full rounded-xl bg-[#f59e0b] hover:bg-[#a78bfa] text-[#0a0414] font-semibold py-3 transition-all hover:text-white disabled:opacity-50"
            >
              {state.running ? "Processing Webhooks..." : "Test Pipeline Integration"}
            </button>
          </div>
        );
      }

      case "talent": {
        const query = state.query ?? "All Skills";
        const builders = [
          { name: "Aarav Mehta", rates: "$75/hr", score: 98, role: "Senior PyTorch Specialist" },
          { name: "Elena Rostova", rates: "$90/hr", score: 96, role: "MLOps / Kubernetes Lead" },
          { name: "Jack Wilson", rates: "$65/hr", score: 94, role: "Full-Stack AI Integrator" }
        ];

        return (
          <div className="flex h-full flex-col justify-between font-mono text-[12px]">
            <div className="border-b border-white/[0.08] pb-3 flex items-center justify-between">
              <span className="text-[#a78bfa]">👥 talent-vetted-bench</span>
              <span className="text-[10px] text-[#cdc8e0]">Vetted Community: 31,000+</span>
            </div>

            <div className="mt-4 flex-1 space-y-2.5 min-h-[160px]">
              {builders.map((b, i) => (
                <div key={i} className="rounded-xl border border-white/5 bg-white/[0.02] p-3 flex items-center justify-between hover:border-white/10 transition-colors">
                  <div>
                    <div className="font-semibold text-[#f5f1ea]">{b.name}</div>
                    <div className="text-[10px] text-[#9892b0]">{b.role}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[#f59e0b] font-bold">{b.rates}</div>
                    <div className="text-[8.5px] text-[#4ade80] mt-0.5">Vetted {b.score}/100</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 text-[9.5px] text-[#78716c] text-center border-t border-white/5 pt-3">
              Contracts handled locally. Pay only on delivery approval.
            </div>
          </div>
        );
      }

      default:
        return <div>Simulator placeholder for {slug}</div>;
    }
  };

  const activeItemAccent = activeItem.pill ? "#f59e0b" : "#a78bfa";

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes showcase-progress {
          from { width: 0%; }
          to { width: 100%; }
        }
      `}} />

      <div
        className="w-full relative overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0c0518]/30 backdrop-blur-lg p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-[1.1fr_1.9fr] gap-8"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {/* Left Column: Sidebar Navigation Tab Deck */}
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between px-3 pb-3 border-b border-white/[0.06]">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#9892b0]">
              Select {kind === "products" ? "Product" : "Service"}
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#9892b0]">
              {activeIndex + 1} / {items.length}
            </span>
          </div>

          <div className="flex flex-row lg:flex-col overflow-x-auto lg:overflow-x-visible gap-2 pb-3 lg:pb-0 scrollbar-none">
            {items.map((item, idx) => {
              const isSelected = activeIndex === idx;
              const accentColor = item.pill ? "#f59e0b" : "#a78bfa";
              
              return (
                <button
                  key={item.slug}
                  onClick={() => handleTabClick(idx)}
                  className={`group relative flex flex-col items-start text-left shrink-0 lg:shrink-1 w-[220px] lg:w-full rounded-2xl border p-4.5 transition-all duration-300 ${
                    isSelected
                      ? "bg-white/[0.03] border-white/10 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05)]"
                      : "bg-transparent border-transparent text-[#9892b0] hover:bg-white/[0.01]"
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-all ${
                          isSelected
                            ? "bg-white/5 border-white/10"
                            : "bg-white/[0.02] border-white/5 group-hover:border-white/10"
                        }`}
                        style={{ color: isSelected ? accentColor : "#9892b0" }}
                      >
                        <svg viewBox="0 0 24 24" width={16} height={16} fill="none" stroke="currentColor" strokeWidth={1.8}>
                          <path d={item.iconPath} />
                        </svg>
                      </span>
                      <span className="font-display font-medium text-[15px] text-[#f5f1ea]">
                        {item.name}
                        <em className="not-italic italic" style={{ color: accentColor }}>
                          {item.nameEm}
                        </em>
                      </span>
                    </div>

                    <span className="font-mono text-[9px] text-[#78716c] uppercase tracking-wider hidden sm:inline">
                      {idx != null ? (idx + 1).toString().padStart(2, "0") : ""}
                    </span>
                  </div>

                  {/* Progressive timer hairline loader bar */}
                  {isSelected && (
                    <div className="absolute bottom-0 left-0 h-[1.5px] bg-[#a78bfa] overflow-hidden rounded-b-2xl w-full">
                      <div
                        className="h-full bg-gradient-to-r from-[#a78bfa] to-[#f59e0b]"
                        style={{
                          animation: "showcase-progress 8000ms linear forwards",
                          animationPlayState: isPaused ? "paused" : "running",
                        }}
                      />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Console/Workspace Visual Simulator */}
        <div className="flex flex-col rounded-2xl border border-white/[0.08] bg-[#0c0516]/50 shadow-[0_30px_70px_-28px_rgba(0,0,0,0.8)] overflow-hidden">
          {/* Chrome Shell Header Bar */}
          <div className="flex items-center gap-2 border-b border-white/[0.06] bg-[#0e071c]/80 px-4.5 py-3.5">
            {/* Window control buttons */}
            <div className="flex gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ef4444]/60" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#f59e0b]/60" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#10b981]/60" />
            </div>

            {/* Mock search bar showing URL */}
            <div className="ml-5 flex-1 max-w-[280px] rounded-lg bg-black/35 border border-white/5 py-1 px-3 text-[10px] text-[#9892b0] flex items-center gap-1.5 font-mono">
              <span className="text-[#10b981]">🔒</span>
              <span className="truncate">workspace.rentprompts.ai/{kind}/{activeItem.slug}</span>
            </div>
            
            <span className="ml-auto font-mono text-[9px] uppercase tracking-[0.15em] text-[#cdc8e0] flex items-center gap-1.5">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#10b981] opacity-75" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#10b981]" />
              </span>
              live console
            </span>
          </div>

          {/* Active Console content wrapper */}
          <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-start justify-between flex-wrap gap-3">
                <div>
                  <h3 className="font-display font-medium text-[26px] sm:text-[30px] leading-tight text-[#faf9f6]">
                    {activeItem.name}
                    <em className="not-italic italic transition-all duration-300 group-hover:drop-shadow-[0_0_8px_var(--accent-solid)]" style={{ color: activeItemAccent }}>
                      {activeItem.nameEm}
                    </em>
                  </h3>
                  <p className="mt-2.5 max-w-[500px] text-[14px] leading-relaxed text-[#b8b2cc]">
                    {activeItem.short}
                  </p>
                </div>
              </div>

              {/* Dynamic Live Simulator Block */}
              <div className="mt-6 rounded-2xl border border-white/[0.06] bg-[#070114]/40 p-5 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.02)] min-h-[220px]">
                {kind === "products" ? renderProductSimulator(activeItem.slug) : renderServiceSimulator(activeItem.slug)}
              </div>
            </div>

            {/* Spec tags + CTA */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-t border-white/[0.06] pt-5 gap-4">
              <div className="flex flex-wrap gap-1.5">
                {activeItem.tags.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1.5 rounded-md bg-white/[0.03] border border-white/5 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.08em] text-[#9892b0]"
                  >
                    <span className="h-1 w-1 rounded-full animate-pulse" style={{ background: activeItemAccent }} />
                    {t}
                  </span>
                ))}
              </div>

              <Link
                href={`${hrefBaseBase(kind)}/${activeItem.slug}`}
                className="group/cta inline-flex items-center gap-2 font-mono text-[12px] font-semibold uppercase tracking-[0.12em] transition-colors duration-300"
                style={{ color: activeItemAccent }}
              >
                <span className="relative">
                  Explore deep-dive
                  <span className="absolute -bottom-0.5 left-0 h-[1.5px] w-0 transition-all duration-500 group-hover/cta:w-full" style={{ backgroundColor: activeItemAccent }} />
                </span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 transform group-hover/cta:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function hrefBaseBase(kind: Kind) {
  return `/business/${kind}`;
}
