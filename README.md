# SAYYED ISLAMIC

Premium Islamic web application starter built with React + Vite, Express, MongoDB, Google sign-in and phone OTP.

## Requirements
- Node.js 20+
- MongoDB Atlas or local MongoDB
- Google OAuth Web Client ID (for Google sign-in)
- Twilio Verify service (for real SMS OTP)

## Setup

1. Install dependencies:
   ```bash
   npm run install:all
   ```
2. Configure `server/.env` using `server/.env.example`.
3. Configure `client/.env` using `client/.env.example`.
4. Start both apps:
   ```bash
   npm run dev
   ```
5. Open http://localhost:5173

## Important authentication setup
- Google sign-in requires a Google OAuth Web Client ID. Add `http://localhost:5173` to Authorized JavaScript origins in Google Cloud Console.
- Phone OTP uses Twilio Verify. Create a Verify Service and set the Account SID, Auth Token and Verify Service SID.
- Do not deploy with placeholder secrets. Use HTTPS and set strong production secrets.
- If Twilio is not configured, OTP endpoints return a clear configuration error; no fake OTP is sent.

## Included
- Responsive emerald-and-gold dashboard shell
- Overview, Quran, Prayer Times, Qibla, Hadith, Tasbeeh, Islamic Calendar, Zakat, Library, Community and Settings pages
- Google ID-token verification
- Twilio Verify SMS OTP
- JWT-protected profile API
- Prayer-time API integration (AlAdhan)
- Quran API integration (AlQuran Cloud)
- MongoDB user model

## Next production integrations
Prayer notification delivery, mosque directory data, full audio streaming, tafsir provider selection, event administration and production monitoring need provider choices/API keys and deployment configuration.
