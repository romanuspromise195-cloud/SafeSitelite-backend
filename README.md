## SafeSite Lite API

Broadcast notification microservice built with TypeScript, Express, and Firebase Admin SDK. It exposes REST endpoints for sending FCM broadcast messages, subscribing/unsubscribing device tokens to the `broadcast` topic, and targeting specific tokens.

## Features

- REST API for broadcast, subscribe, unsubscribe, and targeted notifications.
- Firebase Admin SDK initialization using a service account passed via environment variable.
- Middleware stack with CORS and JSON parsing.
- Centralized controller logic (`src/controller/controller.ts`) and modular routing (`src/routes/routes.ts`).
- Type-safe request bodies via shared interfaces (`types.d.ts`).

## Requirements

- Node.js 18+
- npm 9+
- Firebase project with service account credentials.

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Environment variables

Create a `.env` file in the project root:

```bash
API_SECRET_KEY=your_shared_secret
FIREBASE_SERVICE_ACCOUNT_KEY={"type":"service_account","project_id":"...","private_key_id":"...","private_key":"-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n","client_email":"...","client_id":"...","auth_uri":"https://accounts.google.com/o/oauth2/auth","token_uri":"https://oauth2.googleapis.com/token","auth_provider_x509_cert_url":"https://www.googleapis.com/oauth2/v1/certs","client_x509_cert_url":"https://www.googleapis.com/robot/v1/metadata/x509/..."}
PORT=3000
```

> Tip: Store the JSON string without extra whitespace. Escape newline characters in the private key (`\n`).

### 3. Development server

```bash
npm run dev
```

Runs the API with `ts-node-dev`, reloading on file changes.

### 4. Production build

```bash
npm run build
npm start
```

Outputs compiled JavaScript to `dist/` before starting with Node.

## API Overview

Base URL: `http://localhost:PORT/api`

| Method | Endpoint                    | Description                                            |
| ------ | --------------------------- | ------------------------------------------------------ |
| POST   | `/broadcast/send`           | Send broadcast notification to the `broadcast` topic.  |
| POST   | `/broadcast/subscribe`      | Subscribe a device token to the `broadcast` topic.     |
| POST   | `/broadcast/unsubscribe`    | Unsubscribe a device token from the `broadcast` topic. |
| POST   | `/broadcast/send-to-tokens` | Send notifications to specific tokens.                 |

All endpoints expect `apiKey` in the JSON body matching `API_SECRET_KEY`.

### Example request

```bash
curl -X POST http://localhost:3000/api/broadcast/send \
  -H "Content-Type: application/json" \
  -d '{
    "apiKey": "your_shared_secret",
    "title": "System Alert",
    "description": "Scheduled maintenance tonight at 11 PM",
    "imageUrl": "https://example.com/banner.png"
  }'
```

## Project Structure

```
├── src/
│   ├── controller/controller.ts   # AppController with Firebase logic
│   ├── routes/routes.ts           # Express router definitions
│   └── server.ts                  # Express app bootstrap
├── types.d.ts                     # Shared request/service account interfaces
├── tsconfig.json                  # TypeScript configuration
├── package.json                   # Scripts and dependencies
└── README.md
```

## Testing

Currently `npm test` is a placeholder. Add your preferred testing framework (e.g., Jest) and update the script.

## Deployment Notes

- Ensure `FIREBASE_SERVICE_ACCOUNT_KEY` is set in the environment where the service runs.
- Rotate `API_SECRET_KEY` periodically and distribute securely to trusted clients.
- Consider enabling structured logging and request rate limiting for production use.

## License

ISC
