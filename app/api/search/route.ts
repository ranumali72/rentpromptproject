// file name - route.ts
import { getPayloadClient } from '@/server/get-payload';
import { NextResponse } from 'next/server';
import slugify from 'slugify'; // Slugify library import

// COLLECTION_CONFIG (Pehle jaisa hi, koi badlav nahi)
const COLLECTION_CONFIG = {
  rapps: {
    searchFields: ['name', 'description', 'modelType'],
    approvalField: 'status',
    approvalValue: 'approved',
    titleField: 'name',
    imageField: 'images',
    descriptionField: 'description',
    requiresApproval: true,
    type: 'ai-apps'
  },
  models: {
    searchFields: ['name', 'description', 'type', 'provider'],
    titleField: 'name',
    imageField: 'modelImage',
    descriptionField: 'description',
    requiresApproval: false,
    type: 'generate'
  },
  blogs: {
    searchFields: ['title', 'content'],
    approvalField: 'status',
    approvalValue: 'approved',
    titleField: 'title',
    imageField: 'images',
    descriptionField: 'content',
    requiresApproval: true,
    type: 'blog'
  },
  products: {
    searchFields: ['name', 'description'],
    approvalField: 'approvedForSale',
    approvalValue: 'approved',
    titleField: 'name',
    imageField: 'images',
    descriptionField: 'description',
    requiresApproval: true,
    type: 'product'
  },
  bounties: {
    searchFields: ['title', 'content'],
    approvalField: 'status',
    approvalValue: 'approved',
    titleField: 'title',
    imageField: null,
    descriptionField: 'content',
    requiresApproval: true,
    type: 'bounties'
  },
  users: {
    searchFields: ['user_name', 'email', 'genInfo.profession'],
    titleField: 'user_name',
    imageField: 'profileImage',
    descriptionField: 'genInfo.profession',
    requiresApproval: false,
    type: 'users'
  },
  // courses: { /* ... */ },
};

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get('q');

    if (!query || query.trim().length < 2) {
      return NextResponse.json({ results: [] });
    }

    const payload = await getPayloadClient();
    const collectionsToSearch = Object.entries(COLLECTION_CONFIG);

    const searchPromises = collectionsToSearch.map(async ([collectionName, config]) => {

      const whereConditions: any[] = [];
      // ... (where conditions logic unchanged)
      whereConditions.push({
        or: config.searchFields.map(field => ({
          [field]: { contains: query }
        }))
      });
      if (config.requiresApproval) {
         if ('approvalField' in config && 'approvalValue' in config && config.approvalField && config.approvalValue) {
             whereConditions.push({
               [config.approvalField]: { equals: config.approvalValue }
             });
         } else {
              console.warn(`Approval required but configuration missing for collection: ${collectionName}`);
         }
      }
      const whereClause = { and: whereConditions };

      try {
        const { docs } = await payload.find({
          collection: collectionName as any,
          where: whereClause,
          limit: 5,
          depth: 1,
        });

        return docs.map((doc: any) => {
          let imageUrl: string | undefined = undefined;
          const imageFieldName = config.imageField;
          // --- Image URL Extraction Logic (unchanged) ---
          if (imageFieldName && doc[imageFieldName]) {
            const imageFieldData = doc[imageFieldName];
            if ((collectionName === 'rapps' && imageFieldName === 'images' ||
                 collectionName === 'models' && imageFieldName === 'modelImage' ||
                 collectionName === 'blogs' && imageFieldName === 'images' ||
                 collectionName === 'products' && imageFieldName === 'images')
                && Array.isArray(imageFieldData) && imageFieldData.length > 0)
            {
                const firstImageObject = imageFieldData[0];
                if (firstImageObject?.image && typeof firstImageObject.image === 'object' && firstImageObject.image?.url) {
                    imageUrl = firstImageObject.image.url;
                }
            }
            else if (typeof imageFieldData === 'object' && imageFieldData !== null && imageFieldData?.url) {
                imageUrl = imageFieldData.url;
            }
            else if (typeof imageFieldData === 'string' && imageFieldData.startsWith('http')) {
                 imageUrl = imageFieldData;
            }
          }

          let description: string | undefined = undefined;
          // --- Description Extraction Logic (unchanged) ---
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

          let title: string = 'Untitled';
          // --- Title Extraction Logic (unchanged) ---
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

          // --- SLUG LOGIC FOR URL ---
          let slugForUrl: string;
          if (collectionName === 'users') {
              if (typeof doc.user_name === 'string' && doc.user_name.trim() !== '') {
                  // ***** MODIFIED SLUGIFY CALL *****
                  slugForUrl = slugify(doc.user_name.trim(), {
                    lower: true,    // sabko lowercase karega
                    strict: true,   // special characters hatayega
                    replacement: '' // spaces (aur anya replaceable characters) ko empty string se badlega (dash nahi)
                  });
                  // ***** END OF MODIFIED SLUGIFY CALL *****
              } else if (typeof doc.slug === 'string' && doc.slug.trim() !== '') {
                  slugForUrl = doc.slug.trim();
              } else {
                  slugForUrl = doc.id;
                  console.warn(`User (ID: ${doc.id}) missing user_name and slug for URL. Using ID.`);
              }
          } else {
              slugForUrl = (typeof doc.slug === 'string' && doc.slug.trim() !== '') ? doc.slug.trim() : doc.id;
          }
          // --- END OF SLUG LOGIC ---

          const pathTypeSegment = config.type || collectionName;
          let url: string;

          if (collectionName === 'models' && typeof doc.type === 'string' && doc.type.trim() !== '') {
              url = `/${pathTypeSegment}/${doc.type.toLowerCase().trim()}/${slugForUrl}`;
          } else {
              url = `/${pathTypeSegment}/${slugForUrl}`;
          }

          const resultType = config.type || collectionName;

          let specificType: string | undefined = undefined;
          if (collectionName === 'models' && typeof doc.type === 'string') {
              specificType = doc.type;
          }

          return {
            id: doc.id,
            title: title,
            slug: slugForUrl,
            type: resultType,
            url: url,
            image: imageUrl,
            description: description,
            specificType: specificType,
          };
        });
      } catch (e) {
        console.error(`Error searching in collection '${collectionName}' with query '${query}':`, e);
        return [];
      }
    });

    const resultsArrays = await Promise.all(searchPromises);
    const combinedResults = resultsArrays.flat();

    return NextResponse.json({ results: combinedResults });

  } catch (err) {
    console.error('Global search error in GET /api/search:', err);
    return NextResponse.json(
      { error: 'Internal server error during search execution' },
      { status: 500 }
    );
  }
}