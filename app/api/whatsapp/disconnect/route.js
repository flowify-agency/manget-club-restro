import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const clientId = body.clientId || process.env.WHATSAPP_CLIENT_ID || '9631169114';
    const gatewayUrl = process.env.WHATSAPP_GATEWAY_URL || 'http://localhost:10000';
    const apiKey = process.env.WHATSAPP_API_KEY || 'Narzo50pro@gmail.com';

    console.log(`[WhatsApp Disconnect Proxy] Disconnecting session for client: ${clientId}...`);

    const res = await fetch(`${gatewayUrl}/disconnect`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': apiKey
      },
      body: JSON.stringify({ clientId: clientId }),
      signal: AbortSignal.timeout(10000)
    });

    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    console.error('[WhatsApp Disconnect Proxy Error]:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
