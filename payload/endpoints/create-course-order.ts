import { PayloadRequest } from "payload/types";
import { sendCoursePurchaseConfirmation } from "../utilities/emailHandlers/courseEmailHandlers";

export const createCourseOrder = async (req: PayloadRequest, res: any) => {
  const { courseId } = req.params;
  const { payload, user } = req;
  const { name, email, phone } = req.body;

  try {
    // Validate required fields
    if (!name || !email || !phone) {
      return res.status(400).json({ 
        error: "Missing required fields: name, email, and phone are required" 
      });
    }

    // Get course details (bypass access so public enrollment works)
    const course: any = await payload.findByID({
      collection: "courses",
      id: courseId,
      depth: 1, // Get instructor details
      overrideAccess: true,
    });

    if (!course) {
      return res.status(404).json({ error: "Course not found" });
    }

    // Check if course is available
    if (course.status !== 'approved') {
      return res.status(400).json({ error: "Course is not available for enrollment" });
    }

    // Get course price
    const coursePrice = course.cost || 0;
    const isFree = coursePrice === 0;

    // Get user ID if authenticated
    const userId = user?.id || null;

    // Store customer details
    const customerDetails = {
      name,
      email,
      phone,
    };

    // Create course order
    const order = await payload.create({
      collection: "course-orders",
      data: {
        course: courseId,
        user: userId,
        customerDetails,
        total: coursePrice,
        _isPaid: isFree, // Free courses are immediately marked as paid
        paymentMethod: isFree ? "FREE" : "RAZORPAY",
        status: isFree ? "completed" : "pending",
        pdfSent: false,
      },
    });

    // Prepare response
    const responseData: any = {
      success: true,
      order: {
        id: order.id,
        total: order.total,
      },
      course: {
        id: course.id,
        title: course.title,
        instructor: course.instructor?.name,
      },
      paymentDetails: {
        amount: coursePrice,
        currency: 'INR',
        requiresPayment: !isFree,
      },
      message: isFree 
        ? "Free course enrollment successful! Check your email for the course materials."
        : "Order created. Please complete payment to receive course materials.",
    };

    // If free course, send PDF immediately
    if (isFree) {
      try {
        // Send course PDF via email
        await sendCoursePurchaseConfirmation(req, order, course, customerDetails);
        
        // Update order to mark PDF as sent
        await payload.update({
          collection: "course-orders",
          id: order.id,
          data: {
            pdfSent: true,
            pdfSentAt: new Date().toISOString(),
          },
        });

        responseData.pdfUrl = course.coursePDF?.url || null;
        console.log(`✅ Free course PDF sent for: ${course.title} to ${email}`);
      } catch (emailError) {
        console.error('❌ Failed to send course PDF:', emailError);
        responseData.message = "Enrollment successful but failed to send email. Please contact support.";
      }
    }

    return res.status(201).json(responseData);

  } catch (error) {
    console.error("Error creating course order:", error);
    return res.status(500).json({ 
      success: false,
      error: "Failed to create order",
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};
