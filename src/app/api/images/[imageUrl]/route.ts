import { NextRequest, NextResponse } from 'next/server';
import { getImage } from '../../../../services/imageService';

export async function GET(
  request: NextRequest,
  { params }: { params: { imageUrl: string } }
) {
  try {
    const imageUrl = decodeURIComponent(params.imageUrl);
    const { data, metadata } = await getImage(imageUrl);

    return new NextResponse(data, {
      status: 200,
      headers: {
        'Content-Type': metadata.contentType,
        'Content-Length': metadata.size.toString(),
        'Content-Disposition': `inline; filename="${metadata.originalName}"`
      }
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Image not found' },
      { status: 404 }
    );
  }
}
