// 🔥 FIREBASE CONFIGURATION EXAMPLE
// Copy this from your Firebase Console -> Project Settings -> Your apps

// Your Firebase config will look like this:
const firebaseConfig = {
  apiKey: "AIzaSyBxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
  authDomain: "your-project-12345.firebaseapp.com",
  projectId: "your-project-12345",
  storageBucket: "your-project-12345.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abc123def456ghi789jkl"
};

// 📋 STEP 1: Copy the values above from Firebase Console
// 📋 STEP 2: Replace the values in js/firebase-config-pharmacy.js (lines 25-30)

// Example replacement:
// CHANGE THIS:
// apiKey: window.FIREBASE_API_KEY || "YOUR_API_KEY_HERE",

// TO THIS:
// apiKey: window.FIREBASE_API_KEY || "AIzaSyBxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",