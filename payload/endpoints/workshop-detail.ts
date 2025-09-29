import { PayloadRequest } from "payload/types";

export const workshopDetail = async (req: PayloadRequest, res: any) => {
  const { workshopId } = req.params;
  const { payload, user } = req;

  try {
    const workshop: any = await payload.findByID({
      collection: "workshops",
      id: workshopId,
      depth: 2,
    });

    if (!workshop) {
      return res.status(404).json({ error: "Workshop not found" });
    }

    // Check if workshop is published (unless user is admin)
    if (workshop.status !== 'published' && user?.role !== 'admin') {
      return res.status(403).json({ error: "Workshop not available" });
    }

    // Get enrollment count
    const enrollments = await payload.find({
      collection: "workshopEnrollments",
      where: {
        and: [
          { workshop: { equals: workshopId } },
          { status: { not_equals: 'cancelled' } }
        ]
      },
    });

    // Check if current user is enrolled
    let userEnrollment = null;
    if (user) {
      const userEnrollmentResult = await payload.find({
        collection: "workshopEnrollments",
        where: {
          and: [
            { workshop: { equals: workshopId } },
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

    // Check registration status
    const now = new Date();
    const startDate = new Date(workshop.schedule?.startDate);
    const registrationDeadline = workshop.registrationDeadline 
      ? new Date(workshop.registrationDeadline) 
      : startDate;
    
    const registrationOpen = now < registrationDeadline && workshop.status === 'published';

    // Prepare response data
    const responseData = {
      id: workshop.id,
      title: workshop.title,
      slug: workshop.slug,
      description: workshop.description,
      shortDescription: workshop.shortDescription,
      instructor: workshop.instructor,
      mode: workshop.mode,
      location: workshop.location,
      onlineDetails: user && userEnrollment?.status === 'confirmed' 
        ? workshop.onlineDetails 
        : { platform: workshop.onlineDetails?.platform }, // Only show platform name to non-enrolled users
      schedule: workshop.schedule,
      pricing: {
        ...workshop.pricing,
        currentPrice,
        isEarlyBird,
      },
      capacity: {
        ...workshop.capacity,
        currentEnrollments,
        spotsLeft,
        isFull,
      },
      status: workshop.status,
      category: workshop.category,
      tags: workshop.tags,
      prerequisites: workshop.prerequisites,
      whatToExpect: workshop.whatToExpect,
      materials: workshop.materials,
      images: workshop.images,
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
    };

    // Set cache headers
    res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=600, stale-while-revalidate=300');
    
    return res.json(responseData);

  } catch (error) {
    console.error("Error fetching workshop detail:", error);
    return res.status(500).json({ 
      error: "Failed to fetch workshop details",
      message: error.message 
    });
  }
};
