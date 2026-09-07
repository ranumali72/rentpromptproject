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
export const uploadChatImage = async (
    base64: string,
    alt?: string,
    timeoutMs = 60000
): Promise<UploadResult> => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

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
            signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
            const error = await response.json().catch(() => ({}));
            throw new Error(error.message || `Upload failed (Status ${response.status})`);
        }

        const data = await response.json();
        if (data.success && data.url) {
            return {
                success: true,
                url: data.url,
                mediaId: data.mediaId,
            };
        }
        throw new Error(data.message || 'Upload failed — no URL returned');
    } catch (error: any) {
        clearTimeout(timeoutId);
        const isTimeout = error.name === 'AbortError' || error.message?.includes('aborted');
        const errorMessage = isTimeout
            ? 'Upload timed out. Please try uploading the image again.'
            : (error.message || 'Failed to upload image');

        console.error('[ChatImageUpload] Error:', errorMessage);
        return {
            success: false,
            error: errorMessage,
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
