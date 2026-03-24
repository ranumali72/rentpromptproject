import React from 'react'
import { motion } from 'framer-motion'
import { Brain, CheckCircle2, XCircle, Sparkles } from 'lucide-react'

export interface PromptAnalysis {
  type: 'Zero-Shot' | 'Detailed' | 'Descriptive'
  qualityScore: number
  checklist: {
    subject: boolean
    style: boolean
    lighting: boolean
    environment: boolean
    quality: boolean
  }
  missingAttributes: string[]
  suggestion: string
  suggestedPrompt: string
  examples?: string[]
}

interface PromptAnalyzerCardProps {
  analysis: PromptAnalysis
  userPrompt?: string
}

export default function PromptAnalyzerCard({ analysis, userPrompt }: PromptAnalyzerCardProps) {
  const { type, qualityScore, checklist, missingAttributes, suggestion, suggestedPrompt, examples } = analysis

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-400'
    if (score >= 50) return 'text-yellow-400'
    return 'text-red-400'
  }

  const getTypeTagColor = (type: string) => {
    switch (type) {
      case 'Detailed': return 'bg-green-500/10 text-green-400 border-green-500/20'
      case 'Descriptive': return 'bg-blue-500/10 text-blue-400 border-blue-500/20'
      default: return 'bg-violet-500/10 text-violet-400 border-violet-500/20'
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="bg-[#0a0414]/60 backdrop-blur-xl border border-violet-500/20 rounded-3xl p-5 md:p-6 shadow-2xl space-y-4"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-violet-500/10 pb-3">
        <div className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-violet-400 animate-pulse" />
          <h2 className="text-base font-bold text-white tracking-wide">
            🧠 Prompt Analyzer
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${getTypeTagColor(type)}`}>
            {type} Prompt
          </span>
          <div className="text-sm font-black flex items-center gap-1">
            <span className={getScoreColor(qualityScore)}>{qualityScore}</span>
            <span className="text-[hsl(var(--muted-foreground))] text-xs">/100</span>
          </div>
        </div>
      </div>

      {/* Checklist Grid */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
        {Object.entries(checklist).map(([key, value]) => (
          <div
            key={key}
            className={`flex items-center justify-center gap-1.5 p-2 rounded-xl border text-xs font-medium transition-all duration-300 ${
              value 
                ? 'bg-green-500/5 border-green-500/20 text-green-300' 
                : 'bg-red-500/5 border-red-500/10 text-red-500/70'
            }`}
          >
            {value ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
            <span className="capitalize">{key === 'environment' ? 'Mood' : key}</span>
          </div>
        ))}
      </div>

      {/* Comparison or Missing details if any */}
      {missingAttributes.length > 0 && (
        <div className="bg-red-500/5 border border-red-500/10 rounded-xl p-3 space-y-1.5">
          <h3 className="text-[10px] font-bold text-red-400 uppercase tracking-widest flex items-center gap-1">
             ⚠️ Missing Elements
          </h3>
          <div className="flex flex-wrap gap-1">
            {missingAttributes.map((attr, idx) => (
              <span key={idx} className="bg-red-500/10 text-red-400 text-[10px] font-bold px-2 py-0.5 rounded-md">
                {attr}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* AI Suggestion Box/Tip */}
      <div className="bg-violet-500/5 border border-violet-500/10 rounded-xl p-3.5 space-y-1">
        <h3 className="text-[10px] font-bold text-violet-300 uppercase tracking-widest flex items-center gap-1">
          <Sparkles className="w-3 h-3" /> AI Learning Tip
        </h3>
        <p className="text-gray-300 text-xs leading-relaxed italic">
          "{suggestion}"
        </p>
      </div>



      {/* Alternative Examples list */}
      {examples && examples.length > 0 && (
        <div className="bg-blue-500/5 border border-blue-500/10 rounded-xl p-3.5 space-y-1.5">
          <h3 className="text-[10px] font-bold text-blue-300 uppercase tracking-widest flex items-center gap-1">
             💡 Try Alternative Variations
          </h3>
          <ul className="list-disc list-inside space-y-1 text-gray-300 text-xs">
            {examples.map((ex, idx) => (
              <li key={idx} className="leading-relaxed">
                "{ex}"
              </li>
            ))}
          </ul>
        </div>
      )}
    </motion.div>
  )
}
