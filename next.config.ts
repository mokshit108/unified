const nextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },
  env: {
    NEXT_PUBLIC_TWILIO_PHONE_NUMBER: process.env.TWILIO_PHONE_NUMBER,
    NEXT_PUBLIC_TWILIO_WHATSAPP_NUMBER: process.env.TWILIO_WHATSAPP_NUMBER,
  },
};

module.exports = nextConfig;
