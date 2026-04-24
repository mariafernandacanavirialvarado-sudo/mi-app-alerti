importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyB9puhzXIhm24ky6IDGy03xFM9fEJKnZ-Y",
  authDomain: "alerti-f2ed9.firebaseapp.com",
  projectId: "alerti-f2ed9",
  storageBucket: "alerti-f2ed9.firebasestorage.app",
  messagingSenderId: "114032436365",
  appId: "1:114032436365:web:4593a4f523562b06336ec4"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  self.registration.showNotification(payload.notification.title, {
    body: payload.notification.body,
    icon: "/icon.png"
  });
});
