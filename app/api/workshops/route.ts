import { NextRequest, NextResponse } from 'next/server';
import { getPayloadClient } from '@/server/get-payload';

// Defensive sanitizer to remove sensitive nested fields from any object
const SENSITIVE_KEYS = new Set([
  'user',
  'tokens',
  'apiKey',
  'apiKeyIndex',
  'sessions',
  'email',
  'coinBalance',
  'loginAttempts',
]);

function sanitizeDeep(value: any): any {
  if (Array.isArray(value)) {
    return value.map((v) => sanitizeDeep(v));
  }
  if (value && typeof value === 'object') {
    const result: any = {};
    for (const [k, v] of Object.entries(value)) {
      if (SENSITIVE_KEYS.has(k)) continue; // drop sensitive keys entirely
      result[k] = sanitizeDeep(v);
    }
    return result;
  }
  return value;
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status') || 'published';
    const limit = parseInt(searchParams.get('limit') || '10');
    const page = parseInt(searchParams.get('page') || '1');
    const isFeatured = searchParams.get('featured');

    const payload = await getPayloadClient();

    // Build where clause
    const where: any = {
      status: { equals: status },
    };

    if (isFeatured === 'true') {
      where.isFeatured = { equals: true };
    }

    const workshops = await payload.find({
      collection: 'workshops',
      where,
      limit,
      page,
      depth: 1, // Reduced depth to prevent sensitive data exposure
      sort: '-createdAt',
    });

    // For each workshop, get enrollment count and calculate current price
    const workshopsWithDetails = await Promise.all(
      workshops.docs.map(async (workshop: any) => {
        // Standardized enrollment count: confirmed + paid only
        let enrollments = { totalDocs: workshop.totalEnrollments || 0 };
        try {
          const result = await payload.find({
            collection: 'workshopEnrollments',
            where: {
              and: [
                { workshop: { equals: workshop.id } },
                { status: { equals: 'confirmed' } },
                { paymentStatus: { equals: 'paid' } },
              ],
            },
          });
          enrollments = { totalDocs: result.totalDocs };
        } catch (error) {
          // fallback to stored counter
          enrollments = { totalDocs: workshop.totalEnrollments || 0 };
        }

        // Calculate current price (early bird or regular)
        let currentPrice = workshop.pricing?.price || 0;
        let isEarlyBird = false;
        
        if (workshop.pricing?.earlyBirdPrice && workshop.pricing?.earlyBirdDeadline) {
          const now = new Date();
          const earlyBirdDeadline = new Date(workshop.pricing.earlyBirdDeadline);
          
          if (now <= earlyBirdDeadline) {
            currentPrice = workshop.pricing.earlyBirdPrice;
            isEarlyBird = true;
          }
        }

        // Calculate availability
        const maxParticipants = workshop.capacity?.maxParticipants || 0;
        const currentEnrollments = enrollments.totalDocs;
        const spotsLeft = Math.max(0, maxParticipants - currentEnrollments);
        const isFull = spotsLeft === 0;

        // Check registration status and workshop status
        const now = new Date();
        const startDate = new Date(workshop.schedule?.startDate);
        const endDate = workshop.schedule?.endDate ? new Date(workshop.schedule.endDate) : null;
        const registrationDeadline = workshop.registrationDeadline 
          ? new Date(workshop.registrationDeadline) 
          : startDate;
        
        // Determine actual workshop status based on dates
        let actualStatus = workshop.status;
        if (endDate && now > endDate) {
          actualStatus = 'completed';
        } else if (now >= startDate && now <= (endDate || startDate)) {
          actualStatus = 'in_progress';
        } else if (now > registrationDeadline) {
          actualStatus = 'registration_closed';
        }
        
        const registrationOpen = now < registrationDeadline && 
                               workshop.status === 'published' && 
                               actualStatus === 'published';

        // Sanitize instructor data - only return name, bio, and image
        const sanitizedInstructor = workshop.instructor ? {
          name: workshop.instructor.name,
          bio: workshop.instructor.bio,
          image: workshop.instructor.image ? {
            id: workshop.instructor.image.id,
            url: workshop.instructor.image.url,
            alt: workshop.instructor.image.alt,
            filename: workshop.instructor.image.filename,
            mimeType: workshop.instructor.image.mimeType,
            filesize: workshop.instructor.image.filesize,
            width: workshop.instructor.image.width,
            height: workshop.instructor.image.height,
            sizes: workshop.instructor.image.sizes,
            // Remove nested user data from image
          } : null,
        } : null;

        return {
          id: workshop.id,
          title: workshop.title,
          slug: workshop.slug,
          shortDescription: workshop.shortDescription,
          instructor: sanitizedInstructor,
          mode: workshop.mode,
          schedule: workshop.schedule,
          pricing: {
            price: workshop.pricing?.price,
            earlyBirdPrice: workshop.pricing?.earlyBirdPrice,
            earlyBirdDeadline: workshop.pricing?.earlyBirdDeadline,
            currency: workshop.pricing?.currency || 'INR',
            currentPrice,
            isEarlyBird,
          },
          capacity: {
            maxParticipants: workshop.capacity?.maxParticipants,
            currentEnrollments,
            spotsLeft,
            isFull,
          },
          status: workshop.status,
          actualStatus,
          category: workshop.category,
          tags: workshop.tags,
          images: workshop.images ? workshop.images.map((img: any) => ({
            image: img.image ? {
              id: img.image.id,
              filename: img.image.filename,
              mimeType: img.image.mimeType,
              filesize: img.image.filesize,
              width: img.image.width,
              height: img.image.height,
              sizes: img.image.sizes,
              url: img.image.url,
              // Remove nested user data
            } : null,
            id: img.id,
          })) : [],
          isFeatured: workshop.isFeatured,
          registrationOpen,
          createdAt: workshop.createdAt,
          updatedAt: workshop.updatedAt,
        };
      })
    );

    // Set cache headers and sanitize response deeply as a last line of defense
    const payloadToSend = sanitizeDeep({
      docs: workshopsWithDetails,
      totalDocs: workshops.totalDocs,
      limit: workshops.limit,
      totalPages: workshops.totalPages,
      page: workshops.page,
      pagingCounter: workshops.pagingCounter,
      hasPrevPage: workshops.hasPrevPage,
      hasNextPage: workshops.hasNextPage,
      prevPage: workshops.prevPage,
      nextPage: workshops.nextPage,
    });

    const response = NextResponse.json(payloadToSend);

    response.headers.set('Cache-Control', 'public, max-age=300, s-maxage=600, stale-while-revalidate=300');
    
    return response;

  } catch (error) {
    console.error('Error fetching workshops:', error);
    return NextResponse.json(
      { 
        error: 'Failed to fetch workshops',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
