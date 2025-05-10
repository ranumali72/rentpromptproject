import { getPayloadClient } from '@/server/get-payload';
import { NextResponse } from 'next/server';

// Define search fields and approval conditions for each collection
const COLLECTION_CONFIG = {
  rapps: {
    searchFields: ['name', 'description', 'modelType'],
    approvalField: 'status',
    approvalValue: 'approved',
    titleField: 'name',
    requiresApproval: true,
    type: 'ai-apps'
  },
  models: {
    searchFields: ['name', 'description'],
    titleField: 'name',
    requiresApproval: false,
    type: 'generate'
  },
  blogs: {
    searchFields: ['title', 'content'],
    approvalField: 'status',
    approvalValue: 'approved',
    titleField: 'title',
    requiresApproval: true,
    type: 'blogs'
  },
  products: {
    searchFields: ['name', 'description'],
    approvalField: 'approvedForSale',
    approvalValue: 'approved',
    titleField: 'name',
    requiresApproval: true,
    type: 'product'
  },
  bounties: {
    searchFields: ['title', 'content'],
    approvalField: 'status',
    approvalValue: 'approved',
    titleField: 'title',
    requiresApproval: true,
    type: 'bounties'
  },
  courses: {
    searchFields: ['title', 'description'],
    approvalField: 'status',
    approvalValue: 'approved',
    titleField: 'title',
    requiresApproval: true,
    type: 'courses'
  },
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
    const collections = Object.keys(COLLECTION_CONFIG);
    const results = [];

    // Search across all collections
    for (const collection of collections) {
      const config = COLLECTION_CONFIG[collection];
      
      // Start building the where clause
      const whereConditions: any[] = [];
      
      // Add search conditions
      whereConditions.push({
        or: config.searchFields.map(field => ({
          [field]: { contains: query }
        }))
      });

      // Add approval condition only if required
      if (config.requiresApproval) {
        whereConditions.push({
          [config.approvalField]: { equals: config.approvalValue }
        });
      }

      const whereClause = {
        and: whereConditions
      };

      const { docs } = await payload.find({
        collection,
        where: whereClause,
        limit: 10,
      });

      results.push(
        ...docs.map((doc) => ({
          id: doc.id,
          title: doc[config.titleField],
          slug: doc.slug,
          type: collection,
          url: `/${config.type}/${doc.slug}`,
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