import { NextResponse } from 'next/server';

export async function GET(request) {
  const gatewayUrl = process.env.WHATSAPP_GATEWAY_URL || 'http://localhost:10000';
  const apiKey = process.env.WHATSAPP_API_KEY || 'Narzo50pro@gmail.com';

  try {
    const res = await fetch(`${gatewayUrl}/messages`, {
      headers: {
        'Accept': 'application/json',
        'X-API-Key': apiKey
      },
      signal: AbortSignal.timeout(8000)
    });

    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    console.error('[WhatsApp Messages Logs Proxy Error]:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
