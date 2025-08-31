# Discord Clone

A real-time chat application built with React, Firebase, and WebRTC that mimics Discord's functionality.

## Features

- 🔐 **Authentication**: Sign up and login with Firebase Auth
- 🏠 **Servers**: Create and join servers
- 📺 **Channels**: Text and voice channels within servers
- 💬 **Real-time Messaging**: Instant messaging with Firebase Realtime Database
- 🎤 **Voice/Video Calls**: WebRTC-powered audio and video communication
- 🎨 **Discord-like UI**: Clean interface styled with Tailwind CSS

## Tech Stack

- **Frontend**: React + Vite
- **Styling**: Tailwind CSS
- **Authentication**: Firebase Auth  
- **Database**: Firebase Firestore + Realtime Database
- **Real-time Communication**: WebRTC (simple-peer)
- **Icons**: Heroicons

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Firebase project with Auth, Firestore, and Realtime Database enabled

### Installation

1. Clone the repository:
```bash
git clone https://github.com/YOUR_USERNAME/discord-clone.git
cd discord-clone
```

2. Install dependencies:
```bash
npm install
```

3. Set up Firebase:
   - Create a Firebase project at https://console.firebase.google.com/
   - Enable Authentication (Email/Password provider)
   - Enable Firestore Database (start in test mode)
   - Enable Realtime Database (start in test mode)
   - Add a web app and copy the config

4. Update Firebase config in `src/firebase.js` with your project credentials

5. Start the development server:
```bash
npm run dev
```

## Deployment to GitHub Pages

1. Update the `homepage` field in `package.json` with your GitHub username:
```json
"homepage": "https://YOUR_USERNAME.github.io/discord-clone"
```

2. Build and deploy:
```bash
npm run deploy
```

## Usage

1. **Sign Up**: Create an account with email and password
2. **Create Server**: Click the + button in the server list
3. **Add Channels**: Create text and voice channels within servers
4. **Join Servers**: Use server IDs to join existing servers
5. **Chat**: Send real-time messages in text channels
6. **Voice Chat**: Join voice channels for audio/video calls

## Firebase Security Rules

For production, update your Firebase security rules:

### Firestore Rules
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    match /servers/{serverId} {
      allow read, write: if request.auth != null && 
        request.auth.uid in resource.data.members;
    }
    match /channels/{channelId} {
      allow read, write: if request.auth != null;
    }
  }
}
```

### Realtime Database Rules
```json
{
  "rules": {
    "messages": {
      "$channelId": {
        ".read": "auth != null",
        ".write": "auth != null"
      }
    },
    "voice": {
      "$channelId": {
        ".read": "auth != null",
        ".write": "auth != null"
      }
    }
  }
}
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## License

This project is open source and available under the [MIT License](LICENSE).
