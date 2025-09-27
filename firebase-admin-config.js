// Firebase Admin SDK Configuration for Sanjeevni Healthcare Database
const admin = require('firebase-admin');

// Initialize Firebase Admin SDK
// You'll need to download your service account key from Firebase Console
const serviceAccount = require('./serviceAccountKey.json'); // Download this from Firebase Console

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL: "https://your-project-id-default-rtdb.firebaseio.com" // Replace with your Firebase project URL
});

const db = admin.firestore();

module.exports = { admin, db };