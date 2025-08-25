import { NextRequest, NextResponse } from 'next/server';
import { uploadImage } from '../../../../services/imageService';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const userId = formData.get('userId') as string;

    if (!file) {
      return NextResponse.json(
        { error: 'File is required' },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const imageUrl = await uploadImage(
      buffer,
      file.name,
      {
        filename: file.name,
        originalName: file.name,
        contentType: file.type,
        userId
      }
    );

    return NextResponse.json(
      { message: 'Image uploaded successfully', imageUrl },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 400 }
    );
  }
}
