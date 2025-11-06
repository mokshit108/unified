import twilio from "twilio";

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const phoneNumber = process.env.TWILIO_PHONE_NUMBER;
const whatsappNumber = process.env.TWILIO_WHATSAPP_NUMBER;

if (!accountSid || !authToken) {
  console.warn("⚠️ Twilio credentials are missing from environment variables");
}

export const twilioClient =
  accountSid && authToken ? twilio(accountSid, authToken) : null;

/**
 * Utility: Determine if destination should use WhatsApp instead of SMS
 */
function shouldUseWhatsApp(to: string): boolean {
  // Example: WhatsApp for India, SMS for US
  return to.startsWith("+91") || to.startsWith("91");
}

/**
 * Send SMS or WhatsApp message intelligently
 */
export async function sendMessage(to: string, body: string, mediaUrl?: string) {
  if (!twilioClient) throw new Error("Twilio client not initialized");

  const isWhatsApp = shouldUseWhatsApp(to);
  // Ensure correct channel-specific "from" formatting
  const from = isWhatsApp
    ? (whatsappNumber?.startsWith("whatsapp:") ? whatsappNumber : `whatsapp:${whatsappNumber}`)
    : phoneNumber;

  if (!from) {
    throw new Error(
      `Twilio ${
        isWhatsApp ? "WhatsApp" : "Phone"
      } number not configured in environment`
    );
  }

  // Properly format destination
  const formattedTo = isWhatsApp
    ? (to.startsWith("whatsapp:") ? to : `whatsapp:${to}`)
    : to;

  try {
    const message = await twilioClient.messages.create({
      body,
      from,
      to: formattedTo,
      ...(mediaUrl && { mediaUrl: [mediaUrl] }),
    });

    console.log(`✅ Message sent via ${isWhatsApp ? "WhatsApp" : "SMS"}:`, message.sid);
    return message;
  } catch (error: any) {
    console.error("❌ Failed to send message:", error.message);
    throw new Error(error.message);
  }
}

/**
 * Send SMS only (if you want strict control)
 */
export async function sendSMS(to: string, body: string, mediaUrl?: string) {
  return sendMessage(to, body, mediaUrl);
}

/**
 * Send WhatsApp message only (explicit)
 */
export async function sendWhatsApp(to: string, body: string, mediaUrl?: string) {
  return sendMessage(`whatsapp:${to}`, body, mediaUrl);
}

/**
 * Validate Twilio webhook signature
 */
export function validateTwilioSignature(
  signature: string,
  url: string,
  params: Record<string, any>
): boolean {
  if (!authToken) return false;
  return twilio.validateRequest(authToken, signature, url, params);
}

export { phoneNumber, whatsappNumber };
