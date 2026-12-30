// The app owner's Google client ID, set once so that users only have to tap "Sign in with Google".
// A client ID is public and safe to ship. Never put a client secret here.
const APP_GOOGLE_CLIENT_ID = '284427159409-ot5fsqq7d04vltfg4pgn9pi3obgpuomk.apps.googleusercontent.com';
const googleId = () => APP_GOOGLE_CLIENT_ID || S.cal.clientId;
// Firebase project used for device sync. These values are public; the database rules protect the data.
const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyBGqj0nRY2L0Czn8Ei2cuagVt1sGZvV_qk',
  authDomain: 'first-haven-518818-m6.firebaseapp.com',
  projectId: 'first-haven-518818-m6',
  storageBucket: 'first-haven-518818-m6.firebasestorage.app',
  messagingSenderId: '284427159409',
  appId: '1:284427159409:web:051ac8e5c577a1ddf4d8d0'
};
// Reminder service for notifications while the app is closed. Leave empty to switch the feature off.
const PUSH_URL = 'https://nextmark-reminders.sarahhaffar99.workers.dev';
