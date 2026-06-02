import { NextResponse } from 'next/server';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const clientId = searchParams.get('clientId') || process.env.WHATSAPP_CLIENT_ID || '9631169114';
  const gatewayUrl = process.env.WHATSAPP_GATEWAY_URL || 'http://localhost:10000';
  const apiKey = process.env.WHATSAPP_API_KEY || 'Narzo50pro@gmail.com';

  try {
    const res = await fetch(`${gatewayUrl}/status?clientId=${clientId}`, {
      headers: {
        'Accept': 'application/json',
        'X-API-Key': apiKey
      },
      signal: AbortSignal.timeout(8000)
    });

    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    console.error('[WhatsApp Status Proxy Error]:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
