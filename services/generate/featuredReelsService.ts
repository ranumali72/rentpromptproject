import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL;

export interface FeaturedReelMedia {
  id: string;
  url: string;
  mimeType?: string;
  width?: number;
  height?: number;
  alt?: string;
}

export interface FeaturedReel {
  id: string;
  title: string;
  prompt?: string;
  mediaType: 'image' | 'video';
  media: FeaturedReelMedia;
  thumbnail?: FeaturedReelMedia;
  modelName?: string;
  allowImageInput?: boolean;
  weekOf: string;
  order: number;
  isActive: boolean;
}

export const fetchFeaturedReels = async (): Promise<FeaturedReel[]> => {
  try {
    const response = await axios.get(`${API_URL}/api/featured-reels`, {
      params: {
        'where[isActive][equals]': true,
        sort: 'order',
        depth: 1,
        limit: 50,
      },
    });
    return response.data?.docs ?? [];
  } catch (error) {
    console.error('Failed to fetch featured reels:', error);
    return [];
  }
};
