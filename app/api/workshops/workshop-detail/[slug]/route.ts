import { NextRequest, NextResponse } from 'next/server';
import { getPayloadClient } from '@/server/get-payload';
import { getServerSideUser } from '@/lib/payload-utils';
import { cookies } from 'next/headers';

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

export async function GET(
  req: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const payload = await getPayloadClient();
    const nextCookies = cookies();

    // Get user if logged in (but don't require authentication)
    const userResponse = await getServerSideUser(nextCookies);
    const user = userResponse.status === 200 ? userResponse.user : null;

    // Find workshop by slug
    const workshops = await payload.find({
      collection: 'workshops',
      where: {
        slug: { equals: params.slug },
      },
      depth: 1, // Reduced depth to prevent sensitive data exposure
      limit: 1,
    });

    if (!workshops.docs || workshops.docs.length === 0) {
      return NextResponse.json(
        { error: 'Workshop not found' },
        { status: 404 }
      );
    }

    const workshop = workshops.docs[0] as any;

    // Check if workshop is published (unless user is admin)
    if (workshop.status !== 'published' && user?.role !== 'admin') {
      return NextResponse.json(
        { error: 'Workshop not available' },
        { status: 403 }
      );
    }

    // Standardized enrollment count: confirmed + paid only
    let enrollments = { totalDocs: workshop.totalEnrollments || 0 } as any;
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
    } catch (e) {
      enrollments = { totalDocs: workshop.totalEnrollments || 0 };
    }

    // Check if current user is enrolled
    let userEnrollment = null;
    if (user) {
      const userEnrollmentResult = await payload.find({
        collection: 'workshopEnrollments',
        where: {
          and: [
            { workshop: { equals: workshop.id } },
            { user: { equals: user.id } }
          ]
        },
        limit: 1,
      });

      if (userEnrollmentResult.totalDocs > 0) {
        userEnrollment = userEnrollmentResult.docs[0];
      }
    }

    // Calculate availability
    const maxParticipants = workshop.capacity?.maxParticipants || 0;
    const currentEnrollments = enrollments.totalDocs;
    const spotsLeft = Math.max(0, maxParticipants - currentEnrollments);
    const isFull = spotsLeft === 0;

    // Determine current price (early bird or regular)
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
        // Remove nested user data from image
      } : null,
    } : null;

    // Prepare response data
    const responseData = {
      workshop: {
        id: workshop.id,
        title: workshop.title,
        slug: workshop.slug,
        description: workshop.description,
        shortDescription: workshop.shortDescription,
        instructor: sanitizedInstructor,
        mode: workshop.mode,
        location: workshop.location,
        onlineDetails: user && userEnrollment?.status === 'confirmed' 
          ? workshop.onlineDetails 
          : { platform: workshop.onlineDetails?.platform }, // Only show platform name to non-enrolled users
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
        prerequisites: workshop.prerequisites,
        whatToExpect: workshop.whatToExpect,
        materials: workshop.materials,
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
        brochure: workshop.brochure ? {
          id: workshop.brochure.id,
          filename: workshop.brochure.filename,
          mimeType: workshop.brochure.mimeType,
          filesize: workshop.brochure.filesize,
          sizes: workshop.brochure.sizes,
          url: workshop.brochure.url,
          // Remove nested user data
        } : null,
        isFeatured: workshop.isFeatured,
        registrationDeadline: workshop.registrationDeadline,
        certificateProvided: workshop.certificateProvided,
        recordingAvailable: workshop.recordingAvailable,
        registrationOpen,
        userEnrollment: userEnrollment ? {
          id: userEnrollment.id,
          enrollmentId: userEnrollment.enrollmentId,
          status: userEnrollment.status,
          paymentStatus: userEnrollment.paymentStatus,
          appliedAt: userEnrollment.appliedAt,
          confirmedAt: userEnrollment.confirmedAt,
        } : null,
        createdAt: workshop.createdAt,
        updatedAt: workshop.updatedAt,
      }
    };

    // Set cache headers with sanitized payload as a last line of defense
    const response = NextResponse.json(sanitizeDeep(responseData));
    response.headers.set('Cache-Control', 'public, max-age=300, s-maxage=600, stale-while-revalidate=300');
    
    return response;

  } catch (error) {
    console.error('Error fetching workshop detail:', error);
    return NextResponse.json(
      { 
        error: 'Failed to fetch workshop details',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
