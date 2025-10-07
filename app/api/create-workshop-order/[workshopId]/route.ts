import { NextRequest, NextResponse } from 'next/server';
import { getPayloadClient } from '@/server/get-payload';
import { createWorkshopOrder } from '@/payload/endpoints/create-workshop-order';

export async function POST(
  req: NextRequest,
  { params }: { params: { workshopId: string } }
) {
  try {
    const payload = await getPayloadClient();
    const body = await req.json();
    
    // Create a mock PayloadRequest object for the createWorkshopOrder function
    const mockReq = {
      params: { workshopId: params.workshopId },
      body,
      payload,
      user: null, // No authentication required
    };

    // Create a mock response object
    let responseData: any;
    let statusCode = 200;
    
    const mockRes = {
      status: (code: number) => {
        statusCode = code;
        return {
          json: (data: any) => {
            responseData = data;
          }
        };
      },
      json: (data: any) => {
        responseData = data;
      }
    };

    // Call the createWorkshopOrder function
    await createWorkshopOrder(mockReq as any, mockRes as any);

    // Ensure we have response data
    if (!responseData) {
      return NextResponse.json(
        { success: false, error: 'No response data received' },
        { status: 500 }
      );
    }

    return NextResponse.json(responseData, { status: statusCode });
  } catch (error) {
    console.error('Create workshop order error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
