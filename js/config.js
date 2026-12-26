// The app owner's Google client ID, set once so that users only have to tap "Sign in with Google".
// A client ID is public and safe to ship. Never put a client secret here.
const APP_GOOGLE_CLIENT_ID = '';
const googleId = () => APP_GOOGLE_CLIENT_ID || S.cal.clientId;
