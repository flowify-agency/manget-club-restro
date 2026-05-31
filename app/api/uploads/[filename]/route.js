import { NextResponse } from 'next/server';
import { readFile } from 'fs/promises';
import { join } from 'path';

export async function GET(request, { params }) {
  try {
    const { filename } = await params; // Next.js 15+ dynamic params are async, so await is safer
    let filePath = join(process.cwd(), '..', 'manget-club-restro-uploads', filename);
    let fileBuffer;
    
    try {
      fileBuffer = await readFile(filePath);
    } catch {
      // Fallback to legacy public/uploads directory
      filePath = join(process.cwd(), 'public', 'uploads', filename);
      fileBuffer = await readFile(filePath);
    }
    
    let contentType = 'application/octet-stream';
    const lowerFilename = filename.toLowerCase();
    if (lowerFilename.endsWith('.png')) contentType = 'image/png';
    else if (lowerFilename.endsWith('.jpg') || lowerFilename.endsWith('.jpeg')) contentType = 'image/jpeg';
    else if (lowerFilename.endsWith('.gif')) contentType = 'image/gif';
    else if (lowerFilename.endsWith('.svg')) contentType = 'image/svg+xml';
    else if (lowerFilename.endsWith('.webp')) contentType = 'image/webp';
    else if (lowerFilename.endsWith('.pdf')) contentType = 'application/pdf';
    
    return new NextResponse(fileBuffer, {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch (error) {
    return new NextResponse('File not found', { status: 404 });
  }
}
