import { NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';

export async function POST(request) {
  try {
    const data = await request.formData();
    const file = data.get('file');

    if (!file) {
      return NextResponse.json({ success: false, error: 'No file uploaded' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    // Sanitize the filename to prevent issues
    const originalName = file.name || 'uploaded-image.png';
    const sanitizedName = originalName.replace(/[^a-zA-Z0-9.\-_]/g, '');
    const newFilename = `${uniqueSuffix}-${sanitizedName}`;

    const uploadDir = join(process.cwd(), '..', 'manget-club-restro-uploads');
    const path = join(uploadDir, newFilename);

    try {
      await mkdir(uploadDir, { recursive: true });
    } catch (err) {
      // Ignore if exists
    }

    await writeFile(path, buffer);

    const fileUrl = `/api/uploads/${newFilename}`;

    return NextResponse.json({ success: true, url: fileUrl });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json({ success: false, error: 'Failed to upload file' }, { status: 500 });
  }
}
