import { initializeApp } from "firebase/app";
import { 
  initializeAuth, 
  indexedDBLocalPersistence, 
  browserPopupRedirectResolver, 
  GoogleAuthProvider,
  getAuth
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

import firebaseConfig from "../firebase-applet-config.json";

const app = initializeApp(firebaseConfig);

// Use indexedDBLocalPersistence which is often more reliable in iframe environments
export const auth = initializeAuth(app, {
  persistence: indexedDBLocalPersistence,
  popupRedirectResolver: browserPopupRedirectResolver,
});

export const db = getFirestore(app);
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });
// Removed hd parameter to allow admin sign-in from non-university accounts
// Domain restriction is handled in AuthContext.tsx
