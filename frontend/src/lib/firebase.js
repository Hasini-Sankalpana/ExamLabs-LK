import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { firebaseConfig } from '../config';

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: 'select_account', hl: 'en' });

/** Opens the Google popup and returns a Firebase ID token for the backend to verify. */
export const getGoogleIdToken = async () => {
  const result = await signInWithPopup(auth, provider);
  const idToken = await result.user.getIdToken();
  await signOut(auth); // our own JWT is the session; don't keep a Firebase session around
  return idToken;
};
