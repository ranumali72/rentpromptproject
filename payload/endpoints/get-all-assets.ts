// src/server/api/get-user-assets.ts
import { PayloadRequest } from "payload/types";
import { Response } from "express";

export const getUserAssets = async (req: PayloadRequest, res: Response) => {
  // Removed page and limit from destructuring req.query as they are not needed

  try {
    // 1. Authenticate User: Ensure only logged-in users can access their assets
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const userId = req.user.id;

    // 2. Fetch Assets using Payload's find method
    const assets = await req.payload.find({
      collection: "myassets",
      where: {
        user: {
          equals: userId, // CRITICAL: Filter by the current user's ID to prevent data leakage
        },
      },
      depth: 1, 
      limit: 0,
    });

    //. Handle case where no assets are found for the user
    if (!assets || assets.docs.length === 0) {
      return res.status(200).json({ success: true, data: [], message: "No assets found for this user." });
    }

    // 4. Map and filter the returned data to include only desired fields
    const AllUserAssets = assets.docs.map((asset: any) => ({
      id: asset.id,
      media: { // Structure for media object
        id: asset.media?.id,
        url: asset.media?.url,
        filename: asset.media?.filename,
        mimeType: asset.media?.mimeType,
        filesize: asset.media?.filesize,
      },
      mediaType: asset.mediaType,
      user: { 
        id: asset.user?.id,
      },
      source: asset.source,
      sourceName: asset.sourceName,
      createdAt: asset.createdAt,
      updatedAt: asset.updatedAt,
    }));

    // 5. Return the filtered assets. Pagination info is now optional.
    return res
      .status(200)
      .json({
        success: true,
        data: AllUserAssets,
    
       
      });

  } catch (error) {
    console.error("Error fetching user assets:", error);
    return res.status(500).json({ error: "Error fetching user assets" });
  }
};