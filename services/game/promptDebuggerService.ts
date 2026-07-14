"use client"

const BACKEND_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL || "http://localhost:3001"

const fetchWithAuth = async (url: string, options: RequestInit = {}) => {
  return fetch(url, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  })
}

export const startPromptDebuggerRound = async (level: number, guestToken?: string | null) => {
  const res = await fetchWithAuth(`${BACKEND_URL}/api/game/prompt-debugger/start`, {
    method: "POST",
    body: JSON.stringify({ level, guestToken: guestToken || undefined }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || "Failed to start round")
  return data
}

export const runPromptDebuggerRound = async (
  roundId: string,
  newPrompt: string,
  selfTags: string[],
  guestToken?: string | null,
) => {
  const res = await fetchWithAuth(`${BACKEND_URL}/api/game/prompt-debugger/run`, {
    method: "POST",
    body: JSON.stringify({ roundId, newPrompt, selfTags, guestToken: guestToken || undefined }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || "Failed to score prompt")
  return data
}

export const answerPromptDebuggerRound = async (
  roundId: string,
  answer: any,
  guestToken?: string | null,
) => {
  const res = await fetchWithAuth(`${BACKEND_URL}/api/game/prompt-debugger/answer`, {
    method: "POST",
    body: JSON.stringify({ roundId, answer, guestToken: guestToken || undefined }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || "Failed to grade answer")
  return data
}

export const detectPromptDebuggerBugs = async (
  roundId: string,
  selectedIndices: number[],
  guestToken?: string | null,
) => {
  const res = await fetchWithAuth(`${BACKEND_URL}/api/game/prompt-debugger/detect-bugs`, {
    method: "POST",
    body: JSON.stringify({ roundId, selectedIndices, guestToken: guestToken || undefined }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || "Failed to grade bug detection")
  return data
}

export const submitPromptDebuggerRound = async (roundId: string, guestToken?: string | null) => {
  const res = await fetchWithAuth(`${BACKEND_URL}/api/game/prompt-debugger/submit`, {
    method: "POST",
    body: JSON.stringify({ roundId, guestToken: guestToken || undefined }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || "Failed to submit round")
  return data
}

export const fetchPromptDebuggerLeaderboard = async (type: "global" | "weekly" = "global", limit = 20) => {
  const res = await fetchWithAuth(
    `${BACKEND_URL}/api/game/prompt-debugger/leaderboard?type=${type}&limit=${limit}`,
  )
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || "Failed to load leaderboard")
  return data
}

export const fetchMyPromptDebuggerStats = async () => {
  const res = await fetchWithAuth(`${BACKEND_URL}/api/game/prompt-debugger/my-stats`)
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || "Failed to load stats")
  return data
}

export const fetchPromptDebuggerTrialStatus = async (guestToken?: string | null) => {
  const url = guestToken
    ? `${BACKEND_URL}/api/game/prompt-debugger/trial-status?gt=${encodeURIComponent(guestToken)}`
    : `${BACKEND_URL}/api/game/prompt-debugger/trial-status`
  const res = await fetchWithAuth(url)
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || "Failed to load trial status")
  return data
}
