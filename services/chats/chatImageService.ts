/**
 * Chat Image Upload Service
 * 
 * Uploads base64 images to the media collection and returns permanent URLs.
 * Used for storing chat input images that can be displayed in history.
 */

const API_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL;

export interface UploadResult {
    success: boolean;
    url?: string;
    mediaId?: string;
    error?: string;
}

/**
 * Upload a base64 image to the media collection
 * @param base64 - The base64 image data (can include data URL prefix)
 * @param alt - Optional alt text for the image
 * @returns The permanent URL for the uploaded image
 */
export const uploadChatImage = async (base64: string, alt?: string): Promise<UploadResult> => {
    try {
        const response = await fetch(`${API_URL}/api/upload-from-base64`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                base64,
                alt: alt || 'Chat input image',
            }),
            credentials: 'include',
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Failed to upload image');
        }

        const data = await response.json();
        return {
            success: true,
            url: data.url,
            mediaId: data.mediaId,
        };
    } catch (error: any) {
        console.error('[ChatImageUpload] Error:', error.message);
        return {
            success: false,
            error: error.message,
        };
    }
};

/**
 * Upload multiple base64 images and return their permanent URLs
 * @param images - Array of base64 image strings
 * @returns Array of permanent URLs (failed uploads will be empty strings)
 */
export const uploadChatImages = async (images: string[]): Promise<string[]> => {
    const results = await Promise.all(
        images.map(async (base64) => {
            const result = await uploadChatImage(base64);
            return result.url || '';
        })
    );
    return results;
};
