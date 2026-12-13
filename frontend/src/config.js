const env = import.meta.env;

/** Backend origin. Empty means same origin (the Vite dev proxy). */
export const API_URL = (env.VITE_API_URL || '').replace(/\/+$/, '');

/** Turns a stored path like "uploads/123.pdf" (or "uploads\\123.pdf") into a URL. */
export const fileUrl = (storedPath) =>
  storedPath ? `${API_URL}/${storedPath.replace(/\\/g, '/').replace(/^\/+/, '')}` : '';

export const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: 'examlabs-lk.firebaseapp.com',
  projectId: 'examlabs-lk',
  storageBucket: 'examlabs-lk.appspot.com',
  messagingSenderId: '700830505639',
  appId: '1:700830505639:web:5ef1d140e8a39e48215982',
};

export const emailjsConfig = {
  serviceId: env.VITE_EMAILJS_SERVICE_ID || 'service_ay6j2et',
  templateId: env.VITE_EMAILJS_TEMPLATE_ID || 'template_zmx1059',
  publicKey: env.VITE_EMAILJS_PUBLIC_KEY || '-t8HSlhSWw86AATOV',
};

export const DEFAULT_AVATAR = 'https://freesvg.org/img/abstract-user-flat-4.png';
