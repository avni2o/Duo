# DUO – Travel Partner & Ride Sharing Platform

A college-project prototype built with React, Node.js, Express and optional MongoDB.

## Demo safety
- No real Aadhaar, biometric, OTP, bank or payment integration.
- Identity checks and wallet entries are simulated.
- The default backend stores data in memory. Restarting the server resets demo data.
- MongoDB persistence can be enabled with `MONGODB_URI` after configuring a database.

## Run in a cloud coding environment
1. Upload/extract this folder in a Node.js workspace (for example, Replit).
2. Open the Shell/Terminal.
3. Run `npm run install:all`.
4. Run `npm run dev`.
5. Open the web preview. The client runs on port 5173 and API on port 5000.

If your workspace asks which port to expose, expose **5173** for the website.
For a deployment, build the client with `npm run build` and run the server with `npm start`.

## Optional MongoDB
Set `MONGODB_URI` in the environment secrets. The included server is currently configured
to use an in-memory demo store so it can run immediately without database credentials.
The MongoDB model file is provided as a learning/reference starting point.

## Main features
- Responsive mobile-first dashboard
- Create trips with Bike or Car
- Search trips by source/destination
- Partial route matching (simple city/stop overlap demo)
- Send join requests and accept/reject them
- Simulated passenger/driver wallet and transaction history
- Ride completion confirmation and dispute demo
- Demo identity status and emergency contact fields

## Important
This is an educational prototype, not a real ride-hailing/payment service. Before any public
launch, obtain legal/security review and use authorised identity and payment providers.
