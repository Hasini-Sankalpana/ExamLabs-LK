import { createRemoteJWKSet, jwtVerify } from 'jose';
import { env } from '../config/env.js';

// Google's public keys for Firebase Auth ID tokens.
const JWKS = createRemoteJWKSet(
  new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'),
);

/**
 * Verifies a Firebase ID token on the server, so the backend never trusts
 * a name/email sent by the browser.
 */
export const verifyFirebaseIdToken = async (idToken) => {
  const { payload } = await jwtVerify(idToken, JWKS, {
    issuer: `https://securetoken.google.com/${env.firebaseProjectId}`,
    audience: env.firebaseProjectId,
  });
  return payload;
};
