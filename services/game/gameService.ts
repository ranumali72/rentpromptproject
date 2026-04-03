"use client"

const BACKEND_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL || 'http://localhost:3001'

const fetchWithAuth = async (url: string, options: RequestInit = {}) => {
    return fetch(url, {
        ...options,
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
            ...(options.headers || {}),
        },
    })
}

export const startGameRound = async (difficulty: 'easy' | 'medium' | 'hard', category?: string) => {
    const res = await fetchWithAuth(`${BACKEND_URL}/api/game/start`, {
        method: 'POST',
        body: JSON.stringify({ difficulty, category }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Failed to start round')
    return data
}

export const generateGameImage = async (roundId: string, userPrompt: string) => {
    const res = await fetchWithAuth(`${BACKEND_URL}/api/game/generate`, {
        method: 'POST',
        body: JSON.stringify({ roundId, userPrompt }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Failed to generate image')
    return data
}

export const compareGameRound = async (roundId: string) => {
    const res = await fetchWithAuth(`${BACKEND_URL}/api/game/compare`, {
        method: 'POST',
        body: JSON.stringify({ roundId }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Failed to compare round')
    return data
}

export const fetchGameLeaderboard = async (type: 'global' | 'weekly' = 'global', limit = 20) => {
    const res = await fetchWithAuth(`${BACKEND_URL}/api/game/leaderboard?type=${type}&limit=${limit}`)
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Failed to load leaderboard')
    return data
}

export const fetchMyGameStats = async () => {
    const res = await fetchWithAuth(`${BACKEND_URL}/api/game/my-stats`)
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Failed to load stats')
    return data
}

export const fetchStrikeInfo = async () => {
    const res = await fetchWithAuth(`${BACKEND_URL}/api/game/strike-info`)
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Failed to load strike info')
    return data
}

export const fetchGameDashboardStats = async () => {
    const res = await fetchWithAuth(`${BACKEND_URL}/api/game/dashboard-stats`)
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Failed to load dashboard stats')
    return data
}

