import React from 'react'
import { motion } from 'framer-motion'
import { Brain, CheckCircle2, XCircle, Sparkles, AlertTriangle, Lightbulb } from 'lucide-react'
import AudioButton from './AudioButton'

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
  targetPrompt?: string
}

export default function PromptAnalyzerCard({ analysis, userPrompt, targetPrompt }: PromptAnalyzerCardProps) {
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
      className="bg-[#0a0414]/60 backdrop-blur-xl border border-violet-500/20 rounded-3xl p-5 md:p-6 shadow-2xl space-y-5"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-violet-500/10 pb-3">
        <div className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-violet-400 animate-pulse" />
          <h2 className="text-sm font-bold text-white uppercase tracking-wider">
            Prompt Analyzer
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${getTypeTagColor(type)}`}>
            {type}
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
            className={`flex items-center justify-center gap-1.5 p-2.5 rounded-xl border text-xs font-medium transition-all duration-300 bg-white/[0.02] ${
              value 
                ? 'border-white/[0.08] text-gray-200' 
                : 'border-white/[0.03] text-gray-500'
            }`}
          >
            {value ? <CheckCircle2 className="w-3.5 h-3.5 text-green-400" /> : <XCircle className="w-3.5 h-3.5 text-red-400/80" />}
            <span className="capitalize">{key === 'environment' ? 'Mood' : key}</span>
          </div>
        ))}
      </div>

      {/* Comparison or Missing details if any */}
      {missingAttributes.length > 0 && (
        <div className="bg-white/[0.02] border border-white/[0.05] rounded-xl p-4 space-y-3">
          <h3 className="text-xs font-semibold text-white/80 uppercase tracking-wider flex items-center gap-1.5">
             <AlertTriangle className="w-4 h-4 text-red-400" /> Missing Elements
          </h3>
          <div className="flex flex-wrap gap-2">
            {missingAttributes.map((attr, idx) => (
              <span key={idx} className="bg-red-500/10 border border-red-500/20 text-red-300 text-xs font-medium px-2.5 py-1 rounded-md">
                {attr}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* AI Suggestion Box/Tip */}
      <div className="bg-white/[0.02] border border-white/[0.05] rounded-xl p-4 space-y-2 relative">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold text-white/80 uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-violet-400" /> AI Learning Tip
          </h3>
          <AudioButton text={suggestion} />
        </div>
        <p className="text-gray-300 text-sm leading-relaxed">
          {suggestion}
        </p>
      </div>

      {/* Alternative Examples list */}
      {examples && examples.length > 0 && (
        <div className="bg-white/[0.02] border border-white/[0.05] rounded-xl p-4 space-y-3 relative">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-white/80 uppercase tracking-wider flex items-center gap-1.5">
               <Lightbulb className="w-4 h-4 text-blue-400" /> Try Alternative Variations
            </h3>
            <AudioButton text={`Here are some alternative variations you could try. ${examples.join('. ')}`} />
          </div>
          <div className="space-y-2">
            {examples.map((ex, idx) => (
              <div key={idx} className="flex items-start gap-3 bg-white/[0.02] p-3 rounded-lg border border-white/[0.05]">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-2 flex-shrink-0" />
                <p className="text-gray-300 text-sm leading-relaxed">
                  "{ex}"
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  )
}
