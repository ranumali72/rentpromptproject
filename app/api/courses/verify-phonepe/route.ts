import { NextRequest, NextResponse } from 'next/server';
import { withObservability } from '@/lib/observability/withObservability';

async function handler(req: NextRequest) {
  try {
    const body = await req.json();
    const { transactionId, orderId } = body;

    if (!transactionId || !orderId) {
      return NextResponse.json(
        { success: false, error: 'Missing transaction ID or order ID' },
        { status: 400 }
      );
    }

    // Forward to backend
    const backendUrl = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/courses/verify-course-phonepe`;
    
    const response = await fetch(backendUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ transactionId, orderId }),
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { success: false, error: data.error || 'Payment verification failed' },
        { status: response.status }
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error('Course PhonePe verification error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to verify payment' },
      { status: 500 }
    );
  }
}

export const POST = withObservability(handler, 'POST')
