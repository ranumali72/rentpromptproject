
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL;

// Updated interface to match sanitized API response
export interface CommunityGeneration {
  id: string;
  prompt: string;
  imageUrl: string;
  modelName: string;
  creatorName: string; // Kept for backward compat, but prefer user.user_name
  user?: {
    id: string;
    user_name: string;
    profileImage?: { url: string } | string;
  };
  likes: number;
  votes: number;
  createdAt: string;
}

// Use secure /gallery endpoint that only returns necessary data
export const fetchCommunityGenerations = async (page = 1, limit = 10) => {
  try {
    const response = await axios.get(`${API_URL}/api/community-generations/gallery`, {
      params: {
        page,
        limit,
        status: 'published',
        sort: '-createdAt'
      }
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching community generations:", error);
    return { docs: [] };
  }
};

export const fetchTrendingGenerations = async (limit = 10, page = 1) => {
    try {
      const response = await axios.get(`${API_URL}/api/community-generations/gallery`, {
        params: {
          page,
          limit,
          status: 'published',
          sort: '-likes'
        }
      });
      return response.data;
    } catch (error) {
      console.error("Error fetching trending generations:", error);
      return { docs: [] };
    }
  };

export const fetchTopRatedGenerations = async (limit = 10, page = 1) => {
    try {
      const response = await axios.get(`${API_URL}/api/community-generations/gallery`, {
        params: {
          page,
          limit,
          status: 'published',
          sort: '-votes'
        }
      });
      return response.data;
    } catch (error) {
      console.error("Error fetching top rated generations:", error);
      return { docs: [] };
    }
  };

export const fetchBattlePairs = async () => {
  // Backend filters out already-voted battles
  try {
    const response = await axios.get(`${API_URL}/api/community-generations/get-battle-pairs?t=${Date.now()}`, {
      withCredentials: true
    });
    
    return response.data.pair; // Returns null if no battles available
  } catch (error) {
    console.error("Error fetching battle pairs:", error);
    return null;
  }
};


export const trackRemix = async (id: string) => {
    try {
        const response = await axios.post(`${API_URL}/api/community-generations/remix`, { id }, { withCredentials: true });
        return response.data;
    } catch (error) {
        console.error("Error tracking remix:", error);
        // Don't block UI if tracking fails
        return null;
    }
};

export const voteBattle = async (leftId: string, rightId: string, winner: 'left' | 'right') => {
    try {
        const response = await axios.post(
            `${API_URL}/api/community-generations/vote-battle`, 
            { leftId, rightId, winner },
            { withCredentials: true }
        );
        return response.data;
    } catch (error: any) {
        // Check if already voted
        if (error.response?.data?.alreadyVoted) {
            return { error: 'Already voted on this battle', alreadyVoted: true };
        }
        console.error("Error voting in battle:", error);
        throw error;
    }
};

export const reportGeneration = async (id: string, reason: 'inappropriate' | 'spam' | 'copyright' | 'other') => {
    try {
        const response = await axios.post(
            `${API_URL}/api/community-generations/report`,
            { id, reason },
            { withCredentials: true }
        );
        return response.data;
    } catch (error) {
        console.error("Error reporting generation:", error);
        throw error;
    }
};

export const revealPrompt = async (id: string) => {
    try {
        const response = await axios.post(
            `${API_URL}/api/community-generations/reveal-prompt`,
            { id },
            { withCredentials: true }
        );
        return response.data;
    } catch (error) {
        console.error("Error revealing prompt:", error);
        throw error;
    }
};

// Deprecated: Use voteBattle instead
export const likeGeneration = async (id: string) => {
    console.warn('likeGeneration is deprecated, use voteBattle instead');
    return trackRemix(id);
};

// Helper to convert URL to Blob
const urlToBlob = async (url: string) => {
    const response = await fetch(url);
    const blob = await response.blob();
    return blob;
};

export const publishGeneration = async (data: {
    prompt: string;
    images: string[]; 
    modelId: string;
}) => {
    try {
        // 1. Get Current User (to ensure we have the ID)
        const userRes = await axios.get(`${API_URL}/api/users/meapi`, { withCredentials: true });
        const userId = userRes.data.data.id;

        if (!userId) throw new Error("User not authenticated");

        const imageUrl = data.images[0];
        
        // 2. Upload image (or reuse existing if R2 URL)
        // Backend can fetch from any URL (temp providers, R2, etc.)
        const uploadRes = await axios.post(`${API_URL}/api/upload-from-url`, {
            url: imageUrl,
            alt: data.prompt.slice(0, 50),
            mediaType: 'image'
        }, { withCredentials: true });

        const mediaId = uploadRes.data.mediaId;
        
        // 3. Check for duplicate - prevent same user publishing same image multiple times
        const duplicateCheck = await axios.get(`${API_URL}/api/community-generations`, {
            params: {
                where: {
                    and: [
                        { user: { equals: userId } },
                        { 'images.image': { equals: mediaId } }
                    ]
                },
                limit: 1
            },
            withCredentials: true
        });

        if (duplicateCheck.data?.docs?.length > 0) {
            throw new Error("You have already published this image to the community");
        }

        // 4. Create Community Generation with media ID
        const response = await axios.post(`${API_URL}/api/community-generations`, {
           prompt: data.prompt,
           model: data.modelId,
           images: [{ image: mediaId }],
           user: userId,
           status: 'fresh'
        }, { withCredentials: true });

        return response.data;
    } catch (error: any) {
        console.error("Error publishing:", error);
        // Re-throw with better error message
        if (error.message?.includes("already published")) {
            throw error;
        }
        throw new Error(error.response?.data?.message || error.message || "Failed to publish");
    }
}

// Fetch user's remixed generations
export const getMyRemixes = async (page = 1, limit = 12) => {
    try {
        const response = await axios.get(`${API_URL}/api/community-generations/my-remixes`, {
            params: { page, limit },
            withCredentials: true
        });
        return response.data;
    } catch (error: any) {
        console.error("Error fetching my remixes:", error);
        // Return empty if unauthorized (not logged in)
        if (error.response?.status === 401) {
            return { docs: [], totalDocs: 0 };
        }
        return { docs: [] };
    }
};




export const fetchTopEarners = async (page = 1, limit = 13) => {
    try {
        const response = await axios.get(`${API_URL}/api/community-generations/top-earners`, {
            params: { page, limit }
        });
        return response.data.data;
    } catch (error) {
        console.error("Error fetching top earners:", error);
        return [];
    }
};

// ------------------------------------------------------------------
// Time-Based Leaderboard Service
// ------------------------------------------------------------------

export interface LeaderboardUser {
    id: string;
    name: string;
    username: string;
    avatar?: { url: string } | string;
    earnings: number;
}

export interface LeaderboardGeneration {
    id: string;
    imageUrl: string;
    prompt: string;
    votes: number;
    totalVotes: number;
    creatorName: string;
    creatorUsername: string;
    user?: any;
}

export const fetchLeaderboardStats = async (
    metric: 'earners' | 'voted',
    period: 'week' | 'month' | 'all',
    limit: number = 10,
    page: number = 1
): Promise<{ success: boolean; data: LeaderboardUser[] | LeaderboardGeneration[] }> => {
    try {
        const response = await axios.get(`${API_URL}/api/community-generations/leaderboard-stats`, {
            params: {
              metric,
              period,
              limit,
              page
            },
            headers: {
                'Content-Type': 'application/json',
            }
        });

        // Axios throws on 4xx/5xx by default usually, but checking data structure is good
        return response.data;
    } catch (error) {
        console.error("Failed to fetch leaderboard stats:", error);
        return { success: false, data: [] };
    }
};

export const getMyRank = async (): Promise<{ rank: number; joulesToNext: number; nextTier: string }> => {
    // Mock implementation until backend is ready
    return {
        rank: Math.floor(Math.random() * 100) + 10,
        joulesToNext: Math.floor(Math.random() * 50) + 5,
        nextTier: 'Top 50'
    };
};
