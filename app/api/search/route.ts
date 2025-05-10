import { getPayloadClient } from '@/server/get-payload';
import { NextResponse } from 'next/server';

const COLLECTION_SEARCH_FIELDS = {
  rapps: ['name', 'description'], // Search name, description, tags
  products: ['name', 'description',], // Different field names
  blogs: ['title', 'content',], // Different field names
  bounties: ['title', 'content',], // Different field names
  courses: ['title', 'description',], // Different field names
  // Add other collections...
};


export async function GET(req: Request) {
  try {

    const { searchParams } = new URL(req.url);
    const query = searchParams.get('q');

    if (!query) {
      return NextResponse.json(
        { error: 'Search query is required' },
        { status: 400 }
      );
    }

    const payload = await getPayloadClient();
    const collections = ['rapps', 'models', 'blogs', 'products', 'bounties', 'courses'];
    const results = [];

    // Search across all collections
    for (const collection of collections) {
      const { docs } = await payload.find({
        collection,
        where: {
          or: [
            { name: { contains: query } }, // Searches title
            { description: { contains: query } }, // Searches description
            // Add other fields if needed
          ],
        },
        limit: 0, // Limits results per collection
      });

      results.push(
        ...docs.map((doc) => ({
          id: doc.id,
          title: doc.name,
          slug: doc.slug,
          type: collection, // 'blogs', 'bounties', etc.
          url: `/${collection}/${doc.slug}`, // Direct URL
        }))
      );
    }

    return NextResponse.json({ results });

  } catch (err) {
    console.error('Search error:', err);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}