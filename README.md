# MERN signup/login

Needs Node.js 24 and MongoDB (installed locally, or a free MongoDB Atlas cluster).

## Terminal 1: backend
    cd server
    npm install
    cp .env.example .env    # then edit .env
    npm run dev

## Terminal 2: frontend
    cd client
    npm install
    npm run dev

Open http://localhost:5173

## Tests (no database needed)
    cd server
    npm test

Set COOKIE_SECURE=true once the app is served over HTTPS.
