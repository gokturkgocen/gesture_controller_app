# Gesture Ball Controller

Real-time gesture control system that tracks your index finger using a MacBook camera and moves a ball in an Expo mobile app over local WiFi.

## Components

- **Backend (server.py):** Python script using MediaPipe and SocketIO.
- **Frontend (mobile-app):** React Native (Expo) app using the built-in Animated API.

## Requirements

- Python 3.9+
- Node.js & npm
- Mobile device with Expo Go app

## Setup

1. **Backend:**
   ```bash
   pip install -r requirements.txt
   python3 server.py
   ```

2. **Frontend:**
   ```bash
   cd mobile-app
   npm install
   npx expo start -c
   ```

## Note
Ensure both MacBook and Mobile device are on the same local WiFi. Update `SERVER_IP` in `mobile-app/App.js` with your MacBook's local IP.
