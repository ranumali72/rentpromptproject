import { NextRequest, NextResponse } from 'next/server';
import { withObservability } from '@/lib/observability/withObservability';

async function handler(req: NextRequest) {
  try {
    const body = await req.json();
    const { transactionId, orderId } = body;

    console.log('[Workshop PhonePe Verify] Request:', { transactionId, orderId });

    if (!transactionId || !orderId) {
      return NextResponse.json(
        { success: false, error: 'Missing transaction ID or order ID' },
        { status: 400 }
      );
    }

    // Forward to backend
    const backendUrl = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/workshops/verify-workshop-phonepe`;
    
    console.log('[Workshop PhonePe Verify] Calling backend:', backendUrl);
    
    const response = await fetch(backendUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ transactionId, orderId }),
    });

    const data = await response.json();
    
    console.log('[Workshop PhonePe Verify] Backend response:', {
      status: response.status,
      ok: response.ok,
      data
    });

    if (!response.ok) {
      return NextResponse.json(
        { 
          success: false, 
          error: data.error || data.message || 'Payment verification failed',
          status: data.status,
          isPaid: data.isPaid || false
        },
        { status: response.status }
      );
    }

    // Return the backend response as-is
    return NextResponse.json(data);
  } catch (error) {
    console.error('[Workshop PhonePe Verify] Error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to verify payment', isPaid: false },
      { status: 500 }
    );
  }
}

export const POST = withObservability(handler, 'POST')
