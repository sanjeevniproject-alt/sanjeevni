// 🚀 QUICK FIREBASE SETUP FOR IMMEDIATE TESTING
// Copy your Firebase config here and run this to update the main file

// 1. Paste your Firebase config from Firebase Console here:
const yourFirebaseConfig = {
  apiKey: "PASTE_YOUR_API_KEY_HERE",
  authDomain: "PASTE_YOUR_AUTH_DOMAIN_HERE", 
  projectId: "PASTE_YOUR_PROJECT_ID_HERE",
  storageBucket: "PASTE_YOUR_STORAGE_BUCKET_HERE",
  messagingSenderId: "PASTE_YOUR_SENDER_ID_HERE",
  appId: "PASTE_YOUR_APP_ID_HERE"
};

// 2. Run this in browser console to test:
console.log("📋 Your Firebase config:");
console.log("apiKey:", yourFirebaseConfig.apiKey);
console.log("authDomain:", yourFirebaseConfig.authDomain);
console.log("projectId:", yourFirebaseConfig.projectId);
console.log("storageBucket:", yourFirebaseConfig.storageBucket);
console.log("messagingSenderId:", yourFirebaseConfig.messagingSenderId);
console.log("appId:", yourFirebaseConfig.appId);

// 3. Copy these values to js/firebase-config-pharmacy.js lines 25-30

console.log("\n✅ Ready to replace in firebase-config-pharmacy.js!");