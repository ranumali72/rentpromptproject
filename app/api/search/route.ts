// file name - app/api/search/route.ts
import { NextResponse } from 'next/server';

// Type definition for collection config (for URL/display logic only)
type CollectionConfig = {
  titleField: string;
  imageField: string | null;
  descriptionField: string;
  type: string;
  uiTypeLabel: string;
};

// COLLECTION_CONFIG for URL generation and display logic
const COLLECTION_CONFIG: Record<string, CollectionConfig> = {
  rapps: {
    titleField: 'name',
    imageField: 'images',
    descriptionField: 'description',
    type: 'ai-apps',
    uiTypeLabel: 'AI-App'
  },
  models: {
    titleField: 'name',
    imageField: 'modelImage',
    descriptionField: 'description',
    type: 'generate',
    uiTypeLabel: 'Model'
  },
  blogs: {
    titleField: 'title',
    imageField: 'images',
    descriptionField: 'content',
    type: 'blog',
    uiTypeLabel: 'Blog'
  },
  products: {
    titleField: 'name',
    imageField: 'images',
    descriptionField: 'description',
    type: 'product',
    uiTypeLabel: 'Product'
  },
  users: {
    titleField: 'user_name',
    imageField: 'profileImage',
    descriptionField: 'genInfo.profession',
    type: 'users',
    uiTypeLabel: 'User'
  },
};

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get('q');
    const log = searchParams.get('log'); // Extract log param

    if (!query || query.trim().length < 2) {
      return NextResponse.json({ results: [] });
    }

    // Call Payload CMS global search endpoint
    const payloadResponse = await fetch(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/globalSearch?query=${encodeURIComponent(query)}&log=${log || 'false'}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (!payloadResponse.ok) {
      throw new Error(`Payload search failed: ${payloadResponse.statusText}`);
    }

    const { results: payloadResults } = await payloadResponse.json();

    // Transform results for frontend
    const transformedResults = payloadResults.map((doc: any) => {
      const collectionName = doc._collection;
      const config = COLLECTION_CONFIG[collectionName];

      if (!config) {
        console.warn(`No config found for collection: ${collectionName}`);
        return null;
      }

      // --- Image URL Extraction Logic ---
      let imageUrl: string | undefined = undefined;
      const imageFieldName = config.imageField;

      if (imageFieldName && doc[imageFieldName]) {
        const imageFieldData = doc[imageFieldName];
        
        // Handle array of image objects (rapps, blogs, products)
        if (Array.isArray(imageFieldData) && imageFieldData.length > 0) {
          const firstImageObject = imageFieldData[0];
          if (firstImageObject?.image && typeof firstImageObject.image === 'object' && firstImageObject.image?.url) {
            imageUrl = firstImageObject.image.url;
          }
        }
        // Handle object with url property
        else if (typeof imageFieldData === 'object' && imageFieldData !== null && imageFieldData?.url) {
          imageUrl = imageFieldData.url;
        }
        // Handle direct URL string
        else if (typeof imageFieldData === 'string' && imageFieldData.startsWith('http')) {
          imageUrl = imageFieldData;
        }
      }

      // --- Description Extraction Logic ---
      let description: string | undefined = undefined;
      if (config.descriptionField) {
        const descriptionParts = config.descriptionField.split('.');
        let currentDesc: any = doc;
        for (const part of descriptionParts) {
          if (currentDesc && typeof currentDesc === 'object' && part in currentDesc) {
            currentDesc = currentDesc[part];
          } else {
            currentDesc = undefined;
            break;
          }
        }
        if (typeof currentDesc === 'string') {
          description = currentDesc;
        }
      }

      // --- Title Extraction Logic ---
      let title: string = 'Untitled';
      if (config.titleField) {
        const titleParts = config.titleField.split('.');
        let currentTitle: any = doc;
        for (const part of titleParts) {
          if (currentTitle && typeof currentTitle === 'object' && part in currentTitle) {
            currentTitle = currentTitle[part];
          } else {
            currentTitle = undefined;
            break;
          }
        }
        if (typeof currentTitle === 'string') {
          title = currentTitle;
        }
      }

      // --- Slug Logic for URL ---
      let slugForUrl: string;
      if (collectionName === 'users') {
        if (typeof doc.user_name === 'string' && doc.user_name.trim() !== '') {
          slugForUrl = doc.user_name.trim();
        } else if (typeof doc.slug === 'string' && doc.slug.trim() !== '') {
          slugForUrl = doc.slug.trim();
        } else {
          slugForUrl = doc.id;
          console.warn(`User (ID: ${doc.id}) missing user_name and slug for URL. Using ID.`);
        }
      } else {
        slugForUrl = (typeof doc.slug === 'string' && doc.slug.trim() !== '') ? doc.slug.trim() : doc.id;
      }

      // --- URL and Path Type Logic ---
      const pathTypeForUrl = config.type || collectionName;
      let url: string;
      const docModelSpecificTypeRaw = (collectionName === 'models' && typeof doc.type === 'string' && doc.type.trim() !== '') ? doc.type.trim() : undefined;

      // Modified URL logic for models
      if (collectionName === 'models' && docModelSpecificTypeRaw) {
        let modelTypePathSegment = docModelSpecificTypeRaw.toLowerCase();

        // If actual model type is 'vision', use 'text' for URL path
        if (modelTypePathSegment === 'vision') {
          modelTypePathSegment = 'text';
        }

        if (modelTypePathSegment === 'text') {
          // For 'text' and 'vision' (converted to text) models
          url = `/${pathTypeForUrl}/${modelTypePathSegment}`;
        } else {
          // For other models (audio, image, video, etc.)
          url = `/${pathTypeForUrl}/${modelTypePathSegment}/${slugForUrl}`;
        }
      } else {
        // For all other collections
        url = `/${pathTypeForUrl}/${slugForUrl}`;
      }

      // --- UI Display Type Logic ---
      let uiDisplayTypeForSuggestion: string;
      if (collectionName === 'models' && docModelSpecificTypeRaw) {
        uiDisplayTypeForSuggestion = `${pathTypeForUrl}-${docModelSpecificTypeRaw.toLowerCase()}`;
      } else {
        uiDisplayTypeForSuggestion = config.uiTypeLabel || pathTypeForUrl;
      }

      return {
        id: doc.id,
        title: title,
        slug: slugForUrl,
        type: pathTypeForUrl,
        url: url,
        image: imageUrl,
        description: description,
        specificType: docModelSpecificTypeRaw,
        uiDisplayType: uiDisplayTypeForSuggestion,
      };
    }).filter(Boolean); // Remove any null results

    return NextResponse.json({ results: transformedResults });

  } catch (err) {
    console.error('Global search error in GET /api/search:', err);
    return NextResponse.json(
      { error: 'Internal server error during search execution' },
      { status: 500 }
    );
  }
}