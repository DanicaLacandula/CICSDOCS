import { initializeApp } from "firebase/app";
import { 
  initializeAuth, 
  browserLocalPersistence, 
  browserPopupRedirectResolver, 
  GoogleAuthProvider,
  getAuth
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

import firebaseConfig from "../firebase-applet-config.json";

const app = initializeApp(firebaseConfig);

// Use initializeAuth to specify persistence and resolver, which helps with "Pending promise" errors
export const auth = initializeAuth(app, {
  persistence: browserLocalPersistence,
  popupRedirectResolver: browserPopupRedirectResolver,
});

export const db = getFirestore(app);
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();
// Removed hd parameter to allow admin sign-in from non-university accounts
// Domain restriction is handled in AuthContext.tsx
