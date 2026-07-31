/**
 * Firebase Cloud Messaging Service Worker
 *
 * This file must be at the root of the web app so Firebase SDK can find it.
 * It handles background push messages (when the tab is not focused).
 * Foreground messages are handled by the onMessage listener in the app.
 *
 * Firebase's public web configuration is embedded here because a service
 * worker cannot read Vite environment variables from the page.
 */
importScripts('https://www.gstatic.com/firebasejs/10.13.0/firebase-app-compat.js')
importScripts('https://www.gstatic.com/firebasejs/10.13.0/firebase-messaging-compat.js')

const config = {
  apiKey: 'AIzaSyBapyOclnYeFoIkRFOC2n5RJupSMNtfQcM',
  authDomain: 'rjagrimart-ae10a.firebaseapp.com',
  projectId: 'rjagrimart-ae10a',
  storageBucket: 'rjagrimart-ae10a.firebasestorage.app',
  messagingSenderId: '809790156260',
  appId: '1:809790156260:web:bbb05bddb4fe205c62ebf1',
}

firebase.initializeApp(config)
const messaging = firebase.messaging()

messaging.onBackgroundMessage(function (payload) {
  const title = payload.notification?.title || 'RJ Agri Mart'
  const options = {
    body: payload.notification?.body || '',
    icon: '/icons/logo-192x192.png',
    badge: '/icons/logo-192x192.png',
    vibrate: [200, 100, 200],
  }
  self.registration.showNotification(title, options)
})
