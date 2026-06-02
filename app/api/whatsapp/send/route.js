import { NextResponse } from 'next/server';
import { sendWhatsAppMessage } from '../../../../lib/whatsapp';

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { phone, message } = body;

    if (!phone || !message) {
      return NextResponse.json(
        { success: false, error: 'Missing phone number or message text.' },
        { status: 400 }
      );
    }

    console.log(`[WhatsApp Send Proxy] Manual trigger to send message to ${phone}`);
    const result = await sendWhatsAppMessage(phone, message);

    return NextResponse.json(result);
  } catch (error) {
    console.error('[WhatsApp Send Proxy Error]:', error);
    return NextResponse.json(
      { success: false, error: 'Internal Server Error: ' + error.message },
      { status: 500 }
    );
  }
}
