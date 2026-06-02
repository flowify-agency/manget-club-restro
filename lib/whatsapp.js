/**
 * WhatsApp Multi-Session Gateway Integration Utility
 * Magnet Club & Restro
 */

/**
 * Sanitizes phone numbers by stripping non-digit characters.
 * Prepend India country code (91) if it's a standard 10-digit number.
 * @param {string} phone 
 * @returns {string} Cleaned digits-only phone number
 */
export function cleanPhoneNumber(phone) {
  if (!phone) return '';
  let cleaned = phone.replace(/\D/g, ''); // Remove non-digits
  
  // If it's a 10-digit mobile number, prepend the standard 91 country code
  if (cleaned.length === 10) {
    cleaned = '91' + cleaned;
  }
  
  return cleaned;
}

/**
 * Dispatches a WhatsApp notification to the target customer.
 * Gracefully wraps calls to prevent core transactions from crashing if the gateway is offline.
 * @param {string} phone 
 * @param {string} message 
 * @returns {Promise<{success: boolean, status?: string, qrCodeAvailable?: boolean, qrBase64?: string, error?: string}>}
 */
export async function sendWhatsAppMessage(phone, message) {
  const gatewayUrl = process.env.WHATSAPP_GATEWAY_URL || 'http://localhost:10000';
  const apiKey = process.env.WHATSAPP_API_KEY || 'Narzo50pro@gmail.com';
  const clientId = process.env.WHATSAPP_CLIENT_ID || '9631169114';

  if (!phone || !message) {
    console.error('[WhatsApp Utility] Cannot send message: phone number or body is empty.');
    return { success: false, error: 'Phone number and message text are required.' };
  }

  const cleanedPhone = cleanPhoneNumber(phone);
  console.log(`[WhatsApp Utility] Dispatching notification to +${cleanedPhone} via gateway client session: ${clientId}...`);

  try {
    const response = await fetch(`${gatewayUrl}/send`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': apiKey
      },
      body: JSON.stringify({
        clientId: clientId,
        number: cleanedPhone,
        message: message
      }),
      // Set a strict timeout so a stalled gateway doesn't hold up order API responses
      signal: AbortSignal.timeout(8000)
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      console.warn(`[WhatsApp Utility] Gateway returned failure code (${response.status}):`, data.error || data);
      return { 
        success: false, 
        error: data.error || 'Failed to dispatch via Gateway', 
        status: data.status,
        qrCodeAvailable: data.qrCodeAvailable || false,
        qrBase64: data.qrBase64 || null
      };
    }

    console.log(`[WhatsApp Utility] Successfully dispatched to +${cleanedPhone}. Status: ${data.status || 'SENT'}`);
    return {
      success: true,
      status: data.status || 'SENT',
      qrCodeAvailable: data.qrCodeAvailable || false,
      qrBase64: data.qrBase64 || null,
      messageId: data.data?.messageId || null
    };

  } catch (error) {
    console.error('[WhatsApp Utility] Failed connecting to gateway server:', error.message);
    return { 
      success: false, 
      error: `Connection to WhatsApp Gateway failed: ${error.message}` 
    };
  }
}
