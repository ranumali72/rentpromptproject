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

export const startGameRound = async (
    difficulty: 'easy' | 'medium' | 'hard',
    category?: string,
    guestToken?: string | null,
    gameName: string = 'say-what-you-see',
) => {
    const res = await fetchWithAuth(`${BACKEND_URL}/api/game/start`, {
        method: 'POST',
        body: JSON.stringify({ difficulty, category, guestToken: guestToken || undefined, gameName }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Failed to start round')
    return data
}

export const generateGameImage = async (
    roundId: string,
    userPrompt: string,
    guestToken?: string | null,
) => {
    const res = await fetchWithAuth(`${BACKEND_URL}/api/game/generate`, {
        method: 'POST',
        body: JSON.stringify({ roundId, userPrompt, guestToken: guestToken || undefined }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Failed to generate image')
    return data
}

export const checkStartStatus = async (
    roundId: string,
    guestToken?: string | null,
) => {
    const res = await fetchWithAuth(`${BACKEND_URL}/api/game/start-status`, {
        method: 'POST',
        body: JSON.stringify({ roundId, guestToken: guestToken || undefined }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Failed to check round status')
    return data
}

export const checkGenerateStatus = async (
    roundId: string,
    guestToken?: string | null,
) => {
    const res = await fetchWithAuth(`${BACKEND_URL}/api/game/generate-status`, {
        method: 'POST',
        body: JSON.stringify({ roundId, guestToken: guestToken || undefined }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Failed to check image generation status')
    return data
}

export const compareGameRound = async (
    roundId: string,
    guestToken?: string | null,
) => {
    const res = await fetchWithAuth(`${BACKEND_URL}/api/game/compare`, {
        method: 'POST',
        body: JSON.stringify({ roundId, guestToken: guestToken || undefined }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Failed to compare round')
    return data
}

export const getGameHint = async (
    roundId: string,
    guestToken?: string | null,
) => {
    const res = await fetchWithAuth(`${BACKEND_URL}/api/game/hint`, {
        method: 'POST',
        body: JSON.stringify({ roundId, guestToken: guestToken || undefined }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Failed to load hint')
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

export const fetchTrialStatus = async (guestToken?: string | null) => {
    const url = guestToken
        ? `${BACKEND_URL}/api/game/trial-status?gt=${encodeURIComponent(guestToken)}`
        : `${BACKEND_URL}/api/game/trial-status`
    const res = await fetchWithAuth(url)
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Failed to load trial status')
    return data
}

export const fetchGameConfig = async (gameName: string) => {
    const res = await fetchWithAuth(`${BACKEND_URL}/api/game/config?game=${encodeURIComponent(gameName)}`)
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Failed to load game config')
    return data
}

export const startDailyChallenge = async () => {
    const res = await fetchWithAuth(`${BACKEND_URL}/api/game/daily-start`, {
        method: 'POST',
        body: JSON.stringify({}),
    })
    const data = await res.json()
    if (!res.ok) {
        const err = new Error(data.error || 'Failed to start daily challenge') as Error & { status?: number }
        err.status = res.status
        throw err
    }
    return data
}

export const fetchDailyLeaderboard = async (limit = 20, offset = 0, yesterdayOffset = 0) => {
    const res = await fetchWithAuth(
        `${BACKEND_URL}/api/game/daily-leaderboard?limit=${limit}&offset=${offset}&yesterdayOffset=${yesterdayOffset}`,
    )
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Failed to load daily leaderboard')
    return data
}

export const syncGuestTrialState = async (guestToken: string) => {
    const res = await fetchWithAuth(`${BACKEND_URL}/api/game/trial-sync`, {
        method: 'POST',
        body: JSON.stringify({ guestToken }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Failed to sync trial state')
    return data
}
