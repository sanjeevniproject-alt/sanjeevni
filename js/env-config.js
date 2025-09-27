// Environment Configuration for Vercel Deployment
// This file loads Firebase configuration from environment variables

// Load Firebase environment variables when deployed on Vercel
if (typeof window !== 'undefined') {
    // These will be set via Vercel environment variables
    window.FIREBASE_API_KEY = process.env.FIREBASE_API_KEY || 'your-api-key-here';
    window.FIREBASE_AUTH_DOMAIN = process.env.FIREBASE_AUTH_DOMAIN || 'your-project.firebaseapp.com';
    window.FIREBASE_PROJECT_ID = process.env.FIREBASE_PROJECT_ID || 'your-project-id';
    window.FIREBASE_STORAGE_BUCKET = process.env.FIREBASE_STORAGE_BUCKET || 'your-project.appspot.com';
    window.FIREBASE_MESSAGING_SENDER_ID = process.env.FIREBASE_MESSAGING_SENDER_ID || '123456789';
    window.FIREBASE_APP_ID = process.env.FIREBASE_APP_ID || '1:123456789:web:abcdef123456';
    
    console.log('🔧 Firebase environment variables loaded for deployment');
}