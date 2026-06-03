import { initializeApp } from 'firebase/app'
import { getMessaging, getToken, onMessage } from 'firebase/messaging'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

const app = initializeApp(firebaseConfig)
const messaging = getMessaging(app)

/**
 * Request browser notification permission and get the FCM token.
 * Call this after login.
 *
 * @returns {Promise<string|null>} The FCM token, or null if permission denied.
 */
export async function requestFcmToken() {
  try {
    const permission = await Notification.requestPermission()
    if (permission !== 'granted') {
      console.warn('Notification permission denied')
      return null
    }

    const token = await getToken(messaging, {
      vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY,
    })
    return token
  } catch (err) {
    console.error('FCM token request failed:', err)
    return null
  }
}

/**
 * Listen for foreground push messages.
 * Fires a callback when a notification arrives while the app tab is open.
 *
 * @param {function} callback - Receives the payload object.
 * @returns {function} Unsubscribe function to stop listening.
 */
export function onForegroundMessage(callback) {
  return onMessage(messaging, callback)
}
